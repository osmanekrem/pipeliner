import type { Node } from "@xyflow/react";

const WORD_SPLIT_REGEX = /\s+/;
const VALID_START_REGEX = /^[a-zA-Z_$]/;
const INVALID_CHARS_REGEX = /[^a-zA-Z0-9_$]/g;
const INDEX_SUFFIX_REGEX = /^(\d+)$/;
const BASE_NAME_WITH_INDEX_REGEX = /^(.+?)(\d+)$/;

/**
 * Converts a node label to a valid variable name (camelCase)
 * Example: "HTTP Request" -> "httpRequest"
 */
function labelToVariableName(label: string): string {
  // Convert to camelCase: split by spaces, lowercase first word, capitalize others
  const words = label.trim().split(WORD_SPLIT_REGEX);
  if (words.length === 0) {
    return "node";
  }

  const firstWord = words[0];
  if (!firstWord) {
    return "node";
  }

  const firstWordLower = firstWord.toLowerCase();
  const restWords = words
    .slice(1)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase());

  const baseName = firstWordLower + restWords.join("");

  // Ensure it starts with a letter or underscore (valid variable name)
  if (!VALID_START_REGEX.test(baseName)) {
    return `_${baseName}`;
  }

  // Remove any invalid characters, keeping only letters, numbers, underscores, and $
  return baseName.replaceAll(INVALID_CHARS_REGEX, "");
}

/**
 * Generates a default variable name for a node based on its label.
 * If a node with the same variable name exists, appends an index.
 *
 * @param nodeLabel - The label of the node (e.g., "HTTP Request")
 * @param nodeType - The type of the node (unused, kept for backward compatibility)
 * @param allNodes - All nodes in the pipeline
 * @param currentNodeId - Optional current node ID to exclude from count
 * @returns The generated variable name (e.g., "httpRequest" or "httpRequest1")
 */
export function generateDefaultVariableName(
  nodeLabel: string,
  _nodeType: string,
  allNodes: Node[],
  currentNodeId?: string
): string {
  const baseName = labelToVariableName(nodeLabel);

  // If no currentNodeId provided, use a temporary ID that won't match any node
  const tempNodeId = currentNodeId ?? "__temp__";

  // Use ensureUniqueVariableName to ensure uniqueness
  return ensureUniqueVariableName(baseName, allNodes, tempNodeId);
}

/**
 * Extracts the base name from a variable name, removing any trailing numeric suffix.
 * Example: "httpRequest1" -> "httpRequest"
 */
function extractBaseName(variableName: string): string {
  const match = BASE_NAME_WITH_INDEX_REGEX.exec(variableName);
  return match ? (match[1] ?? variableName) : variableName;
}

/**
 * Extracts all indices from existing names that match the base name pattern.
 */
function extractIndicesFromNames(
  existingNames: string[],
  baseName: string
): number[] {
  const indices: number[] = [];

  for (const name of existingNames) {
    if (name === baseName) {
      indices.push(0); // Base name counts as index 0
      continue;
    }

    if (!name.startsWith(baseName)) {
      continue;
    }

    const suffix = name.slice(baseName.length);
    const match = INDEX_SUFFIX_REGEX.exec(suffix);
    if (match?.[1]) {
      indices.push(Number.parseInt(match[1], 10));
    }
  }

  return indices;
}

/**
 * Finds the next available index that is not in the provided indices array.
 */
function findNextAvailableIndex(indices: number[]): number {
  let index = 1;
  while (indices.includes(index)) {
    index += 1;
  }
  return index;
}

/**
 * Ensures a variable name is unique among all nodes.
 * If the name already exists, appends an index to make it unique.
 *
 * @param variableName - The desired variable name
 * @param allNodes - All nodes in the pipeline
 * @param currentNodeId - The ID of the current node to exclude from check
 * @returns A unique variable name (e.g., "httpRequest" or "httpRequest1")
 */
export function ensureUniqueVariableName(
  variableName: string,
  allNodes: Node[],
  currentNodeId: string
): string {
  const trimmedName = variableName.trim();

  if (!trimmedName) {
    return trimmedName;
  }

  const otherNodes = allNodes.filter((node) => node.id !== currentNodeId);
  const existingNames = otherNodes
    .map((node) => {
      const data = node.data as { variableName?: string };
      return data.variableName;
    })
    .filter(Boolean) as string[];

  if (!existingNames.includes(trimmedName)) {
    return trimmedName;
  }

  const baseName = extractBaseName(trimmedName);
  const indices = extractIndicesFromNames(existingNames, baseName);
  const nextIndex = findNextAvailableIndex(indices);

  return `${baseName}${nextIndex}`;
}
