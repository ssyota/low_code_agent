import { useState } from 'react'
import { X, Sparkles, ArrowRight } from 'lucide-react'
import { NodeType } from '../../types'

interface AutoDesignDialogProps {
  isOpen: boolean
  onClose: () => void
  onGenerate: (nodes: Array<{ type: NodeType; position: { x: number; y: number }; config?: any }>) => void
}

export const AutoDesignDialog = ({ isOpen, onClose, onGenerate }: AutoDesignDialogProps) => {
  const [requirement, setRequirement] = useState('')
  const [isGenerating, setIsGenerating] = useState(false)
  const [generatedFlow, setGeneratedFlow] = useState<string | null>(null)

  const templates = [
    {
      name: '企業市場調査エージェント',
      description: '企業名から市場調査レポートを生成',
      requirement: '企業名を入力すると、その企業の概要、競合他社、市場分析、ニュース情報を調査してレポートを生成するエージェントを作成してください。'
    },
    {
      name: 'FAQボット',
      description: 'ドキュメントベースの質問応答システム',
      requirement: 'ユーザーの質問に対して、アップロードされたドキュメントから関連情報を検索し、適切な回答を生成するFAQボットを作成してください。'
    },
    {
      name: '文書要約エージェント',
      description: '長文ドキュメントの自動要約',
      requirement: '長い文書やPDFファイルを読み込んで、重要なポイントを抽出し、構造化された要約を生成するエージェントを作成してください。'
    }
  ]

  const generateFlow = async () => {
    setIsGenerating(true)
    setGeneratedFlow(null)

    // シミュレート：実際にはLLM APIを呼び出す
    setTimeout(() => {
      let nodes: Array<{ type: NodeType; position: { x: number; y: number }; config?: any }> = []

      if (requirement.includes('企業') || requirement.includes('市場調査')) {
        nodes = [
          { type: 'input', position: { x: 100, y: 100 } },
          { type: 'rag_retriever', position: { x: 300, y: 100 }, config: { mode: 'vector', top_k: 5 } },
          { type: 'llm', position: { x: 500, y: 100 }, config: { model: 'gpt-4', prompt: 'あなたは企業分析の専門家です。提供された情報を基に、企業の概要、競合分析、市場動向を分析してください。' } },
          { type: 'output', position: { x: 700, y: 100 } }
        ]
        setGeneratedFlow('企業市場調査フロー：入力 → RAG検索 → LLM分析 → レポート出力')
      } else if (requirement.includes('FAQ') || requirement.includes('質問')) {
        nodes = [
          { type: 'input', position: { x: 100, y: 100 } },
          { type: 'embedding', position: { x: 300, y: 100 } },
          { type: 'vector_store', position: { x: 300, y: 200 } },
          { type: 'rag_retriever', position: { x: 500, y: 150 } },
          { type: 'llm', position: { x: 700, y: 150 }, config: { model: 'gpt-3.5-turbo', prompt: '提供されたコンテキストを基に、ユーザーの質問に正確で親しみやすい回答を提供してください。' } },
          { type: 'output', position: { x: 900, y: 150 } }
        ]
        setGeneratedFlow('FAQボットフロー：質問入力 → 埋め込み → ベクトル検索 → LLM回答生成 → 回答出力')
      } else if (requirement.includes('要約') || requirement.includes('文書')) {
        nodes = [
          { type: 'input', position: { x: 100, y: 100 } },
          { type: 'embedding', position: { x: 300, y: 100 } },
          { type: 'llm', position: { x: 500, y: 100 }, config: { model: 'gpt-4', prompt: '以下の文書の重要なポイントを抽出し、構造化された要約を作成してください。' } },
          { type: 'output', position: { x: 700, y: 100 } }
        ]
        setGeneratedFlow('文書要約フロー：文書入力 → 埋め込み処理 → LLM要約 → 要約出力')
      } else {
        nodes = [
          { type: 'input', position: { x: 100, y: 100 } },
          { type: 'llm', position: { x: 300, y: 100 }, config: { model: 'gpt-3.5-turbo', prompt: requirement } },
          { type: 'output', position: { x: 500, y: 100 } }
        ]
        setGeneratedFlow('基本フロー：入力 → LLM処理 → 出力')
      }

      setIsGenerating(false)
      
      // 生成されたノードをキャンバスに追加
      onGenerate(nodes)
    }, 2000)
  }

  const handleTemplateSelect = (template: typeof templates[0]) => {
    setRequirement(template.requirement)
  }

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg w-full max-w-2xl mx-4 max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <h2 className="text-xl font-semibold flex items-center">
            <Sparkles className="w-5 h-5 mr-2 text-purple-600" />
            自動設計
          </h2>
          <button onClick={onClose} className="text-gray-500 hover:text-gray-700">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6">
          {/* Templates */}
          <div>
            <h3 className="text-lg font-medium mb-3">テンプレート</h3>
            <div className="grid gap-3">
              {templates.map((template, index) => (
                <div
                  key={index}
                  onClick={() => handleTemplateSelect(template)}
                  className="p-4 border border-gray-200 rounded-lg hover:border-purple-300 hover:bg-purple-50 cursor-pointer transition-all"
                >
                  <div className="font-medium text-gray-900">{template.name}</div>
                  <div className="text-sm text-gray-600">{template.description}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Custom Requirement */}
          <div>
            <h3 className="text-lg font-medium mb-3">カスタム要件</h3>
            <textarea
              value={requirement}
              onChange={(e) => setRequirement(e.target.value)}
              placeholder="作成したいエージェントの要件を自然言語で記述してください。例：「顧客の問い合わせメールを分類して、適切な部署に転送するエージェントを作成してください」"
              rows={4}
              className="w-full p-3 border border-gray-300 rounded-lg focus:ring-purple-500 focus:border-purple-500"
            />
          </div>

          {/* Generated Flow Preview */}
          {generatedFlow && (
            <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
              <div className="flex items-center mb-2">
                <ArrowRight className="w-4 h-4 mr-2 text-green-600" />
                <span className="font-medium text-green-800">生成されたフロー</span>
              </div>
              <div className="text-sm text-green-700">{generatedFlow}</div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex justify-end space-x-3 p-6 border-t border-gray-200">
          <button
            onClick={onClose}
            className="px-4 py-2 text-gray-600 border border-gray-300 rounded-md hover:bg-gray-50"
          >
            キャンセル
          </button>
          <button
            onClick={generateFlow}
            disabled={!requirement.trim() || isGenerating}
            className="px-6 py-2 bg-purple-600 text-white rounded-md hover:bg-purple-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center"
          >
            {isGenerating ? (
              <>
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                生成中...
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4 mr-2" />
                フロー生成
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  )
}
