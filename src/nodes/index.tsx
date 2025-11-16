import { Brain, Wrench, GitBranch, RotateCw, LogIn, LogOut, Network, Database, Search, Workflow } from 'lucide-react'
import { Handle, Position } from 'reactflow'
import { NodeData } from '../types'

interface CustomNodeProps {
  data: NodeData
  selected?: boolean
}

export const CustomNode = ({ data, selected }: CustomNodeProps) => {
  const getNodeIcon = () => {
    const iconMap = {
      llm: Brain,
      tool: Wrench,
      condition: GitBranch,
      loop: RotateCw,
      input: LogIn,
      output: LogOut,
      subflow: Network,
      embedding: Database,
      vector_store: Database,
      rag_retriever: Search,
      rag_pipeline: Workflow
    }
    const IconComponent = iconMap[data.type] || Brain
    return <IconComponent className="w-4 h-4" />
  }

  const getNodeColor = () => {
    const colorMap = {
      input: 'bg-blue-500',
      llm: 'bg-purple-500',
      tool: 'bg-orange-500',
      condition: 'bg-yellow-500',
      loop: 'bg-pink-500',
      embedding: 'bg-indigo-500',
      vector_store: 'bg-cyan-500',
      rag_retriever: 'bg-emerald-500',
      rag_pipeline: 'bg-teal-500',
      subflow: 'bg-red-500',
      output: 'bg-gray-500'
    }
    return colorMap[data.type] || 'bg-gray-500'
  }

  const showInputHandle = data.type !== 'input'
  const showOutputHandle = data.type !== 'output'

  return (
    <div 
      className={`
        min-w-[150px] bg-white border-2 rounded-lg shadow-sm
        ${selected ? 'border-blue-500 shadow-md' : 'border-gray-200'}
      `}
    >
      {/* Input Handle */}
      {showInputHandle && (
        <Handle
          type="target"
          position={Position.Left}
          className="w-3 h-3 bg-gray-400"
        />
      )}

      {/* Node Header */}
      <div className={`${getNodeColor()} text-white p-3 rounded-t-lg flex items-center space-x-2`}>
        {getNodeIcon()}
        <span className="font-medium text-sm">{data.label}</span>
      </div>

      {/* Node Content */}
      <div className="p-3">
        <div className="text-xs text-gray-500 mb-1">
          {data.type.replace('_', ' ').toUpperCase()}
        </div>
        
        {/* Node-specific content preview */}
        {data.type === 'llm' && data.config.prompt && (
          <div className="text-xs text-gray-600 truncate">
            "{data.config.prompt.slice(0, 30)}..."
          </div>
        )}
        
        {data.type === 'embedding' && (
          <div className="text-xs text-gray-600">
            Model: {data.config.model || 'text-embedding-3-large'}
          </div>
        )}

        {data.type === 'rag_retriever' && (
          <div className="text-xs text-gray-600">
            Mode: {data.config.mode || 'vector'} | Top-K: {data.config.top_k || 8}
          </div>
        )}
      </div>

      {/* Output Handle */}
      {showOutputHandle && (
        <Handle
          type="source"
          position={Position.Right}
          className="w-3 h-3 bg-gray-400"
        />
      )}
    </div>
  )
}

export const CustomNodes = {
  custom: CustomNode
}
