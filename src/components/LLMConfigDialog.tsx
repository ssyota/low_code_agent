import { useState, useEffect } from 'react'
import { X, Save, TestTube, CheckCircle, XCircle } from 'lucide-react'

interface LLMConfig {
  endpoint: string
  apiKey: string
  model: string
  temperature: number
  maxTokens: number
}

interface LLMConfigDialogProps {
  isOpen: boolean
  onClose: () => void
  onSave: (config: LLMConfig) => void
  initialConfig?: LLMConfig
}

const DEFAULT_CONFIG: LLMConfig = {
  endpoint: 'http://localhost:8000/v1',
  apiKey: 'your-api-key-here',
  model: 'meta-llama/Llama-3.1-8B-Instruct',
  temperature: 0.7,
  maxTokens: 2048
}

export const LLMConfigDialog = ({ isOpen, onClose, onSave, initialConfig }: LLMConfigDialogProps) => {
  const [config, setConfig] = useState<LLMConfig>(initialConfig || DEFAULT_CONFIG)
  const [isTestingConnection, setIsTestingConnection] = useState(false)
  const [testResult, setTestResult] = useState<{ success: boolean; message: string } | null>(null)

  useEffect(() => {
    if (initialConfig) {
      setConfig(initialConfig)
    }
  }, [initialConfig])

  const handleSave = () => {
    onSave(config)
    onClose()
  }

  const testConnection = async () => {
    setIsTestingConnection(true)
    setTestResult(null)

    try {
      // vLLM OpenAI互換APIのテスト
      const response = await fetch(`${config.endpoint}/models`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${config.apiKey}`,
          'Content-Type': 'application/json'
        }
      })

      if (response.ok) {
        const data = await response.json()
        setTestResult({
          success: true,
          message: `接続成功！利用可能なモデル: ${data.data?.length || 0}個`
        })
      } else {
        setTestResult({
          success: false,
          message: `接続失敗: ${response.status} ${response.statusText}`
        })
      }
    } catch (error) {
      setTestResult({
        success: false,
        message: `接続エラー: ${error instanceof Error ? error.message : '不明なエラー'}`
      })
    } finally {
      setIsTestingConnection(false)
    }
  }

  const presetConfigs = [
    {
      name: 'vLLM ローカル',
      config: {
        endpoint: 'http://localhost:8000/v1',
        apiKey: 'your-api-key-here',
        model: 'meta-llama/Llama-3.1-8B-Instruct',
        temperature: 0.7,
        maxTokens: 2048
      }
    },
    {
      name: 'OpenAI',
      config: {
        endpoint: 'https://api.openai.com/v1',
        apiKey: 'sk-...',
        model: 'gpt-4o-mini',
        temperature: 0.7,
        maxTokens: 2048
      }
    },
    {
      name: 'Ollama',
      config: {
        endpoint: 'http://localhost:11434/v1',
        apiKey: 'ollama',
        model: 'llama3.1:8b',
        temperature: 0.7,
        maxTokens: 2048
      }
    }
  ]

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-2xl max-h-[90vh] overflow-hidden">
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <h2 className="text-xl font-semibold text-gray-900">LLM設定</h2>
          <button
            onClick={onClose}
            className="p-2 text-gray-400 hover:text-gray-600"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 overflow-y-auto">
          {/* プリセット */}
          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-700 mb-3">
              クイック設定
            </label>
            <div className="grid grid-cols-3 gap-2">
              {presetConfigs.map((preset) => (
                <button
                  key={preset.name}
                  onClick={() => setConfig(preset.config)}
                  className="p-2 text-sm bg-gray-100 hover:bg-gray-200 rounded-md transition-colors"
                >
                  {preset.name}
                </button>
              ))}
            </div>
          </div>

          {/* エンドポイント設定 */}
          <div className="grid grid-cols-2 gap-4 mb-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                エンドポイントURL *
              </label>
              <input
                type="url"
                value={config.endpoint}
                onChange={(e) => setConfig(prev => ({ ...prev, endpoint: e.target.value }))}
                placeholder="http://localhost:8000/v1"
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                required
              />
              <div className="text-xs text-gray-500 mt-1">
                vLLM: http://localhost:8000/v1<br/>
                Ollama: http://localhost:11434/v1
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                APIキー *
              </label>
              <input
                type="password"
                value={config.apiKey}
                onChange={(e) => setConfig(prev => ({ ...prev, apiKey: e.target.value }))}
                placeholder="your-api-key-here"
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                required
              />
              <div className="text-xs text-gray-500 mt-1">
                vLLMの場合は任意の文字列でOK
              </div>
            </div>
          </div>

          {/* モデル設定 */}
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-1">
              モデル名 *
            </label>
            <input
              type="text"
              value={config.model}
              onChange={(e) => setConfig(prev => ({ ...prev, model: e.target.value }))}
              placeholder="meta-llama/Llama-3.1-8B-Instruct"
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              required
            />
            <div className="text-xs text-gray-500 mt-1">
              vLLMでサーブしているモデル名を指定
            </div>
          </div>

          {/* パラメータ設定 */}
          <div className="grid grid-cols-2 gap-4 mb-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Temperature: {config.temperature}
              </label>
              <input
                type="range"
                min="0"
                max="2"
                step="0.1"
                value={config.temperature}
                onChange={(e) => setConfig(prev => ({ ...prev, temperature: parseFloat(e.target.value) }))}
                className="w-full"
              />
              <div className="text-xs text-gray-500">創造性の調整 (0.0-2.0)</div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                最大トークン数
              </label>
              <input
                type="number"
                value={config.maxTokens}
                onChange={(e) => setConfig(prev => ({ ...prev, maxTokens: parseInt(e.target.value) }))}
                min="1"
                max="8192"
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
            </div>
          </div>

          {/* 接続テスト */}
          <div className="mb-6">
            <button
              onClick={testConnection}
              disabled={isTestingConnection}
              className="flex items-center space-x-2 px-4 py-2 bg-blue-500 text-white rounded-md hover:bg-blue-600 disabled:opacity-50"
            >
              <TestTube className="w-4 h-4" />
              <span>{isTestingConnection ? '接続テスト中...' : '接続テスト'}</span>
            </button>
            
            {testResult && (
              <div className={`mt-3 p-3 rounded-md flex items-start space-x-2 ${
                testResult.success ? 'bg-green-50 border border-green-200' : 'bg-red-50 border border-red-200'
              }`}>
                {testResult.success ? (
                  <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
                ) : (
                  <XCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
                )}
                <div>
                  <div className={`font-medium ${testResult.success ? 'text-green-800' : 'text-red-800'}`}>
                    {testResult.success ? '接続成功' : '接続失敗'}
                  </div>
                  <div className={`text-sm ${testResult.success ? 'text-green-700' : 'text-red-700'}`}>
                    {testResult.message}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* ボタン */}
        <div className="flex items-center justify-end space-x-3 p-6 bg-gray-50 border-t border-gray-200">
          <button
            onClick={onClose}
            className="px-4 py-2 text-gray-600 bg-white border border-gray-300 rounded-md hover:bg-gray-50"
          >
            キャンセル
          </button>
          <button
            onClick={handleSave}
            className="flex items-center space-x-2 px-4 py-2 bg-blue-500 text-white rounded-md hover:bg-blue-600"
          >
            <Save className="w-4 h-4" />
            <span>設定を保存</span>
          </button>
        </div>
      </div>
    </div>
  )
}