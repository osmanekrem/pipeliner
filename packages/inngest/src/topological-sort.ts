import type { Node } from "@osman-boru/db/src/index";
import type { Edge } from "@osman-boru/validation";
import toposort from "toposort";

function buildAdjacencyMap(edges: Edge[]): Map<string, Set<string>> {
  const adjacencyMap = new Map<string, Set<string>>();
  for (const edge of edges) {
    const sourceId = edge.source;
    const targetId = edge.target;

    if (!adjacencyMap.has(sourceId)) {
      adjacencyMap.set(sourceId, new Set());
    }
    const sourceSet = adjacencyMap.get(sourceId);
    if (sourceSet) {
      sourceSet.add(targetId);
    }
  }
  return adjacencyMap;
}

function findReachableNodes(
  triggerNodeId: string,
  adjacencyMap: Map<string, Set<string>>
): Set<string> {
  const reachableNodes = new Set<string>();
  const queue = [triggerNodeId];
  reachableNodes.add(triggerNodeId);

  while (queue.length > 0) {
    const currentId = queue.shift();
    if (!currentId) {
      break;
    }
    const neighbors = adjacencyMap.get(currentId);

    if (neighbors) {
      for (const neighborId of Array.from(neighbors)) {
        if (!reachableNodes.has(neighborId)) {
          reachableNodes.add(neighborId);
          queue.push(neighborId);
        }
      }
    }
  }

  return reachableNodes;
}

function performTopologicalSort(connections: [string, string][]): string[] {
  try {
    const sortedNodes = toposort(connections);
    return Array.from(new Set(sortedNodes));
  } catch (error) {
    if (error instanceof Error && error.message.includes("Cyclic")) {
      throw new Error("Cyclic dependency detected");
    }
    throw error;
  }
}

function buildResultWithTriggerFirst(
  sortedNodeIds: string[],
  nodeMap: Map<string, Node>,
  reachableNodes: Set<string>,
  triggerNode: Node
): Node[] {
  const result = sortedNodeIds
    .map((id) => nodeMap.get(id))
    .filter(
      (node): node is Node => node !== undefined && reachableNodes.has(node.id)
    );

  const triggerIndex = result.findIndex((n) => n.id === triggerNode.id);
  if (triggerIndex > 0) {
    result.splice(triggerIndex, 1);
    result.unshift(triggerNode);
  } else if (triggerIndex === -1) {
    result.unshift(triggerNode);
  }

  return result;
}

export const topologicalSort = (
  nodes: Node[],
  edges: Edge[],
  triggerNode: Node
): Node[] => {
  if (edges.length === 0) {
    return [triggerNode];
  }

  const adjacencyMap = buildAdjacencyMap(edges);
  const reachableNodes = findReachableNodes(triggerNode.id, adjacencyMap);

  console.log("reachableNodes", reachableNodes);
  console.log("adjacencyMap", adjacencyMap);

  const reachableEdges = edges.filter(
    (edge) => reachableNodes.has(edge.source) && reachableNodes.has(edge.target)
  );

  const connections: [string, string][] = reachableEdges.map((edge) => [
    edge.source,
    edge.target,
  ]);

  const sortedNodeIds = performTopologicalSort(connections);
  const nodeMap = new Map(nodes.map((n) => [n.id, n]));

  return buildResultWithTriggerFirst(
    sortedNodeIds,
    nodeMap,
    reachableNodes,
    triggerNode
  );
};
