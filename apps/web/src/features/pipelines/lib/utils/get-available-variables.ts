import type { Edge, Node } from "@xyflow/react";

/**
 * Builds a reverse adjacency map (target -> sources) from edges.
 */
function buildReverseAdjacencyMap(edges: Edge[]): Map<string, Set<string>> {
  const reverseAdjacencyMap = new Map<string, Set<string>>();
  for (const edge of edges) {
    if (!reverseAdjacencyMap.has(edge.target)) {
      reverseAdjacencyMap.set(edge.target, new Set());
    }
    reverseAdjacencyMap.get(edge.target)?.add(edge.source);
  }
  return reverseAdjacencyMap;
}

/**
 * Finds all node IDs that come before a specific node using BFS.
 */
function findPrecedingNodeIds(
  targetNodeId: string,
  reverseAdjacencyMap: Map<string, Set<string>>
): Set<string> {
  const precedingNodeIds = new Set<string>();
  const queue = [targetNodeId];
  const visited = new Set<string>();

  while (queue.length > 0) {
    const currentId = queue.shift();
    if (!currentId || visited.has(currentId)) {
      continue;
    }
    visited.add(currentId);

    const sources = reverseAdjacencyMap.get(currentId);
    if (sources) {
      for (const sourceId of sources) {
        if (!visited.has(sourceId)) {
          precedingNodeIds.add(sourceId);
          queue.push(sourceId);
        }
      }
    }
  }

  return precedingNodeIds;
}

/**
 * Finds all nodes that come before a specific node in the pipeline execution order.
 * Uses a reverse BFS from the target node to find all ancestor nodes.
 */
function findPrecedingNodes(
  targetNodeId: string,
  nodes: Node[],
  edges: Edge[]
): Node[] {
  const reverseAdjacencyMap = buildReverseAdjacencyMap(edges);
  const precedingNodeIds = findPrecedingNodeIds(
    targetNodeId,
    reverseAdjacencyMap
  );

  const nodeMap = new Map(nodes.map((n) => [n.id, n]));
  return Array.from(precedingNodeIds)
    .map((id) => nodeMap.get(id))
    .filter((node): node is Node => node !== undefined);
}

/**
 * Extracts variable names from nodes that have variableName configured.
 * Returns a map of variable names to their node information.
 */
export function getAvailableVariables(
  currentNodeId: string,
  nodes: Node[],
  edges: Edge[]
): Array<{
  name: string;
  nodeId: string;
  nodeType: string;
  nodeLabel: string;
}> {
  const precedingNodes = findPrecedingNodes(currentNodeId, nodes, edges);

  const variables: Array<{
    name: string;
    nodeId: string;
    nodeType: string;
    nodeLabel: string;
  }> = [];

  for (const node of precedingNodes) {
    const nodeData = node.data as { variableName?: string };
    if (nodeData.variableName) {
      variables.push({
        name: nodeData.variableName,
        nodeId: node.id,
        nodeType: node.type || "unknown",
        nodeLabel:
          (node.data as { label?: string }).label || node.type || "Node",
      });
    }
  }

  return variables;
}
