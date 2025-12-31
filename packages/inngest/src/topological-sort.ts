import type { Edge, Node } from "@osman-boru/db";
import toposort from "toposort";

// IF node branch info stored in context during execution
export type IfBranchInfo = {
  nodeId: string;
  branch: "true" | "false";
};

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

/**
 * Get the next nodes to execute after an IF node based on the branch result
 * This is used during execution to determine which path to follow
 */
export function getNextNodesAfterIf(
  ifNodeId: string,
  branch: "true" | "false",
  nodes: Node[],
  edges: Edge[]
): Node[] {
  const expectedHandle = `source-${branch}`;
  const nextEdges = edges.filter(
    (edge) => edge.source === ifNodeId && edge.sourceHandle === expectedHandle
  );

  const nextNodeIds = nextEdges.map((edge) => edge.target);
  const nodeMap = new Map(nodes.map((n) => [n.id, n]));

  return nextNodeIds
    .map((id) => nodeMap.get(id))
    .filter((node): node is Node => node !== undefined);
}

/**
 * Get nodes that should be skipped because they are on the wrong IF branch
 * This helps identify nodes that won't be executed
 */
export function getSkippedIfBranchNodes(
  ifNodeId: string,
  selectedBranch: "true" | "false",
  _nodes: Node[],
  edges: Edge[]
): Set<string> {
  const skippedNodes = new Set<string>();
  const skippedHandle = `source-${selectedBranch === "true" ? "false" : "true"}`;

  // Find edges from the IF node that go to the skipped branch
  const skippedEdges = edges.filter(
    (edge) => edge.source === ifNodeId && edge.sourceHandle === skippedHandle
  );

  // BFS to find all nodes reachable from the skipped branch
  const queue = skippedEdges.map((edge) => edge.target);

  while (queue.length > 0) {
    const currentId = queue.shift();
    if (!currentId || skippedNodes.has(currentId)) {
      continue;
    }

    skippedNodes.add(currentId);

    // Find all edges from this node
    const outgoingEdges = edges.filter((edge) => edge.source === currentId);
    for (const edge of outgoingEdges) {
      if (!skippedNodes.has(edge.target)) {
        queue.push(edge.target);
      }
    }
  }

  return skippedNodes;
}
