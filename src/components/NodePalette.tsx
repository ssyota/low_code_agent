import { Brain, Wrench, GitBranch, RotateCw, LogIn, LogOut, Network, Database, Search, Layers, Workflow } from 'lucide-react'
import { NodeType } from '../types'

interface NodePaletteProps {
  onAddNode: (type: NodeType, position: { x: number; y: number }) => void
}

export const NodePalette = ({ onAddNode }: NodePaletteProps) => {
  const nodeTypes = [
    { type: 'input' as NodeType, label: 'Input', icon: LogIn, color: 'bg-blue-500', description: 'データ入力ノード' },
    { type: 'llm' as NodeType, label: 'LLM', icon: Brain, color: 'bg-purple-500', description: '大規模言語モデル' },
    { type: 'embedding' as NodeType, label: 'Embedding', icon: Database, color: 'bg-indigo-500', description: 'テキスト埋め込み' },
    { type: 'vector_store' as NodeType, label: 'Vector Store', icon: Database, color: 'bg-cyan-500', description: 'ベクトルストア' },
    { type: 'rag_retriever' as NodeType, label: 'RAG Retriever', icon: Search, color: 'bg-emerald-500', description: 'RAG検索' },
    { type: 'rag_pipeline' as NodeType, label: 'RAG Pipeline', icon: Workflow, color: 'bg-teal-500', description: 'RAGパイプライン' },
    { type: 'tool' as NodeType, label: 'Tool', icon: Wrench, color: 'bg-orange-500', description: 'ツール実行ノード' },
    { type: 'condition' as NodeType, label: 'Condition', icon: GitBranch, color: 'bg-yellow-500', description: '条件分岐' },
    { type: 'loop' as NodeType, label: 'Loop', icon: RotateCw, color: 'bg-pink-500', description: 'ループ処理' },
    { type: 'subflow' as NodeType, label: 'Subflow', icon: Network, color: 'bg-red-500', description: 'サブフロー' },
    { type: 'output' as NodeType, label: 'Output', icon: LogOut, color: 'bg-gray-500', description: 'データ出力ノード' },
  ]

  const handleDragStart = (event: React.DragEvent, nodeType: NodeType) => {
    event.dataTransfer.setData('application/reactflow', nodeType)
    event.dataTransfer.effectAllowed = 'move'
  }

  const handleAddNodeClick = (nodeType: NodeType) => {
    // クリックでもノードを追加できるようにする
    onAddNode(nodeType, { x: 100, y: 100 })
  }

  return (
    <div className="h-full flex flex-col">
      {/* Header */}
      <div className="p-4 border-b border-gray-200 bg-gray-50 flex-shrink-0">
        <h2 className="text-lg font-semibold text-gray-900 flex items-center space-x-2">
          <Layers className="w-5 h-5" />
          <span>ノードパレット</span>
        </h2>
        <p className="text-sm text-gray-600 mt-1">
          ドラッグ＆ドロップまたはダブルクリックで追加
        </p>
      </div>
      
      {/* Scrollable Node List */}
      <div className="flex-1 overflow-y-auto p-3 space-y-2">
        {nodeTypes.map((nodeType) => (
          <div
            key={nodeType.type}
            draggable
            onDragStart={(e) => handleDragStart(e, nodeType.type)}
            onDoubleClick={() => handleAddNodeClick(nodeType.type)}
            className="group cursor-pointer bg-white border border-gray-200 rounded-lg p-3 hover:shadow-md hover:border-blue-300 transition-all duration-200"
            title="ドラッグしてキャンバスに配置、またはダブルクリックで追加"
          >
            <div className="flex items-center space-x-3">
              <div className={`w-10 h-10 ${nodeType.color} rounded-lg flex items-center justify-center flex-shrink-0`}>
                <nodeType.icon className="w-5 h-5 text-white" />
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="text-sm font-medium text-gray-900 group-hover:text-blue-600 transition-colors">
                  {nodeType.label}
                </h3>
                <p className="text-xs text-gray-600 mt-1 leading-tight">
                  {nodeType.description}
                </p>
              </div>
            </div>
          </div>
        ))}
      </div>
      
      {/* Footer Tips */}
      <div className="p-3 border-t border-gray-200 bg-gray-50 flex-shrink-0">
        <div className="text-xs text-gray-500 space-y-1">
          <div className="flex items-center space-x-2">
            <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
            <span>ドラッグでCanvasに配置</span>
          </div>
          <div className="flex items-center space-x-2">
            <div className="w-2 h-2 bg-green-500 rounded-full"></div>
            <span>ダブルクリックで即座に追加</span>
          </div>
        </div>
      </div>
    </div>
  )
}
