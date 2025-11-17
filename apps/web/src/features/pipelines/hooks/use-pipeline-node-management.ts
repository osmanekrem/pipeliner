import { useReactFlow } from "@xyflow/react";
import { useCallback } from "react";
import {
  canDeleteNode,
  normalizeNodes,
} from "../lib/utils/node-management";

/**
 * Pipeline node yönetimi için custom hook
 * Node silme işlemlerini merkezi bir yerden yönetir
 */
export function usePipelineNodeManagement() {
  const { setNodes, setEdges, getNodes } = useReactFlow();

  const deleteNode = useCallback(
    (nodeId: string) => {
      const currentNode = getNodes().find((node) => node.id === nodeId);

      // Node silinebilir mi kontrol et
      if (!canDeleteNode(currentNode)) {
        return;
      }

      // Node'u ve bağlı edge'leri sil
      setNodes((nodes) => {
        const filteredNodes = nodes.filter((node) => node.id !== nodeId);
        // Node'ları normalize et (INITIAL node kurallarını uygula)
        return normalizeNodes(filteredNodes);
      });

      setEdges((edges) =>
        edges.filter((edge) => edge.source !== nodeId && edge.target !== nodeId)
      );
    },
    [setNodes, setEdges, getNodes]
  );

  return {
    deleteNode,
  };
}

