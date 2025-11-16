import { X, Trash2, Settings, Eye } from 'lucide-react'
import { Node } from 'reactflow'
import { NodeData } from '../types'

interface PropertyPanelProps {
  node?: Node<NodeData>
  onUpdateNode: (nodeId: string, data: Partial<NodeData>) => void
  onDeleteNode: (nodeId: string) => void
}

export const PropertyPanel = ({ node, onUpdateNode, onDeleteNode }: PropertyPanelProps) => {
  if (!node) return null

  const handleConfigChange = (key: string, value: any) => {
    onUpdateNode(node.id, {
      config: {
        ...node.data.config,
        [key]: value
      }
    })
  }

  const handleLabelChange = (label: string) => {
    onUpdateNode(node.id, { label })
  }

  const renderNodeConfig = () => {
    switch (node.data.type) {
      case 'llm':
        return (
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                モデル
              </label>
              <select
                value={node.data.config.model || 'gpt-3.5-turbo'}
                onChange={(e) => handleConfigChange('model', e.target.value)}
                className="w-full p-2 border border-gray-300 rounded-md"
              >
                <option value="gpt-3.5-turbo">GPT-3.5 Turbo</option>
                <option value="gpt-4">GPT-4</option>
                <option value="gpt-4-turbo">GPT-4 Turbo</option>
                <option value="claude-3-sonnet">Claude 3 Sonnet</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                プロンプト
              </label>
              <textarea
                value={node.data.config.prompt || ''}
                onChange={(e) => handleConfigChange('prompt', e.target.value)}
                rows={4}
                className="w-full p-2 border border-gray-300 rounded-md"
                placeholder="プロンプトを入力してください..."
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Temperature: {node.data.config.temperature || 0.7}
              </label>
              <input
                type="range"
                min="0"
                max="2"
                step="0.1"
                value={node.data.config.temperature || 0.7}
                onChange={(e) => handleConfigChange('temperature', parseFloat(e.target.value))}
                className="w-full"
              />
            </div>
          </div>
        )
      
      case 'embedding':
        return (
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                埋め込みモデル
              </label>
              <select
                value={node.data.config.model || 'text-embedding-3-large'}
                onChange={(e) => handleConfigChange('model', e.target.value)}
                className="w-full p-2 border border-gray-300 rounded-md"
              >
                <option value="text-embedding-3-large">text-embedding-3-large</option>
                <option value="text-embedding-3-small">text-embedding-3-small</option>
                <option value="text-embedding-ada-002">text-embedding-ada-002</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                チャンクサイズ
              </label>
              <input
                type="number"
                value={node.data.config.chunk_size || 500}
                onChange={(e) => handleConfigChange('chunk_size', parseInt(e.target.value))}
                className="w-full p-2 border border-gray-300 rounded-md"
              />
            </div>
          </div>
        )

      case 'rag_retriever':
        return (
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                検索モード
              </label>
              <select
                value={node.data.config.mode || 'vector'}
                onChange={(e) => handleConfigChange('mode', e.target.value)}
                className="w-full p-2 border border-gray-300 rounded-md"
              >
                <option value="vector">ベクトル検索</option>
                <option value="keyword">キーワード検索</option>
                <option value="hybrid">ハイブリッド検索</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Top-K
              </label>
              <input
                type="number"
                value={node.data.config.top_k || 8}
                onChange={(e) => handleConfigChange('top_k', parseInt(e.target.value))}
                className="w-full p-2 border border-gray-300 rounded-md"
              />
            </div>
          </div>
        )
      
      default:
        return (
          <div className="text-sm text-gray-500">
            この種類のノードには設定項目がありません。
          </div>
        )
    }
  }

  return (
    <div className="h-full flex flex-col bg-white">
      {/* Header */}
      <div className="p-4 border-b border-gray-200 bg-gray-50 flex-shrink-0">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-gray-900 flex items-center space-x-2">
            <Settings className="w-5 h-5" />
            <span>ノード設定</span>
          </h2>
          <button
            onClick={() => onDeleteNode(node.id)}
            className="p-2 text-red-500 hover:bg-red-100 rounded-lg transition-colors"
            title="ノードを削除"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
        <p className="text-sm text-gray-600 mt-1">
          選択中: <span className="font-medium">{node.data.label}</span>
        </p>
      </div>

      {/* Scrollable Content */}
      <div className="flex-1 overflow-y-auto p-4 space-y-6">
        {/* Basic Info */}
        <div className="bg-blue-50 p-3 rounded-lg border border-blue-200">
          <div className="flex items-center space-x-2 mb-2">
            <Eye className="w-4 h-4 text-blue-600" />
            <h3 className="text-sm font-medium text-blue-900">基本情報</h3>
          </div>
          
          <div className="space-y-3">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                ノード名
              </label>
              <input
                type="text"
                value={node.data.label}
                onChange={(e) => handleLabelChange(e.target.value)}
                className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                placeholder="ノード名を入力"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                ノードタイプ
              </label>
              <div className="p-2 bg-white border border-gray-200 rounded-md text-sm text-gray-600 font-mono">
                {node.data.type}
              </div>
            </div>
          </div>
        </div>

        {/* Configuration */}
        <div>
          <h3 className="text-sm font-medium text-gray-900 mb-3 flex items-center space-x-2">
            <Settings className="w-4 h-4" />
            <span>詳細設定</span>
          </h3>
          <div className="bg-gray-50 p-3 rounded-lg border border-gray-200">
            {renderNodeConfig()}
          </div>
        </div>
      </div>
    </div>
  )
}
