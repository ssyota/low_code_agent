import { useState } from 'react'
import { X, Upload, FileText, Database } from 'lucide-react'

interface InputDataDialogProps {
  isOpen: boolean
  onClose: () => void
  onSubmit: (data: InputData) => void
}

export interface InputData {
  type: 'text' | 'file' | 'structured'
  content: string
  metadata?: Record<string, any>
}

export const InputDataDialog = ({ isOpen, onClose, onSubmit }: InputDataDialogProps) => {
  const [inputType, setInputType] = useState<'text' | 'file' | 'structured'>('text')
  const [textInput, setTextInput] = useState('')
  const [fileName, setFileName] = useState('')
  const [structuredData, setStructuredData] = useState({
    companyName: '',
    industry: '',
    description: '',
    customFields: {} as Record<string, string>
  })

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    
    let data: InputData
    
    switch (inputType) {
      case 'text':
        data = {
          type: 'text',
          content: textInput,
          metadata: { inputMethod: 'manual' }
        }
        break
      case 'file':
        data = {
          type: 'file',
          content: fileName,
          metadata: { fileName, uploadedAt: new Date().toISOString() }
        }
        break
      case 'structured':
        data = {
          type: 'structured',
          content: JSON.stringify(structuredData),
          metadata: { 
            fields: Object.keys(structuredData).filter(key => key !== 'customFields'),
            customFields: Object.keys(structuredData.customFields)
          }
        }
        break
    }
    
    onSubmit(data)
    onClose()
    
    // フォームをリセット
    setTextInput('')
    setFileName('')
    setStructuredData({
      companyName: '',
      industry: '',
      description: '',
      customFields: {}
    })
  }

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      setFileName(file.name)
      // 実際のファイル処理は後で実装
    }
  }

  const addCustomField = () => {
    const key = prompt('フィールド名を入力してください:')
    if (key && !structuredData.customFields[key]) {
      setStructuredData(prev => ({
        ...prev,
        customFields: {
          ...prev.customFields,
          [key]: ''
        }
      }))
    }
  }

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-2xl max-h-[80vh] overflow-hidden">
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <h2 className="text-xl font-semibold text-gray-900">入力データの設定</h2>
          <button
            onClick={onClose}
            className="p-2 text-gray-400 hover:text-gray-600"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 overflow-y-auto">
          {/* 入力タイプ選択 */}
          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-700 mb-3">
              入力データのタイプ
            </label>
            <div className="grid grid-cols-3 gap-3">
              <button
                type="button"
                onClick={() => setInputType('text')}
                className={`p-3 rounded-lg border-2 transition-all ${
                  inputType === 'text'
                    ? 'border-blue-500 bg-blue-50'
                    : 'border-gray-200 hover:border-gray-300'
                }`}
              >
                <FileText className="w-6 h-6 mx-auto mb-2 text-gray-600" />
                <div className="text-sm font-medium">テキスト</div>
              </button>
              <button
                type="button"
                onClick={() => setInputType('file')}
                className={`p-3 rounded-lg border-2 transition-all ${
                  inputType === 'file'
                    ? 'border-blue-500 bg-blue-50'
                    : 'border-gray-200 hover:border-gray-300'
                }`}
              >
                <Upload className="w-6 h-6 mx-auto mb-2 text-gray-600" />
                <div className="text-sm font-medium">ファイル</div>
              </button>
              <button
                type="button"
                onClick={() => setInputType('structured')}
                className={`p-3 rounded-lg border-2 transition-all ${
                  inputType === 'structured'
                    ? 'border-blue-500 bg-blue-50'
                    : 'border-gray-200 hover:border-gray-300'
                }`}
              >
                <Database className="w-6 h-6 mx-auto mb-2 text-gray-600" />
                <div className="text-sm font-medium">構造化</div>
              </button>
            </div>
          </div>

          {/* 入力内容 */}
          {inputType === 'text' && (
            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                テキスト内容
              </label>
              <textarea
                value={textInput}
                onChange={(e) => setTextInput(e.target.value)}
                placeholder="分析したい内容を入力してください&#10;例：株式会社サンプルの企業分析をお願いします"
                className="w-full h-32 px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500 resize-none"
                required
              />
            </div>
          )}

          {inputType === 'file' && (
            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                ファイルアップロード
              </label>
              <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center">
                <Upload className="w-12 h-12 mx-auto text-gray-400 mb-3" />
                <div className="text-sm text-gray-600 mb-3">
                  ファイルを選択またはドラッグ&amp;ドロップ
                </div>
                <input
                  type="file"
                  onChange={handleFileUpload}
                  className="hidden"
                  id="file-upload"
                  accept=".txt,.pdf,.docx,.csv"
                />
                <label
                  htmlFor="file-upload"
                  className="inline-block px-4 py-2 bg-blue-500 text-white rounded-md cursor-pointer hover:bg-blue-600"
                >
                  ファイルを選択
                </label>
                {fileName && (
                  <div className="mt-3 text-sm text-green-600">
                    選択済み: {fileName}
                  </div>
                )}
              </div>
            </div>
          )}

          {inputType === 'structured' && (
            <div className="space-y-4 mb-6">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    企業名
                  </label>
                  <input
                    type="text"
                    value={structuredData.companyName}
                    onChange={(e) => setStructuredData(prev => ({ ...prev, companyName: e.target.value }))}
                    placeholder="株式会社サンプル"
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    業界
                  </label>
                  <input
                    type="text"
                    value={structuredData.industry}
                    onChange={(e) => setStructuredData(prev => ({ ...prev, industry: e.target.value }))}
                    placeholder="IT・ソフトウェア"
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  企業概要
                </label>
                <textarea
                  value={structuredData.description}
                  onChange={(e) => setStructuredData(prev => ({ ...prev, description: e.target.value }))}
                  placeholder="企業の概要や特徴を入力してください"
                  className="w-full h-24 px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 resize-none"
                />
              </div>

              {/* カスタムフィールド */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="text-sm font-medium text-gray-700">
                    カスタムフィールド
                  </label>
                  <button
                    type="button"
                    onClick={addCustomField}
                    className="text-sm text-blue-600 hover:text-blue-800"
                  >
                    + フィールドを追加
                  </button>
                </div>
                {Object.entries(structuredData.customFields).map(([key, value]) => (
                  <div key={key} className="flex gap-2 mb-2">
                    <div className="w-1/3">
                      <input
                        type="text"
                        value={key}
                        className="w-full px-2 py-1 text-sm bg-gray-100 rounded border-0"
                        readOnly
                      />
                    </div>
                    <div className="w-2/3">
                      <input
                        type="text"
                        value={value}
                        onChange={(e) => setStructuredData(prev => ({
                          ...prev,
                          customFields: {
                            ...prev.customFields,
                            [key]: e.target.value
                          }
                        }))}
                        className="w-full px-2 py-1 text-sm border border-gray-300 rounded"
                        placeholder={`${key}の値`}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ボタン */}
          <div className="flex items-center justify-end space-x-3 pt-4 border-t border-gray-200">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-gray-600 bg-gray-100 rounded-md hover:bg-gray-200"
            >
              キャンセル
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-blue-500 text-white rounded-md hover:bg-blue-600"
              disabled={
                (inputType === 'text' && !textInput.trim()) ||
                (inputType === 'file' && !fileName) ||
                (inputType === 'structured' && !structuredData.companyName.trim())
              }
            >
              データを設定
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
