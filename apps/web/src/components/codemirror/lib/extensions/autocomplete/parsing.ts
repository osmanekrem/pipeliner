import type { CompletionContext } from "@codemirror/autocomplete";
import {
  DOLLAR_FUNC_CALL_PATTERN,
  DOLLAR_FUNCTION_PATTERN,
  WHITESPACE_SPLIT_PATTERN,
  WORD_PATTERN,
} from "./constants";

export function parseExpression(context: CompletionContext): {
  text: string;
  pos: number;
  before: string;
  after: string;
  word: string;
} {
  const { state, pos } = context;
  const line = state.doc.lineAt(pos);
  const text = line.text;
  const before = text.slice(0, pos - line.from);
  const after = text.slice(pos - line.from);

  const wordMatch = WORD_PATTERN.exec(before);
  const word = wordMatch ? wordMatch[1] : "";

  return { text, pos, before, after, word };
}

export function isInsideExpression(context: CompletionContext): boolean {
  const { state, pos } = context;
  const text = state.doc.sliceString(0, pos);

  const lastOpen = text.lastIndexOf("{{");
  if (lastOpen === -1) {
    return false;
  }

  const nextClose = text.indexOf("}}", lastOpen);
  if (nextClose === -1) {
    return true;
  }

  return pos < nextClose;
}

export function parseDollarFunctionFormat(
  word: string
): { contextKey: string; pathAfterRoot: string } | null {
  const dollarFunctionMatch = DOLLAR_FUNCTION_PATTERN.exec(word);
  if (!dollarFunctionMatch) {
    return null;
  }

  const contextKey = dollarFunctionMatch[1];
  const afterFunction = word.slice(dollarFunctionMatch[0].length);
  const pathAfterRoot = afterFunction.startsWith(".")
    ? afterFunction.slice(1)
    : "";

  return { contextKey, pathAfterRoot };
}

export function parseDollarVariableFormat(
  word: string,
  context: Record<string, unknown>
): { contextKey: string; pathAfterRoot: string } | null {
  const parts = word.split(".");
  const rootKey = parts[0];

  let contextKey: string | undefined = rootKey;
  if (!(rootKey in context) && rootKey.startsWith("$")) {
    const keyWithoutDollar = rootKey.slice(1);
    if (keyWithoutDollar in context) {
      contextKey = keyWithoutDollar;
    } else {
      return null;
    }
  } else if (!(rootKey in context)) {
    return null;
  }

  const pathAfterRoot = parts.length > 1 ? parts.slice(1).join(".") : "";

  return { contextKey, pathAfterRoot };
}

export function parseDollarFunctionCall(
  word: string
): { helperName: string; pathAfterCall: string } | null {
  const match = DOLLAR_FUNC_CALL_PATTERN.exec(word);
  if (!match) {
    return null;
  }

  const helperName = `$${match[1]}`;
  const afterCall = word.slice(match[0].length);
  const pathAfterCall = afterCall.startsWith(".") ? afterCall.slice(1) : "";

  return { helperName, pathAfterCall };
}

export function extractObjectPath(word: string, before: string): string {
  const cleanBefore = before.replaceAll("{{", "").trim();

  if (cleanBefore.endsWith(".")) {
    return cleanBefore.slice(0, -1).trim();
  }
  if (word.includes(".")) {
    return word.split(".").slice(0, -1).join(".");
  }
  return cleanBefore.slice(0, -1).trim();
}

export function findClosingParen(path: string): number {
  let parenCount = 0;
  for (let i = 0; i < path.length; i += 1) {
    const char = path[i];
    if (char === "(") {
      parenCount += 1;
    } else if (char === ")") {
      parenCount -= 1;
      if (parenCount === 0) {
        return i + 1;
      }
    }
  }
  return -1;
}

export function extractFullPath(objectPath: string): string {
  const dollarIndex = objectPath.indexOf("$");
  if (dollarIndex < 0) {
    return objectPath;
  }

  let pathFromDollar = objectPath.slice(dollarIndex);

  const funcCallMatch = DOLLAR_FUNC_CALL_PATTERN.exec(pathFromDollar);
  if (funcCallMatch) {
    const afterCall = pathFromDollar.slice(funcCallMatch[0].length);
    const firstPart = afterCall.split(WHITESPACE_SPLIT_PATTERN)[0];
    return (funcCallMatch[0] + firstPart).trim();
  }

  if (pathFromDollar.startsWith("$(")) {
    const endIndex = findClosingParen(pathFromDollar);
    if (endIndex > 0) {
      const afterParen = pathFromDollar.slice(endIndex);
      const firstPart = afterParen.split(WHITESPACE_SPLIT_PATTERN)[0];
      pathFromDollar = pathFromDollar.slice(0, endIndex) + firstPart;
    }
  }

  return pathFromDollar.trim();
}

export function calculateFromPosition(
  ctx: CompletionContext,
  word: string,
  before: string
): number {
  const cleanBefore = before.replaceAll("{{", "").trim();

  if (cleanBefore.endsWith(".")) {
    return ctx.pos;
  }
  if (word.includes(".")) {
    const lastDotIndex = cleanBefore.lastIndexOf(".");
    if (lastDotIndex >= 0) {
      return ctx.pos - (cleanBefore.length - lastDotIndex - 1);
    }
    return ctx.pos - word.length;
  }
  return ctx.pos - word.length;
}
