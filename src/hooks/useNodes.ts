import { useState, useCallback } from 'react'
import { Node, useNodesState } from 'reactflow'
import { NodeData, NodeType } from '../types'

export const useNodes = () => {
  const [nodes, setNodes, onNodesChange] = useNodesState([])

  const addNode = useCallback((type: NodeType, position: { x: number; y: number }) => {
    const id = `${type}-${Date.now()}`
    const newNode: Node<NodeData> = {
      id,
      type: 'custom',
      position,
      data: {
        label: getDefaultLabel(type),
        type,
        config: getDefaultConfig(type),
        position
      }
    }
    
    setNodes((nds) => [...nds, newNode])
  }, [setNodes])

  const deleteNode = useCallback((nodeId: string) => {
    setNodes((nds) => nds.filter(node => node.id !== nodeId))
  }, [setNodes])

  const updateNodeData = useCallback((nodeId: string, data: Partial<NodeData>) => {
    setNodes((nds) => 
      nds.map((node) => 
        node.id === nodeId 
          ? { ...node, data: { ...node.data, ...data } }
          : node
      )
    )
  }, [setNodes])

  return {
    nodes,
    onNodesChange,
    addNode,
    deleteNode,
    updateNodeData,
    setNodes
  }
}

const getDefaultLabel = (type: NodeType): string => {
  const labels: Record<NodeType, string> = {
    llm: 'LLM Node',
    tool: 'Tool Node',
    condition: 'Condition Node',
    loop: 'Loop Node',
    input: 'Input Node',
    output: 'Output Node',
    subflow: 'Subflow Node',
    embedding: 'Embedding Node',
    vector_store: 'Vector Store Node',
    rag_retriever: 'RAG Retriever Node',
    rag_pipeline: 'RAG Pipeline Node'
  }
  return labels[type]
}

const getDefaultConfig = (type: NodeType): Record<string, any> => {
  switch (type) {
    case 'llm':
      return {
        model: 'gpt-3.5-turbo',
        prompt: '',
        temperature: 0.7,
        max_tokens: 1000
      }
    case 'embedding':
      return {
        model: 'text-embedding-3-large',
        chunk_size: 500,
        chunk_overlap: 50
      }
    case 'vector_store':
      return {
        backend: 'chroma',
        persist_path: './vector_db'
      }
    case 'rag_retriever':
      return {
        mode: 'vector',
        top_k: 8,
        score_threshold: 0.2,
        reranker: 'none'
      }
    case 'rag_pipeline':
      return {
        embedding_model: 'text-embedding-3-small',
        retriever_top_k: 5,
        rerank: true
      }
    case 'tool':
      return {
        tool_type: 'web_search',
        parameters: {}
      }
    case 'condition':
      return {
        condition: '',
        branches: ['true', 'false']
      }
    default:
      return {}
  }
}
