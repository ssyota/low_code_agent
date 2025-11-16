export interface NodeData {
  id?: string
  label: string
  type: NodeType
  config: Record<string, any>
  position: { x: number; y: number }
}

export type NodeType = 
  | 'llm'
  | 'tool' 
  | 'condition'
  | 'loop'
  | 'input'
  | 'output'
  | 'subflow'
  | 'embedding'
  | 'vector_store'
  | 'rag_retriever'
  | 'rag_pipeline'

export interface LLMNodeConfig {
  model: string
  prompt: string
  temperature: number
  max_tokens: number
}

export interface RAGNodeConfig {
  embedding_model?: string
  chunk_size?: number
  chunk_overlap?: number
  backend?: string
  persist_path?: string
  mode?: string
  top_k?: number
  score_threshold?: number
  reranker?: string
}

export interface ToolNodeConfig {
  tool_type: string
  parameters: Record<string, any>
}

export interface ConditionNodeConfig {
  condition: string
  branches: string[]
}

export interface AgentGraph {
  id: string
  name: string
  nodes: NodeData[]
  edges: Array<{
    id: string
    source: string
    target: string
    sourceHandle?: string
    targetHandle?: string
  }>
}

export interface LogEntry {
  id: string
  timestamp: string
  level: 'info' | 'warning' | 'error'
  message: string
  nodeId?: string
}
