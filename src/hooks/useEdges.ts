import { useCallback } from 'react'
import { Edge, useEdgesState, addEdge, Connection } from 'reactflow'

export const useEdges = () => {
  const [edges, setEdges, onEdgesChange] = useEdgesState([])

  const onConnect = useCallback(
    (params: Connection) => {
      setEdges((eds) => addEdge(params, eds))
    },
    [setEdges]
  )

  const deleteEdge = useCallback((edgeId: string) => {
    setEdges((eds) => eds.filter(edge => edge.id !== edgeId))
  }, [setEdges])

  return {
    edges,
    onEdgesChange,
    onConnect,
    deleteEdge
  }
}
