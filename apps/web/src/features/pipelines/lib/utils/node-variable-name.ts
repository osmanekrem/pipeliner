import type { Node } from "@xyflow/react";

const WORD_SPLIT_REGEX = /\s+/;
const VALID_START_REGEX = /^[a-zA-Z_$]/;
const INVALID_CHARS_REGEX = /[^a-zA-Z0-9_$]/g;
const INDEX_SUFFIX_REGEX = /^(\d+)$/;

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
 * If multiple nodes of the same type exist, appends an index.
 *
 * @param nodeLabel - The label of the node (e.g., "HTTP Request")
 * @param nodeType - The type of the node
 * @param allNodes - All nodes in the pipeline
 * @param currentNodeId - Optional current node ID to exclude from count
 * @returns The generated variable name (e.g., "httpRequest" or "httpRequest1")
 */
export function generateDefaultVariableName(
  nodeLabel: string,
  nodeType: string,
  allNodes: Node[],
  currentNodeId?: string
): string {
  const baseName = labelToVariableName(nodeLabel);

  // Filter nodes of the same type, excluding the current node
  const sameTypeNodes = allNodes.filter(
    (node) => node.type === nodeType && node.id !== currentNodeId
  );

  // If no other nodes of the same type, return base name
  if (sameTypeNodes.length === 0) {
    return baseName;
  }

  // Find the highest index used
  const existingNames = sameTypeNodes
    .map((node) => {
      const data = node.data as { variableName?: string };
      return data.variableName;
    })
    .filter(Boolean) as string[];

  // Extract indices from existing names
  const indices: number[] = [];
  for (const name of existingNames) {
    if (name === baseName) {
      indices.push(0); // Base name counts as index 0
    } else if (name.startsWith(baseName)) {
      const suffix = name.slice(baseName.length);
      const match = INDEX_SUFFIX_REGEX.exec(suffix);
      if (match) {
        const matchedIndex = match[1];
        if (matchedIndex) {
          indices.push(Number.parseInt(matchedIndex, 10));
        }
      }
    }
  }

  // Find the next available index
  let index = 1;
  while (indices.includes(index)) {
    index += 1;
  }

  // If base name is not used, use it; otherwise use indexed version
  if (!existingNames.includes(baseName)) {
    return baseName;
  }

  return `${baseName}${index}`;
}
