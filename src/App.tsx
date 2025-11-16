import { useState, useCallback, useRef, useEffect } from 'react'
import { ReactFlow, Background, Controls, MiniMap, Panel, useReactFlow, ReactFlowProvider, Node } from 'reactflow'
import 'reactflow/dist/style.css'
import { Header } from './components/Header'
import { NodePalette } from './components/NodePalette'
import { PropertyPanel } from './components/PropertyPanel'
import { LogPanel } from './components/LogPanel'
import { AutoDesignDialog } from './components/dialogs/AutoDesignDialog'
import { InputDataDialog, InputData } from './components/InputDataDialog'
import { LLMConfigDialog } from './components/LLMConfigDialog'
import { useNodes } from './hooks/useNodes'
import { useEdges } from './hooks/useEdges'
import { ExecutionEngine } from './hooks/useExecution'
import { CustomNodes } from './nodes'
import { NodeType, LogEntry, NodeData } from './types'
import { loadLLMConfig, saveLLMConfig, initializeLLMClient } from './utils/llmClient'

const DnDFlow = () => {
  const [selectedNode, setSelectedNode] = useState<string | null>(null)
  const [isLogPanelOpen, setIsLogPanelOpen] = useState(false)
  const [isAutoDesignOpen, setIsAutoDesignOpen] = useState(false)
  const [isInputDataOpen, setIsInputDataOpen] = useState(false)
  const [isLLMConfigOpen, setIsLLMConfigOpen] = useState(false)
  const [inputData, setInputData] = useState<InputData | null>(null)
  const [logs, setLogs] = useState<LogEntry[]>([])
  const reactFlowWrapper = useRef<HTMLDivElement>(null)
  const { project } = useReactFlow()
  
  const {
    nodes,
    onNodesChange,
    addNode,
    deleteNode,
    updateNodeData,
    setNodes
  } = useNodes()
  
  const {
    edges,
    onEdgesChange,
    onConnect
  } = useEdges()

  const handleLog = useCallback((entry: LogEntry) => {
    setLogs((prev: LogEntry[]) => [...prev, entry])
  }, [])

  const { executeWorkflow, stopExecution, isRunning } = ExecutionEngine({
    nodes: nodes.map((n: any) => ({ ...n.data, id: n.id })),
    onLog: handleLog,
    inputData
  })

  // アプリ初期化時にLLM設定を読み込み
  useEffect(() => {
    const savedConfig = loadLLMConfig()
    if (savedConfig) {
      initializeLLMClient(savedConfig)
    }
  }, [])

  const handleAutoDesign = () => {
    setIsAutoDesignOpen(true)
  }

  const handleGeneratedNodes = (generatedNodes: Array<{ type: NodeType; position: { x: number; y: number }; config?: any }>) => {
    // 生成されたノードをキャンバスに追加
    generatedNodes.forEach(nodeData => {
      addNode(nodeData.type, nodeData.position)
    })
    setIsAutoDesignOpen(false)
  }

  const handleRun = () => {
    // 入力データが必要な場合は、まずダイアログを表示
    const hasInputNode = nodes.some((n: any) => n.data?.type === 'input')
    if (hasInputNode && !inputData) {
      setIsInputDataOpen(true)
      return
    }
    
    setIsLogPanelOpen(true)
    executeWorkflow()
  }

  const handleInputDataSubmit = (data: InputData) => {
    setInputData(data)
    setIsInputDataOpen(false)
    
    // データ設定後、実行を開始
    setIsLogPanelOpen(true)
    executeWorkflow()
  }

  const handleLLMConfigSave = (config: any) => {
    saveLLMConfig(config)
    initializeLLMClient(config)
  }

  const handleNodeClick = (_: any, node: any) => {
    setSelectedNode(node.id)
  }

  const handlePaneClick = () => {
    setSelectedNode(null)
  }

  const onDragOver = useCallback((event: React.DragEvent) => {
    event.preventDefault()
    event.dataTransfer.dropEffect = 'move'
  }, [])

  const onDrop = useCallback((event: React.DragEvent) => {
    event.preventDefault()

    const type = event.dataTransfer.getData('application/reactflow') as NodeType
    
    if (!type) {
      return
    }

    // ReactFlowの座標系に変換
    if (reactFlowWrapper.current) {
      const reactFlowBounds = reactFlowWrapper.current.getBoundingClientRect()
      const position = project({
        x: event.clientX - reactFlowBounds.left,
        y: event.clientY - reactFlowBounds.top,
      })

      addNode(type, position)
    }
  }, [addNode, project])

  return (
    <div className="h-screen flex flex-col bg-gray-100 overflow-hidden">
      {/* Fixed Header */}
      <Header 
        onSave={() => console.log('Save project')}
        onRun={handleRun}
        onAutoDesign={handleAutoDesign}
        onLLMConfig={() => setIsLLMConfigOpen(true)}
      />
      
      {/* Main Content Area with Fixed Layout */}
      <div className="flex-1 flex relative overflow-hidden">
        {/* Fixed Left Sidebar - Node Palette */}
        <div className="w-72 bg-white border-r border-gray-300 flex-shrink-0 z-10">
          <NodePalette onAddNode={addNode} />
        </div>
        
        {/* Main Canvas Area - Flexible */}
        <div className="flex-1 relative bg-gray-50" ref={reactFlowWrapper}>
          <ReactFlow
            nodes={nodes}
            edges={edges}
            onNodesChange={onNodesChange}
            onEdgesChange={onEdgesChange}
            onConnect={onConnect}
            onNodeClick={handleNodeClick}
            onPaneClick={handlePaneClick}
            onDrop={onDrop}
            onDragOver={onDragOver}
            nodeTypes={CustomNodes}
            fitView
            className="bg-white"
          >
            <Background color="#f1f5f9" gap={20} />
            <Controls />
            <MiniMap />
            <Panel position="top-left" className="bg-white p-3 rounded-lg shadow-lg border border-gray-200">
              <div className="text-sm font-medium text-gray-700 flex items-center space-x-2">
                <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                <span>Agent Workflow Canvas</span>
              </div>
              <div className="text-xs text-gray-500 mt-1">
                ノードをドラッグしてワークフローを構築
              </div>
            </Panel>
          </ReactFlow>
        </div>
        
        {/* Fixed Right Sidebar - Property Panel */}
        <div className={`w-80 bg-white border-l border-gray-300 flex-shrink-0 z-10 transition-transform duration-200 ${
          selectedNode ? 'transform translate-x-0' : 'transform translate-x-full'
        }`}>
          {selectedNode && (
            <PropertyPanel
              node={nodes.find((n: any) => n.id === selectedNode)}
              onUpdateNode={updateNodeData}
              onDeleteNode={deleteNode}
            />
          )}
        </div>
      </div>
      
      {/* Fixed Bottom Panel - Log Panel */}
      <div className={`bg-white border-t border-gray-300 transition-all duration-300 ease-in-out z-20 ${
        isLogPanelOpen ? 'h-80' : 'h-0'
      } overflow-hidden`}>
        {isLogPanelOpen && (
          <LogPanel 
            onClose={() => setIsLogPanelOpen(false)} 
            logs={logs}
          />
        )}
      </div>
      
      {/* Auto Design Dialog */}
      <AutoDesignDialog
        isOpen={isAutoDesignOpen}
        onClose={() => setIsAutoDesignOpen(false)}
        onGenerate={handleGeneratedNodes}
      />

      {/* Input Data Dialog */}
      <InputDataDialog
        isOpen={isInputDataOpen}
        onClose={() => setIsInputDataOpen(false)}
        onSubmit={handleInputDataSubmit}
      />

      {/* LLM Config Dialog */}
      <LLMConfigDialog
        isOpen={isLLMConfigOpen}
        onClose={() => setIsLLMConfigOpen(false)}
        onSave={handleLLMConfigSave}
        initialConfig={loadLLMConfig() || undefined}
      />
    </div>
  )
}

function App() {
  return (
    <ReactFlowProvider>
      <DnDFlow />
    </ReactFlowProvider>
  )
}

export default App
