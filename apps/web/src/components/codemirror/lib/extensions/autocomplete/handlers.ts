import type {
  Completion,
  CompletionContext,
  CompletionResult,
} from "@codemirror/autocomplete";
import {
  getFunctionCompletions,
  templateHelpersConfig,
} from "@osman-boru/template";
import type { EvaluationContext } from "../../../types";
import {
  getEarlierNodesCompletions,
  getMetadataCompletions,
  getPropertyCompletions,
} from "./completions";
import { VALID_FOR_PATTERN } from "./constants";
import { getCurrentObject } from "./navigation";
import { completionInfoMap } from "./panel";
import {
  calculateFromPosition,
  extractFullPath,
  extractObjectPath,
} from "./parsing";
import { formatDocToHTML } from "./utils";

export function handlePropertyAccess(
  ctx: CompletionContext,
  word: string,
  before: string,
  context: EvaluationContext
): CompletionResult | null {
  const objectPath = extractObjectPath(word, before);
  const fullPath = extractFullPath(objectPath);
  const currentObj = getCurrentObject(fullPath, context);

  if (!currentObj?.obj) {
    return null;
  }

  const propertyCompletions = getPropertyCompletions(currentObj.obj);

  if (propertyCompletions.length === 0) {
    return null;
  }

  const from = calculateFromPosition(ctx, word, before);

  return {
    from,
    options: propertyCompletions,
    validFor: VALID_FOR_PATTERN,
  };
}

export function handleTopLevelCompletions(
  ctx: CompletionContext,
  word: string,
  before: string,
  context: EvaluationContext
): CompletionResult | null {
  const functionCompletions = getFunctionCompletions().map((func) => {
    const helper = templateHelpersConfig.find(
      (h) => h.autocomplete?.label === func.label
    );
    const doc = helper?.autocomplete?.doc || func.info;

    const infoHTML = formatDocToHTML(doc);
    completionInfoMap.set(func.label, infoHTML);

    return {
      ...func,
    } as Completion;
  });

  const completions: Completion[] = [
    ...getMetadataCompletions(context),
    ...getEarlierNodesCompletions(context),
    ...functionCompletions,
  ];

  if (completions.length === 0) {
    return null;
  }

  let from: number;
  if (word.length > 0) {
    from = ctx.pos - word.length;
  } else if (before.endsWith("$")) {
    from = ctx.pos - 1;
  } else {
    from = ctx.pos;
  }

  return {
    from,
    options: completions,
    validFor: VALID_FOR_PATTERN,
  };
}
