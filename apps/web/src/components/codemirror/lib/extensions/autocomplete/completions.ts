import type { Completion } from "@codemirror/autocomplete";
import { templateHelpersConfig } from "@osman-boru/template";
import { getPublicKeys } from "@/lib/utils";
import type { EvaluationContext } from "../../../types";
import { getLastContextKey } from "./navigation";
import { completionInfoMap } from "./panel";
import { formatDocToHTML, getCompletionType } from "./utils";

export function getPropertyCompletions(obj: unknown): Completion[] {
  if (obj === null || obj === undefined || typeof obj !== "object") {
    return [];
  }

  const completions: Completion[] = [];
  const keys = getPublicKeys(obj as Record<string, unknown>);

  for (const key of keys) {
    const value = (obj as Record<string, unknown>)[key];
    const valueType = Array.isArray(value) ? "array" : typeof value;
    const completionType = getCompletionType(valueType);
    const typeInfo = valueType === "object" ? "object" : valueType;

    // Store info in our custom map (don't add to completion to avoid default display)
    const infoHTML = `Property: <strong>${key}</strong><br><br><strong>Type:</strong> <code>${typeInfo}</code><br><br>Access this property from the current object.`;
    completionInfoMap.set(key, infoHTML);

    completions.push({
      label: key,
      type: completionType,
      section: "fields",
    } as Completion);
  }

  return completions;
}

export function getMetadataCompletions(
  context: EvaluationContext
): Completion[] {
  const completions: Completion[] = [];

  const lastKey = getLastContextKey(context);
  if (!lastKey) {
    return completions;
  }

  const helper = templateHelpersConfig.find((h) => h.name === "$json");
  const doc =
    helper?.autocomplete?.doc || "Previous node's execution response object";

  const infoHTML = formatDocToHTML(doc);
  completionInfoMap.set("$json", infoHTML);

  completions.push({
    label: "$json",
    type: "variable",
    section: "metadata",
  } as Completion);

  return completions;
}

export function getEarlierNodesCompletions(
  context: EvaluationContext
): Completion[] {
  const completions: Completion[] = [];

  const allKeys = getPublicKeys(context).filter((key) => key !== "$json");

  for (const key of allKeys) {
    const displayKey = `$('${key}')`;
    const contextKey = key;

    const docText = `Accesses the execution response from node "${contextKey}".\n\nYou can access nested properties using dot notation.\n\n**Example:**\n\`\`\`\n{{ $('${contextKey}') }}\n{{ $('${contextKey}').httpResponse }}\n{{ $('${contextKey}').data.user.name }}\n\`\`\``;

    const infoHTML = formatDocToHTML(docText);
    completionInfoMap.set(displayKey, infoHTML);

    completions.push({
      label: displayKey,
      type: "variable",
      section: "earlier-nodes",
    } as Completion);
  }

  return completions;
}
