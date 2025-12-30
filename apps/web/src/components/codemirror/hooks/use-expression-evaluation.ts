import { useCallback, useEffect, useState } from "react";
import type { EvaluationContext, ExpressionStatusMap } from "../types";
import { safeEval } from "../utils/eval";

type ExpressionMatch = {
  fullMatch: string;
  code: string;
  index: number;
  length: number;
};

type Replacement = {
  index: number;
  length: number;
  value: string;
};

type EvaluationResult = {
  globalError: string | null;
  previewValue: string;
  expressionStatusMap: ExpressionStatusMap;
};

const EXPRESSION_REGEX = /\{\{([\s\S]*?)\}\}/g;

/**
 * Extract all expression matches from text
 */
function extractExpressions(text: string): ExpressionMatch[] {
  const matches: ExpressionMatch[] = [];
  let match: RegExpExecArray | null;

  // biome-ignore lint/suspicious/noAssignInExpressions: regex exec pattern requires assignment in condition
  while ((match = EXPRESSION_REGEX.exec(text)) !== null) {
    const code = match[1].trim();
    if (code) {
      matches.push({
        fullMatch: match[0],
        code,
        index: match.index,
        length: match[0].length,
      });
    }
  }

  return matches;
}

/**
 * Evaluate expressions and build status map
 */
function evaluateExpressions(
  matches: ExpressionMatch[],
  context: EvaluationContext
): {
  statusMap: ExpressionStatusMap;
  globalError: string | null;
  replacements: Replacement[];
} {
  const statusMap: ExpressionStatusMap = new Map();
  let globalError: string | null = null;
  const replacements: Replacement[] = [];

  for (const { fullMatch, code, index } of matches) {
    const template = `{{${code}}}`;
    const { value: evaluatedValue, error } = safeEval(template, context);

    if (error) {
      statusMap.set(index, "error");
      if (!globalError) {
        globalError = `Evaluation Error: ${error}`;
      }
    } else {
      statusMap.set(index, "success");
      if (!globalError) {
        replacements.push({
          index,
          length: fullMatch.length,
          value: String(evaluatedValue),
        });
      }
    }
  }

  return { statusMap, globalError, replacements };
}

/**
 * Build preview value by replacing expressions with evaluated values
 */
function buildPreviewValue(text: string, replacements: Replacement[]): string {
  if (replacements.length === 0) {
    return text;
  }

  // Sort in reverse order to replace from end to start
  const sortedReplacements = [...replacements].sort(
    (a, b) => b.index - a.index
  );

  let finalPreview = text;
  for (const { index, length, value } of sortedReplacements) {
    finalPreview =
      finalPreview.slice(0, index) + value + finalPreview.slice(index + length);
  }

  return finalPreview;
}

/**
 * Hook to evaluate expressions in CodeMirror value
 */
export function useExpressionEvaluation(
  value: string,
  context: EvaluationContext
): EvaluationResult {
  const [globalError, setGlobalError] = useState<string | null>(null);
  const [previewValue, setPreviewValue] = useState<string>("");
  const [expressionStatusMap, setExpressionStatusMap] =
    useState<ExpressionStatusMap>(new Map());

  const handleEvaluate = useCallback(
    (text: string) => {
      const matches = extractExpressions(text);
      const {
        statusMap,
        globalError: error,
        replacements,
      } = evaluateExpressions(matches, context);
      const preview = error ? "" : buildPreviewValue(text, replacements);

      setGlobalError(error);
      setPreviewValue(preview);
      setExpressionStatusMap(statusMap);
    },
    [context]
  );

  useEffect(() => {
    handleEvaluate(value);
  }, [value, handleEvaluate]);

  return {
    globalError,
    previewValue,
    expressionStatusMap,
  };
}
