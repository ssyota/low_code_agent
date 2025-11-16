import { useState } from 'react'
import { X, Play, RotateCw } from 'lucide-react'
import { LogEntry } from '../types'

interface LogPanelProps {
  onClose: () => void
  logs?: LogEntry[]
}

export const LogPanel = ({ onClose, logs: externalLogs }: LogPanelProps) => {
  const [activeTab, setActiveTab] = useState<'logs' | 'trace' | 'console'>('logs')
  const [logs] = useState<LogEntry[]>([
    {
      id: '1',
      timestamp: new Date().toLocaleTimeString(),
      level: 'info',
      message: 'エージェント実行を開始しました',
      nodeId: 'input-1'
    },
    {
      id: '2',
      timestamp: new Date().toLocaleTimeString(),
      level: 'info',
      message: 'LLMノードでプロンプトを実行中...',
      nodeId: 'llm-1'
    },
    {
      id: '3',
      timestamp: new Date().toLocaleTimeString(),
      level: 'warning',
      message: 'RAG検索で関連ドキュメントが見つかりませんでした',
      nodeId: 'rag-1'
    },
    {
      id: '4',
      timestamp: new Date().toLocaleTimeString(),
      level: 'info',
      message: 'エージェント実行が完了しました',
      nodeId: 'output-1'
    }
  ])

  const displayLogs = externalLogs && externalLogs.length > 0 ? externalLogs : logs

  const getLogColor = (level: LogEntry['level']) => {
    switch (level) {
      case 'error':
        return 'text-red-600'
      case 'warning':
        return 'text-yellow-600'
      default:
        return 'text-gray-600'
    }
  }

  const renderContent = () => {
    switch (activeTab) {
      case 'logs':
        return (
          <div className="space-y-2">
            {displayLogs.map((log) => (
              <div key={log.id} className="flex items-start space-x-2 p-2 hover:bg-gray-50 rounded">
                <span className="text-xs text-gray-400 min-w-[60px]">
                  {log.timestamp}
                </span>
                <span className={`text-xs font-medium ${getLogColor(log.level)} min-w-[60px]`}>
                  {log.level.toUpperCase()}
                </span>
                <span className="text-sm text-gray-700 flex-1">
                  {log.message}
                </span>
                {log.nodeId && (
                  <span className="text-xs text-blue-500">
                    {log.nodeId}
                  </span>
                )}
              </div>
            ))}
          </div>
        )
      
      case 'trace':
        return (
          <div className="p-4 text-center text-gray-500">
            <RotateCw className="w-8 h-8 mx-auto mb-2 text-gray-400" />
            <p>実行トレース情報は実行時に表示されます</p>
          </div>
        )
      
      case 'console':
        return (
          <div className="font-mono text-sm bg-black text-green-400 p-4 rounded h-full overflow-y-auto">
            <div className="space-y-1">
              <div>$ agent-studio run</div>
              <div>Starting agent execution...</div>
              
              {/* 実際の実行ログをコンソール風に表示 */}
              {displayLogs.map((log, index) => {
                let prefix = '●'
                let color = 'text-gray-400'
                
                if (log.level === 'info') {
                  if (log.message.includes('完了') || log.message.includes('受信') || log.message.includes('生成') || log.message.includes('保存') || log.message.includes('出力')) {
                    prefix = '✓'
                    color = 'text-green-400'
                  } else if (log.message.includes('開始')) {
                    prefix = '→'
                    color = 'text-blue-400'
                  }
                } else if (log.level === 'warning') {
                  prefix = '⚠'
                  color = 'text-yellow-400'
                } else if (log.level === 'error') {
                  prefix = '✗'
                  color = 'text-red-400'
                }

                // メッセージを簡潔なCLI風に変換
                let cliMessage = log.message
                if (log.message.includes('Input') && log.message.includes('完了')) {
                  cliMessage = 'Input node processed'
                } else if (log.message.includes('LLM') && log.message.includes('完了')) {
                  cliMessage = 'LLM node completed'
                } else if (log.message.includes('RAG') && log.message.includes('検索')) {
                  const count = log.message.match(/(\d+)件/)
                  if (count && parseInt(count[1]) === 0) {
                    cliMessage = 'RAG retriever: No documents found'
                  } else {
                    cliMessage = `RAG retriever: Found ${count ? count[1] : '0'} documents`
                  }
                } else if (log.message.includes('埋め込み') && log.message.includes('生成')) {
                  cliMessage = 'Embedding vectors generated'
                } else if (log.message.includes('ベクトルストア') && log.message.includes('保存')) {
                  cliMessage = 'Vector store updated'
                } else if (log.message.includes('ツール実行完了')) {
                  cliMessage = 'Tool execution completed'
                } else if (log.message.includes('結果を出力')) {
                  cliMessage = 'Output generated'
                } else if (log.message.includes('ワークフロー実行が完了')) {
                  // 実行時間を計算（簡易）
                  const executionTime = displayLogs.length > 0 ? (displayLogs.length * 0.5).toFixed(1) : '0.0'
                  cliMessage = `Execution completed in ${executionTime}s`
                }

                return (
                  <div key={index} className={`flex items-start space-x-2 ${color}`}>
                    <span className="w-4 text-center">{prefix}</span>
                    <span className="flex-1">{cliMessage}</span>
                  </div>
                )
              })}
              
              {/* 実行中インジケーター */}
              {displayLogs.length > 0 && !displayLogs[displayLogs.length - 1]?.message.includes('完了') && (
                <div className="flex items-center space-x-2 text-blue-400 animate-pulse">
                  <span className="w-4 text-center">●</span>
                  <span>Processing...</span>
                </div>
              )}
              
              {/* 空の場合のデフォルト表示 */}
              {displayLogs.length === 0 && (
                <>
                  <div className="text-green-400">✓ Agent Studio initialized</div>
                  <div className="text-gray-400">Ready for execution...</div>
                </>
              )}
            </div>
          </div>
        )
    }
  }

  return (
    <div className="h-full bg-white flex flex-col">
      {/* Header with Tabs */}
      <div className="flex items-center justify-between p-3 border-b border-gray-200 bg-gray-50 flex-shrink-0">
        <div className="flex space-x-1">
          <button
            onClick={() => setActiveTab('logs')}
            className={`text-sm font-medium px-3 py-2 rounded-md transition-colors ${
              activeTab === 'logs' 
                ? 'bg-white text-blue-600 shadow-sm border border-gray-200' 
                : 'text-gray-600 hover:text-gray-800 hover:bg-gray-100'
            }`}
          >
            ログ
          </button>
          <button
            onClick={() => setActiveTab('trace')}
            className={`text-sm font-medium px-3 py-2 rounded-md transition-colors ${
              activeTab === 'trace' 
                ? 'bg-white text-blue-600 shadow-sm border border-gray-200' 
                : 'text-gray-600 hover:text-gray-800 hover:bg-gray-100'
            }`}
          >
            トレース
          </button>
          <button
            onClick={() => setActiveTab('console')}
            className={`text-sm font-medium px-3 py-2 rounded-md transition-colors ${
              activeTab === 'console' 
                ? 'bg-white text-blue-600 shadow-sm border border-gray-200' 
                : 'text-gray-600 hover:text-gray-800 hover:bg-gray-100'
            }`}
          >
            コンソール
          </button>
        </div>
        
        <button
          onClick={onClose}
          className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-200 rounded-lg transition-colors"
          title="ログパネルを閉じる"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
      
      {/* Scrollable Content */}
      <div className="flex-1 overflow-y-auto">
        {renderContent()}
      </div>
    </div>
  )
}
