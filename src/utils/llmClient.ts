interface LLMConfig {
  endpoint: string
  apiKey: string
  model: string
  temperature: number
  maxTokens: number
}

export interface ChatMessage {
  role: 'system' | 'user' | 'assistant'
  content: string
}

export interface LLMResponse {
  success: boolean
  content: string
  usage?: {
    prompt_tokens: number
    completion_tokens: number
    total_tokens: number
  }
  error?: string
}

export class LLMClient {
  private config: LLMConfig

  constructor(config: LLMConfig) {
    this.config = config
  }

  updateConfig(config: LLMConfig) {
    this.config = config
  }

  async chat(messages: ChatMessage[]): Promise<LLMResponse> {
    try {
      const response = await fetch(`${this.config.endpoint}/chat/completions`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${this.config.apiKey}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          model: this.config.model,
          messages: messages,
          temperature: this.config.temperature,
          max_tokens: this.config.maxTokens,
          stream: false
        })
      })

      if (!response.ok) {
        const errorText = await response.text()
        return {
          success: false,
          content: '',
          error: `HTTP ${response.status}: ${errorText}`
        }
      }

      const data = await response.json()
      
      return {
        success: true,
        content: data.choices?.[0]?.message?.content || '',
        usage: data.usage
      }
    } catch (error) {
      return {
        success: false,
        content: '',
        error: error instanceof Error ? error.message : '不明なエラー'
      }
    }
  }

  async complete(prompt: string, systemPrompt?: string): Promise<LLMResponse> {
    const messages: ChatMessage[] = []
    
    if (systemPrompt) {
      messages.push({ role: 'system', content: systemPrompt })
    }
    
    messages.push({ role: 'user', content: prompt })
    
    return this.chat(messages)
  }

  // RAG用の埋め込みベクトル生成（将来の拡張用）
  async generateEmbedding(text: string): Promise<{ success: boolean; embedding?: number[]; error?: string }> {
    try {
      // vLLMが埋め込みAPIをサポートしている場合
      const response = await fetch(`${this.config.endpoint}/embeddings`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${this.config.apiKey}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          model: this.config.model,
          input: text
        })
      })

      if (!response.ok) {
        return {
          success: false,
          error: `埋め込みAPI未対応: HTTP ${response.status}`
        }
      }

      const data = await response.json()
      
      return {
        success: true,
        embedding: data.data?.[0]?.embedding || []
      }
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : '不明なエラー'
      }
    }
  }

  // 利用可能なモデル一覧を取得
  async getAvailableModels(): Promise<{ success: boolean; models?: string[]; error?: string }> {
    try {
      const response = await fetch(`${this.config.endpoint}/models`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${this.config.apiKey}`
        }
      })

      if (!response.ok) {
        return {
          success: false,
          error: `HTTP ${response.status}`
        }
      }

      const data = await response.json()
      const models = data.data?.map((model: any) => model.id) || []
      
      return {
        success: true,
        models
      }
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : '不明なエラー'
      }
    }
  }
}

// デフォルトのLLMクライアント（シングルトン）
let defaultLLMClient: LLMClient | null = null

export const initializeLLMClient = (config: LLMConfig) => {
  defaultLLMClient = new LLMClient(config)
  return defaultLLMClient
}

export const getLLMClient = (): LLMClient | null => {
  return defaultLLMClient
}

// ローカルストレージからLLM設定を読み込み
export const loadLLMConfig = (): LLMConfig | null => {
  try {
    const saved = localStorage.getItem('llm-config')
    return saved ? JSON.parse(saved) : null
  } catch {
    return null
  }
}

// ローカルストレージにLLM設定を保存
export const saveLLMConfig = (config: LLMConfig) => {
  localStorage.setItem('llm-config', JSON.stringify(config))
}