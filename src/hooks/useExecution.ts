import { useState } from 'react'
import { Play, Square, RotateCw, CheckCircle, XCircle, AlertCircle } from 'lucide-react'
import { NodeData, LogEntry } from '../types'
import { getLLMClient, LLMResponse } from '../utils/llmClient'

interface ExecutionEngineProps {
  nodes: NodeData[]
  onLog: (entry: LogEntry) => void
  inputData?: any // 入力データを受け取る
}

export const ExecutionEngine = ({ nodes, onLog, inputData }: ExecutionEngineProps) => {
  const [isRunning, setIsRunning] = useState(false)
  const [currentNodeId, setCurrentNodeId] = useState<string | null>(null)

  const executeWorkflow = async () => {
    setIsRunning(true)
    onLog({
      id: Date.now().toString(),
      timestamp: new Date().toLocaleTimeString(),
      level: 'info',
      message: '🚀 Agent Studio - ワークフロー実行エンジン起動',
    })

    // 実行順序を決定（簡単な例：inputノードから開始）
    const inputNodes = nodes.filter(node => node.type === 'input')
    
    if (inputNodes.length === 0) {
      onLog({
        id: Date.now().toString(),
        timestamp: new Date().toLocaleTimeString(),
        level: 'error',
        message: '❌ Inputノードが見つかりません。ワークフローにInputノードを追加してください。',
      })
      setIsRunning(false)
      return
    }

    onLog({
      id: Date.now().toString(),
      timestamp: new Date().toLocaleTimeString(),
      level: 'info',
      message: `📋 実行対象: ${nodes.length}個のノードを検出`,
    })

    // 各ノードを順次実行（シミュレート）
    for (const node of nodes) {
      setCurrentNodeId(node.id || null)
      
      await simulateNodeExecution(node)
      
      // 実行間隔
      await new Promise(resolve => setTimeout(resolve, 800))
    }

    setCurrentNodeId(null)
    setIsRunning(false)
    
    onLog({
      id: Date.now().toString(),
      timestamp: new Date().toLocaleTimeString(),
      level: 'info',
      message: '✅ ワークフロー実行が正常に完了しました',
    })
  }

  const simulateNodeExecution = async (node: NodeData) => {
    const startTime = Date.now()
    
    onLog({
      id: Date.now().toString(),
      timestamp: new Date().toLocaleTimeString(),
      level: 'info',
      message: `${node.label} の実行を開始`,
      nodeId: node.id
    })

    // ノードタイプに応じた実行シミュレート
    switch (node.type) {
      case 'input':
        await simulateDelay(500)
        
        // 実際の入力データがある場合は使用
        if (inputData) {
          let displayContent = ''
          let dataSource = ''
          
          if (inputData.type === 'text') {
            displayContent = inputData.content.substring(0, 50) + (inputData.content.length > 50 ? '...' : '')
            dataSource = 'テキスト入力'
          } else if (inputData.type === 'file') {
            displayContent = `ファイル: ${inputData.content}`
            dataSource = 'ファイルアップロード'
          } else if (inputData.type === 'structured') {
            const data = JSON.parse(inputData.content)
            displayContent = `企業名="${data.companyName}", 業界="${data.industry}"`
            dataSource = '構造化データ'
          }
          
          onLog({
            id: Date.now().toString(),
            timestamp: new Date().toLocaleTimeString(),
            level: 'info',
            message: `📥 入力データを受信しました (${dataSource})`,
            nodeId: node.id
          })
          onLog({
            id: Date.now().toString(),
            timestamp: new Date().toLocaleTimeString(),
            level: 'info',
            message: `📋 入力内容: ${displayContent}`,
            nodeId: node.id
          })
        } else {
          // フォールバック: デフォルトデータを使用
          onLog({
            id: Date.now().toString(),
            timestamp: new Date().toLocaleTimeString(),
            level: 'info',
            message: '📥 入力データを受信しました (デフォルト)',
            nodeId: node.id
          })
          onLog({
            id: Date.now().toString(),
            timestamp: new Date().toLocaleTimeString(),
            level: 'info',
            message: '📋 入力内容: 企業名="株式会社サンプル", 業界="IT"',
            nodeId: node.id
          })
        }
        break

      case 'llm':
        onLog({
          id: Date.now().toString(),
          timestamp: new Date().toLocaleTimeString(),
          level: 'info',
          message: `🧠 ${node.config.model || 'LLM'}に接続中...`,
          nodeId: node.id
        })

        // 実際のLLM APIを使用する場合
        const llmClient = getLLMClient()
        if (llmClient) {
          try {
            await simulateDelay(500) // 少し待ってUI更新
            
            // 入力データからプロンプトを構築
            let prompt = '企業分析を行ってください。'
            if (inputData) {
              if (inputData.type === 'text') {
                prompt = inputData.content
              } else if (inputData.type === 'structured') {
                const data = JSON.parse(inputData.content)
                prompt = `以下の企業について詳しく分析してください：\n企業名: ${data.companyName}\n業界: ${data.industry}\n概要: ${data.description || '不明'}`
              }
            }

            onLog({
              id: Date.now().toString(),
              timestamp: new Date().toLocaleTimeString(),
              level: 'info',
              message: `📝 プロンプト: "${prompt.substring(0, 50)}${prompt.length > 50 ? '...' : ''}"`,
              nodeId: node.id
            })

            const response: LLMResponse = await llmClient.complete(prompt, node.config.system_prompt)
            
            if (response.success) {
              onLog({
                id: Date.now().toString(),
                timestamp: new Date().toLocaleTimeString(),
                level: 'info',
                message: `✨ ${node.config.model || 'LLM'}による処理が完了しました`,
                nodeId: node.id
              })
              onLog({
                id: Date.now().toString(),
                timestamp: new Date().toLocaleTimeString(),
                level: 'info',
                message: `📄 出力: "${response.content.substring(0, 100)}${response.content.length > 100 ? '...' : ''}"`,
                nodeId: node.id
              })
              
              if (response.usage) {
                onLog({
                  id: Date.now().toString(),
                  timestamp: new Date().toLocaleTimeString(),
                  level: 'info',
                  message: `📊 トークン使用量: ${response.usage.total_tokens} (入力: ${response.usage.prompt_tokens}, 出力: ${response.usage.completion_tokens})`,
                  nodeId: node.id
                })
              }
            } else {
              onLog({
                id: Date.now().toString(),
                timestamp: new Date().toLocaleTimeString(),
                level: 'error',
                message: `❌ LLM処理エラー: ${response.error}`,
                nodeId: node.id
              })
            }
          } catch (error) {
            onLog({
              id: Date.now().toString(),
              timestamp: new Date().toLocaleTimeString(),
              level: 'error',
              message: `❌ LLM接続エラー: ${error instanceof Error ? error.message : '不明なエラー'}`,
              nodeId: node.id
            })
          }
        } else {
          // LLMクライアントが設定されていない場合はシミュレート
          await simulateDelay(2000)
          onLog({
            id: Date.now().toString(),
            timestamp: new Date().toLocaleTimeString(),
            level: 'warning',
            message: `⚠️ LLMが設定されていません。シミュレーションモードで実行`,
            nodeId: node.id
          })
          onLog({
            id: Date.now().toString(),
            timestamp: new Date().toLocaleTimeString(),
            level: 'info',
            message: '📄 出力: "株式会社サンプルは日本のIT企業で、主にソフトウェア開発を手がけています..."',
            nodeId: node.id
          })
        }
        break

      case 'embedding':
        onLog({
          id: Date.now().toString(),
          timestamp: new Date().toLocaleTimeString(),
          level: 'info',
          message: `🔢 テキスト埋め込みを生成中... (${node.config.model || 'default'})`,
          nodeId: node.id
        })
        await simulateDelay(1000)
        onLog({
          id: Date.now().toString(),
          timestamp: new Date().toLocaleTimeString(),
          level: 'info',
          message: `✅ テキスト埋め込みを生成しました`,
          nodeId: node.id
        })
        onLog({
          id: Date.now().toString(),
          timestamp: new Date().toLocaleTimeString(),
          level: 'info',
          message: `🔢 出力: ベクトル次元=${node.config.chunk_size || 500}, チャンク数=3`,
          nodeId: node.id
        })
        break

      case 'rag_retriever':
        onLog({
          id: Date.now().toString(),
          timestamp: new Date().toLocaleTimeString(),
          level: 'info',
          message: '🔍 ドキュメント検索を実行中...',
          nodeId: node.id
        })
        await simulateDelay(1500)
        const retrievedCount = Math.floor(Math.random() * 6) // 0-5件
        if (retrievedCount === 0) {
          onLog({
            id: Date.now().toString(),
            timestamp: new Date().toLocaleTimeString(),
            level: 'warning',
            message: `⚠️ RAG検索で関連ドキュメントが見つかりませんでした`,
            nodeId: node.id
          })
          onLog({
            id: Date.now().toString(),
            timestamp: new Date().toLocaleTimeString(),
            level: 'info',
            message: '📄 出力: 検索結果なし - フォールバック処理を実行',
            nodeId: node.id
          })
        } else {
          onLog({
            id: Date.now().toString(),
            timestamp: new Date().toLocaleTimeString(),
            level: 'info',
            message: `🎯 ${retrievedCount}件の関連文書を検索しました`,
            nodeId: node.id
          })
          onLog({
            id: Date.now().toString(),
            timestamp: new Date().toLocaleTimeString(),
            level: 'info',
            message: `📄 出力: 関連文書${retrievedCount}件 (相関スコア: 0.85-0.92)`,
            nodeId: node.id
          })
        }
        break

      case 'vector_store':
        onLog({
          id: Date.now().toString(),
          timestamp: new Date().toLocaleTimeString(),
          level: 'info',
          message: '💾 ベクトルストアに接続中...',
          nodeId: node.id
        })
        await simulateDelay(800)
        onLog({
          id: Date.now().toString(),
          timestamp: new Date().toLocaleTimeString(),
          level: 'info',
          message: '✅ ベクトルストアにデータを保存しました',
          nodeId: node.id
        })
        onLog({
          id: Date.now().toString(),
          timestamp: new Date().toLocaleTimeString(),
          level: 'info',
          message: '📊 出力: インデックス更新完了, 保存件数=1,234件',
          nodeId: node.id
        })
        break

      case 'tool':
        onLog({
          id: Date.now().toString(),
          timestamp: new Date().toLocaleTimeString(),
          level: 'info',
          message: `🔧 ツール実行中: ${node.config.tool_type || 'unknown'}`,
          nodeId: node.id
        })
        await simulateDelay(1200)
        onLog({
          id: Date.now().toString(),
          timestamp: new Date().toLocaleTimeString(),
          level: 'info',
          message: `✅ ツール実行完了: ${node.config.tool_type || 'unknown'}`,
          nodeId: node.id
        })
        onLog({
          id: Date.now().toString(),
          timestamp: new Date().toLocaleTimeString(),
          level: 'info',
          message: '📋 出力: API呼び出し成功, レスポンス取得済み',
          nodeId: node.id
        })
        break

      case 'output':
        await simulateDelay(300)
        onLog({
          id: Date.now().toString(),
          timestamp: new Date().toLocaleTimeString(),
          level: 'info',
          message: '📤 結果を出力しました',
          nodeId: node.id
        })
        onLog({
          id: Date.now().toString(),
          timestamp: new Date().toLocaleTimeString(),
          level: 'info',
          message: '🎉 最終出力: 企業分析レポート (PDF, 15ページ) 生成完了',
          nodeId: node.id
        })
        break

      default:
        await simulateDelay(500)
        onLog({
          id: Date.now().toString(),
          timestamp: new Date().toLocaleTimeString(),
          level: 'warning',
          message: `未知のノードタイプです: ${node.type}`,
          nodeId: node.id
        })
    }

    const executionTime = Date.now() - startTime
    onLog({
      id: Date.now().toString(),
      timestamp: new Date().toLocaleTimeString(),
      level: 'info',
      message: `${node.label} の実行が完了 (${executionTime}ms)`,
      nodeId: node.id
    })
  }

  const simulateDelay = (ms: number) => {
    return new Promise(resolve => setTimeout(resolve, ms))
  }

  const stopExecution = () => {
    setIsRunning(false)
    setCurrentNodeId(null)
    onLog({
      id: Date.now().toString(),
      timestamp: new Date().toLocaleTimeString(),
      level: 'warning',
      message: 'ワークフロー実行が停止されました',
    })
  }

  return {
    executeWorkflow,
    stopExecution,
    isRunning,
    currentNodeId
  }
}
