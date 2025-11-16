import { Play, Save, Sparkles, Settings } from 'lucide-react'

interface HeaderProps {
  onSave: () => void
  onRun: () => void
  onAutoDesign: () => void
  onLLMConfig: () => void
}

export const Header = ({ onSave, onRun, onAutoDesign, onLLMConfig }: HeaderProps) => {
  return (
    <header className="bg-white border-b border-gray-200 px-4 py-3 flex items-center justify-between">
      <div className="flex items-center space-x-4">
        <h1 className="text-xl font-semibold text-gray-900">
          Low-code Agent Studio
        </h1>
        <span className="text-sm text-gray-500">
          プロジェクト: 企業市場調査エージェント
        </span>
      </div>
      
      <div className="flex items-center space-x-2">
        <button
          onClick={onLLMConfig}
          className="flex items-center space-x-2 px-3 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
        >
          <Settings className="w-4 h-4" />
          <span>LLM設定</span>
        </button>

        <button
          onClick={onAutoDesign}
          className="flex items-center space-x-2 px-3 py-2 bg-purple-600 text-white rounded-md hover:bg-purple-700 transition-colors"
        >
          <Sparkles className="w-4 h-4" />
          <span>自動設計</span>
        </button>
        
        <button
          onClick={onSave}
          className="flex items-center space-x-2 px-3 py-2 bg-gray-600 text-white rounded-md hover:bg-gray-700 transition-colors"
        >
          <Save className="w-4 h-4" />
          <span>保存</span>
        </button>
        
        <button
          onClick={onRun}
          className="flex items-center space-x-2 px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 transition-colors"
        >
          <Play className="w-4 h-4" />
          <span>実行</span>
        </button>
      </div>
    </header>
  )
}
