import type {
  Completion,
  CompletionContext,
  CompletionResult,
} from "@codemirror/autocomplete";
import { autocompletion, selectedCompletion } from "@codemirror/autocomplete";
import type { EditorView, ViewUpdate } from "@codemirror/view";
import { ViewPlugin } from "@codemirror/view";
import {
  getFunctionCompletions,
  templateHelpersConfig,
} from "@osman-boru/template";
import { getPublicKeys } from "@/lib/utils";
import type { EvaluationContext } from "../../types";

// Regex patterns defined at top level for performance
const WORD_PATTERN = /(\$[\w.]*|\$\(['"][\w]+['"]\)[\w.]*|\$?[\w.]+)$/;
const VALID_FOR_PATTERN = /^\$?[\w.()'"]*$/;
const DOLLAR_FUNCTION_PATTERN = /\$\(['"](\w+)['"]\)/;
const WHITESPACE_SPLIT_PATTERN = /\s/;
// Pattern for $funcName() format (e.g., $now(), $if())
const DOLLAR_FUNC_CALL_PATTERN = /\$(\w+)\(\)/;

/**
 * Get completion type from value type
 */
function getCompletionType(
  valueType: string
): "class" | "function" | "variable" {
  if (valueType === "object") {
    return "class";
  }
  if (valueType === "function") {
    return "function";
  }
  return "variable";
}

/**
 * Format markdown-like documentation to HTML
 */
function formatDocToHTML(doc: string): string {
  // Escape HTML entities first to prevent XSS
  const escapeHtml = (text: string): string => {
    const div = document.createElement("div");
    div.textContent = text;
    return div.innerHTML;
  };

  let html = doc;

  // First, handle code blocks (triple backticks) - must be done before inline code
  // Use a more robust regex that handles multiline code blocks
  html = html.replace(/```([\s\S]*?)```/g, (_match, code) => {
    // Trim leading/trailing newlines from code block
    const trimmedCode = code.trim();

    // Try to parse as JSON and format with JSON.stringify
    let formattedCode: string;
    try {
      // Try to parse as JSON first
      const parsed = JSON.parse(trimmedCode);
      formattedCode = JSON.stringify(parsed, null, 2);
    } catch {
      // If not valid JSON, use original code
      formattedCode = trimmedCode;
    }

    const escapedCode = escapeHtml(formattedCode);
    return `<pre><code>${escapedCode}</code></pre>`;
  });

  // Then handle inline code (single backticks) - but skip those inside pre tags
  // We need to process from right to left to avoid index issues
  const inlineCodeMatches: Array<{
    match: string;
    code: string;
    index: number;
  }> = [];
  const inlineCodeRegex = /`([^`]+)`/g;

  let regexMatch: RegExpExecArray | null = inlineCodeRegex.exec(html);
  while (regexMatch !== null) {
    // Check if we're inside a pre tag
    const beforeMatch = html.substring(0, regexMatch.index);
    const openPreCount = (beforeMatch.match(/<pre>/g) || []).length;
    const closePreCount = (beforeMatch.match(/<\/pre>/g) || []).length;

    if (openPreCount <= closePreCount) {
      // Not inside pre tag, add to matches
      inlineCodeMatches.push({
        match: regexMatch[0],
        code: regexMatch[1],
        index: regexMatch.index,
      });
    }
    regexMatch = inlineCodeRegex.exec(html);
  }

  // Replace from right to left to preserve indices
  for (let i = inlineCodeMatches.length - 1; i >= 0; i--) {
    const { match: matchStr, code } = inlineCodeMatches[i];
    const escapedCode = escapeHtml(code);
    html =
      html.substring(0, inlineCodeMatches[i].index) +
      `<code>${escapedCode}</code>` +
      html.substring(inlineCodeMatches[i].index + matchStr.length);
  }

  // Handle bold text (**text**)
  html = html.replace(/\*\*(.*?)\*\*/g, (boldMatch, text) => {
    // Don't process bold inside code blocks
    const beforeMatch = html.substring(0, html.indexOf(boldMatch));
    const openPreCount = (beforeMatch.match(/<pre>/g) || []).length;
    const closePreCount = (beforeMatch.match(/<\/pre>/g) || []).length;
    if (openPreCount > closePreCount) {
      return boldMatch; // Inside pre tag, don't convert
    }
    return `<strong>${text}</strong>`;
  });

  // Convert newlines to full width divs, but skip those inside pre tags
  const lines = html.split("\n");
  let result = "";
  let insidePre = 0;

  for (const line of lines) {
    // Count pre tags in this line
    const preOpenInLine = (line.match(/<pre>/g) || []).length;
    const preCloseInLine = (line.match(/<\/pre>/g) || []).length;

    insidePre += preOpenInLine - preCloseInLine;

    result += line;

    // Add div spacer if not inside pre tag and not last line
    if (insidePre <= 0) {
      result += '<div class="cm-doc-spacer"></div>';
    } else {
      result += "\n";
    }
  }

  return result;
}

/**
 * Get completion for object properties
 */
function getPropertyCompletions(obj: unknown): Completion[] {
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
      // Don't add info property - we'll use our custom map instead
    } as Completion);
  }

  return completions;
}

/**
 * Parse the current expression to determine what we're completing
 */
function parseExpression(context: CompletionContext): {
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

  // Find the word we're currently typing
  const wordMatch = WORD_PATTERN.exec(before);
  const word = wordMatch ? wordMatch[1] : "";

  return { text, pos, before, after, word };
}

/**
 * Check if we're inside a {{ }} expression
 */
function isInsideExpression(context: CompletionContext): boolean {
  const { state, pos } = context;
  const text = state.doc.sliceString(0, pos);

  // Find the last {{ before pos
  const lastOpen = text.lastIndexOf("{{");
  if (lastOpen === -1) {
    return false;
  }

  // Find the next }} after lastOpen
  const nextClose = text.indexOf("}}", lastOpen);
  if (nextClose === -1) {
    return true; // Inside but not closed yet
  }

  return pos < nextClose;
}

/**
 * Parse $('key') format and extract context key and path
 */
function parseDollarFunctionFormat(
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

/**
 * Parse $json or $variable format and extract context key and path
 */
function parseDollarVariableFormat(
  word: string,
  context: EvaluationContext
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

/**
 * Navigate through object path and return the final object
 */
function navigateObjectPath(
  rootObj: unknown,
  pathAfterRoot: string
): unknown | null {
  if (!pathAfterRoot) {
    return rootObj;
  }

  let current: unknown = rootObj;
  const pathParts = pathAfterRoot.split(".");

  for (const key of pathParts) {
    if (
      current === null ||
      current === undefined ||
      typeof current !== "object"
    ) {
      return null;
    }
    current = (current as Record<string, unknown>)[key];
  }

  return current;
}

/**
 * Handle $json format - refers to the last node's value
 */
function handleJsonFormat(
  word: string,
  context: EvaluationContext
): { obj: unknown; remainingPath: string } | null {
  const lastKey = getLastContextKey(context);
  if (!lastKey) {
    return null;
  }
  if (!(lastKey in context)) {
    return null;
  }
  const rootObj = context[lastKey];
  const pathAfterRoot = word.startsWith("$json.")
    ? word.slice("$json.".length)
    : "";
  const obj = navigateObjectPath(rootObj, pathAfterRoot);
  if (obj === null) {
    return null;
  }
  return { obj, remainingPath: "" };
}

/**
 * Get the return value of a helper function (e.g., $now() -> Date object)
 */
function getHelperReturnValue(helperName: string): unknown | null {
  const helper = templateHelpersConfig.find((h) => h.name === helperName);
  if (!helper) {
    return null;
  }

  try {
    // Create a mock context for evaluation
    const mockContext: Record<string, unknown> = {};
    const result = helper.handler.call(mockContext);
    return result;
  } catch {
    return null;
  }
}

/**
 * Parse $funcName() format and get the helper's return value
 */
function parseDollarFunctionCall(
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

/**
 * Get the object we're currently accessing (e.g., $json.data -> $json or $('osman1').httpResponse -> $('osman1') or $now().toISOString -> $now())
 */
function getCurrentObject(
  word: string,
  context: EvaluationContext
): { obj: unknown; remainingPath: string } | null {
  if (!word) {
    return null;
  }
  if (!word.startsWith("$")) {
    return null;
  }

  // Try $funcName() format (e.g., $now().toISOString)
  const dollarFuncCallResult = parseDollarFunctionCall(word);
  if (dollarFuncCallResult) {
    const { helperName, pathAfterCall } = dollarFuncCallResult;
    const returnValue = getHelperReturnValue(helperName);
    if (returnValue === null) {
      return null;
    }
    const obj = navigateObjectPath(returnValue, pathAfterCall);
    if (obj === null) {
      return null;
    }
    return { obj, remainingPath: "" };
  }

  // Try $('key') format first
  const dollarFunctionResult = parseDollarFunctionFormat(word);
  if (dollarFunctionResult) {
    const { contextKey: funcContextKey, pathAfterRoot: funcPath } =
      dollarFunctionResult;
    if (!(funcContextKey in context)) {
      return null;
    }
    const rootObj = context[funcContextKey];
    const obj = navigateObjectPath(rootObj, funcPath);
    if (obj === null) {
      return null;
    }
    return { obj, remainingPath: "" };
  }

  // Check if it's $json - which refers to the last node's value
  if (word === "$json" || word.startsWith("$json.")) {
    return handleJsonFormat(word, context);
  }

  // Try $variable format
  const dollarVariableResult = parseDollarVariableFormat(word, context);
  if (!dollarVariableResult) {
    return null;
  }

  const { contextKey: varContextKey, pathAfterRoot: varPath } =
    dollarVariableResult;
  if (!(varContextKey in context)) {
    return null;
  }

  const rootObj = context[varContextKey];
  const obj = navigateObjectPath(rootObj, varPath);
  if (obj === null) {
    return null;
  }
  return { obj, remainingPath: "" };
}

/**
 * Get the previous node's variable name from context using execution order
 * Falls back to last key if execution order metadata is not available
 */
function getLastContextKey(context: EvaluationContext): string | null {
  // Try to use execution order metadata if available (from real execution context)
  const executionOrder = (context as Record<string, unknown>).__executionOrder;
  const currentVariableName = (context as Record<string, unknown>)
    .__currentNodeVariableName;

  if (Array.isArray(executionOrder) && executionOrder.length > 0) {
    // If we have current node variable name, find the previous one in execution order
    if (typeof currentVariableName === "string") {
      const currentIndex = executionOrder.indexOf(currentVariableName);
      if (currentIndex > 0) {
        // Return the variable name that comes before current in execution order
        return executionOrder[currentIndex - 1] ?? null;
      }
      // If current is first or not found, return the last item in execution order
      return executionOrder.at(-1) ?? null;
    }
    // If no current node, return the last item in execution order
    return executionOrder.at(-1) ?? null;
  }

  // Fallback to old behavior: get the last key (excluding metadata and $json)
  const keys = getPublicKeys(context).filter((key) => key !== "$json");
  if (keys.length === 0) {
    return null;
  }
  // Return the last key (last node)
  return keys.at(-1) ?? null;
}

/**
 * Get metadata section completions ($json)
 * $json refers to the last node's value in context
 */
function getMetadataCompletions(context: EvaluationContext): Completion[] {
  const completions: Completion[] = [];

  // $json refers to the last node's value in context
  const lastKey = getLastContextKey(context);
  if (!lastKey) {
    return completions;
  }

  const helper = templateHelpersConfig.find((h) => h.name === "$json");
  const doc =
    helper?.autocomplete?.doc || "Previous node's execution response object";

  // Store info in our custom map (don't add to completion to avoid default display)
  const infoHTML = formatDocToHTML(doc);
  completionInfoMap.set("$json", infoHTML);

  completions.push({
    label: "$json",
    type: "variable",
    section: "metadata",
    // Don't add info property - we'll use our custom map instead
  } as Completion);

  return completions;
}

/**
 * Get earlier nodes section completions ($('variableName'))
 */
function getEarlierNodesCompletions(context: EvaluationContext): Completion[] {
  const completions: Completion[] = [];

  // Get all keys from context, filter out $json and __ prefixed keys
  const allKeys = getPublicKeys(context).filter((key) => key !== "$json");

  // Process all other keys
  for (const key of allKeys) {
    // Use $('key') format for earlier nodes
    const displayKey = `$('${key}')`;
    const contextKey = key; // Use original key to access context

    const docText = `Accesses the execution response from node "${contextKey}".\n\nYou can access nested properties using dot notation.\n\n**Example:**\n\`\`\`\n{{ $('${contextKey}') }}\n{{ $('${contextKey}').httpResponse }}\n{{ $('${contextKey}').data.user.name }}\n\`\`\``;

    // Store info in our custom map (don't add to completion to avoid default display)
    const infoHTML = formatDocToHTML(docText);
    completionInfoMap.set(displayKey, infoHTML);

    completions.push({
      label: displayKey,
      type: "variable",
      section: "earlier-nodes",
      // Don't add info property - we'll use our custom map instead
    } as Completion);
  }

  return completions;
}

/**
 * Extract object path from before and word strings
 */
function extractObjectPath(word: string, before: string): string {
  const cleanBefore = before.replaceAll("{{", "").trim();

  if (cleanBefore.endsWith(".")) {
    return cleanBefore.slice(0, -1).trim();
  }
  if (word.includes(".")) {
    return word.split(".").slice(0, -1).join(".");
  }
  return cleanBefore.slice(0, -1).trim();
}

/**
 * Find the closing parenthesis for $('key') format
 */
function findClosingParen(path: string): number {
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

/**
 * Extract full path from object path, handling $('key') and $funcName() formats
 */
function extractFullPath(objectPath: string): string {
  const dollarIndex = objectPath.indexOf("$");
  if (dollarIndex < 0) {
    return objectPath;
  }

  let pathFromDollar = objectPath.slice(dollarIndex);

  // If it's $funcName() format, include the function call and property access
  const funcCallMatch = DOLLAR_FUNC_CALL_PATTERN.exec(pathFromDollar);
  if (funcCallMatch) {
    const afterCall = pathFromDollar.slice(funcCallMatch[0].length);
    const firstPart = afterCall.split(WHITESPACE_SPLIT_PATTERN)[0];
    return (funcCallMatch[0] + firstPart).trim();
  }

  // If it's $('key') format, we need to find where the function call ends
  if (pathFromDollar.startsWith("$(")) {
    const endIndex = findClosingParen(pathFromDollar);
    if (endIndex > 0) {
      // Include everything up to and including the closing paren, plus any property access
      const afterParen = pathFromDollar.slice(endIndex);
      const firstPart = afterParen.split(WHITESPACE_SPLIT_PATTERN)[0];
      pathFromDollar = pathFromDollar.slice(0, endIndex) + firstPart;
    }
  }

  return pathFromDollar.trim();
}

/**
 * Calculate the 'from' position for autocomplete
 */
function calculateFromPosition(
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

/**
 * Handle property access completions (fields section)
 */
function handlePropertyAccess(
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

/**
 * Handle top-level completions (metadata, earlier nodes, and functions)
 */
function handleTopLevelCompletions(
  ctx: CompletionContext,
  word: string,
  before: string,
  context: EvaluationContext
): CompletionResult | null {
  // Get function completions and add doc support
  const functionCompletions = getFunctionCompletions().map((func) => {
    const helper = templateHelpersConfig.find(
      (h) => h.autocomplete?.label === func.label
    );
    const doc = helper?.autocomplete?.doc || func.info;

    // Store info in our custom map (don't add to completion to avoid default display)
    const infoHTML = formatDocToHTML(doc);
    completionInfoMap.set(func.label, infoHTML);

    return {
      ...func,
      // Don't add info property - we'll use our custom map instead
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

  // Calculate the correct 'from' position
  // If word is empty or just '$', start from the position of '$' or current position
  let from: number;
  if (word.length > 0) {
    from = ctx.pos - word.length;
  } else if (before.endsWith("$")) {
    from = ctx.pos - 1; // Start from the '$' character
  } else {
    from = ctx.pos;
  }

  return {
    from,
    options: completions,
    validFor: VALID_FOR_PATTERN,
  };
}

/**
 * Map to store completion info separately (to avoid CodeMirror's default display)
 */
const completionInfoMap = new Map<string, string>();

/**
 * Custom extension to show completion info in side panel
 */
function completionInfoPanel() {
  return ViewPlugin.fromClass(
    class {
      private infoElement: HTMLElement | null = null;
      private readonly view: EditorView;
      private observer: MutationObserver | null = null;
      private currentSelectedLabel: string | null = null;
      private tooltipClickHandler: ((e: Event) => void) | null = null;

      constructor(view: EditorView) {
        this.view = view;
        this.setupObserver();
        this.updateInfo();
      }

      update(_update: ViewUpdate) {
        // Update on any state change
        this.updateInfo();
      }

      private setupObserver() {
        // Use MutationObserver to watch for completion selection changes
        this.observer = new MutationObserver(() => {
          this.updateInfo();
        });

        // Start observing both editor DOM and document.body for changes
        this.observer.observe(this.view.dom, {
          childList: true,
          subtree: true,
          attributes: true,
          attributeFilter: ["aria-selected"],
        });

        // Also observe document.body since tooltips might be there
        this.observer.observe(document.body, {
          childList: true,
          subtree: true,
          attributes: true,
          attributeFilter: ["aria-selected"],
        });
      }

      private updateInfo() {
        // Find autocomplete tooltip (it might be in document.body due to tooltips config)
        const tooltip =
          this.view.dom.querySelector(".cm-tooltip-autocomplete") ||
          document.body.querySelector(".cm-tooltip-autocomplete");

        if (!tooltip) {
          if (this.infoElement) {
            this.infoElement.remove();
            this.infoElement = null;
          }
          this.currentSelectedLabel = null;
          return;
        }

        // Tooltip container'ına click event'lerini durdur (dialog'un dışarı tıklama algılamasını engelle)
        // Sadece stopPropagation kullan, preventDefault kullanma (CodeMirror'un kendi click handling'i çalışsın)
        if (!this.tooltipClickHandler) {
          this.tooltipClickHandler = (e: Event) => {
            // Sadece dialog'a gitmesini engelle, CodeMirror'un kendi event handling'ine izin ver
            e.stopPropagation();
          };
          // Bubble phase'de ekle ki CodeMirror'un handler'ı önce çalışsın
          tooltip.addEventListener("pointerdown", this.tooltipClickHandler);
          tooltip.addEventListener("mousedown", this.tooltipClickHandler);
        }

        // Find selected completion item
        const selectedItem = tooltip.querySelector(
          "ul > li[aria-selected='true']"
        );

        if (!selectedItem) {
          if (this.infoElement) {
            this.infoElement.innerHTML = "";
            this.infoElement.style.display = "none";
          }
          this.currentSelectedLabel = null;
          return;
        }

        // Get completion label from the selected item
        const labelElement = selectedItem.querySelector(".cm-completionLabel");
        const label = labelElement?.textContent?.trim() || null;

        // Only update if selection changed
        if (label === this.currentSelectedLabel && this.infoElement) {
          return;
        }

        this.currentSelectedLabel = label;

        // Get completion from state
        const state = this.view.state;
        const completion = selectedCompletion(state);

        // Get info from our custom map instead of completion.info
        // This prevents CodeMirror from showing it in the default location
        const info = completion?.label
          ? completionInfoMap.get(completion.label) || null
          : null;

        // Create or get info panel
        // Önce mevcut info panel'i kontrol et (eğer varsa kaldır - duplicate'leri önlemek için)
        const existingInfo = tooltip.querySelector(".cm-completionInfo");
        if (existingInfo && existingInfo !== this.infoElement) {
          existingInfo.remove();
        }

        if (!this.infoElement) {
          this.infoElement = document.createElement("div");
          this.infoElement.className = "cm-completionInfo";
          // Click event'lerinin modal'a gitmesini engelle (sadece JSDoc panel için)
          this.infoElement.addEventListener("click", (e) => {
            e.stopPropagation();
            e.preventDefault();
          });
          this.infoElement.addEventListener("mousedown", (e) => {
            e.stopPropagation();
            e.preventDefault();
          });
          // Wheel event'lerinin modal'a gitmesini engelle ama scroll'un çalışmasına izin ver
          this.infoElement.addEventListener(
            "wheel",
            (e) => {
              e.stopPropagation();
              // preventDefault çağırma, scroll'un çalışmasına izin ver
            },
            { passive: true }
          );
        }

        // Info panel'i her zaman sona ekle (CSS gridColumn ve order ile sıralama sabit)
        // Eğer zaten tooltip içindeyse, sıralamayı korumak için önce kaldır sonra ekle
        if (!tooltip.contains(this.infoElement)) {
          // Tooltip içinde değil, ekle (her zaman sona ekle, CSS gridColumn ile sağ sütuna gidecek)
          tooltip.appendChild(this.infoElement);
        }

        // Update info content (info is always a string from our map)
        if (!info) {
          this.infoElement.innerHTML = "";
          this.infoElement.style.display = "none";
          return;
        }

        // Info is already HTML string from our completionInfoMap
        // Wrap content in a div with class for styling
        let contentDiv = this.infoElement.querySelector(
          ".cm-completion-info-content"
        ) as HTMLElement;
        if (contentDiv) {
          contentDiv.innerHTML = info;
        } else {
          this.infoElement.innerHTML = `<div class="cm-completion-info-content">${info}</div>`;
          contentDiv = this.infoElement.querySelector(
            ".cm-completion-info-content"
          ) as HTMLElement;
        }

        // Content div'e wheel event handler ekle (her güncellemede)
        if (contentDiv) {
          // Mevcut handler'ı kaldırmak için yeni bir handler ekle (passive: true ile)
          contentDiv.addEventListener(
            "wheel",
            (e) => {
              e.stopPropagation();
              // preventDefault çağırma, scroll'un çalışmasına izin ver
            },
            { passive: true }
          );
          // Seçili completion değiştiğinde scroll'u sıfırla
          contentDiv.scrollTop = 0;
        }
        this.infoElement.style.display = "block";
      }

      destroy() {
        if (this.observer) {
          this.observer.disconnect();
          this.observer = null;
        }
        if (this.infoElement) {
          this.infoElement.remove();
          this.infoElement = null;
        }
        // Tooltip click handler'ı temizle
        if (this.tooltipClickHandler) {
          const tooltip =
            this.view.dom.querySelector(".cm-tooltip-autocomplete") ||
            document.body.querySelector(".cm-tooltip-autocomplete");
          if (tooltip) {
            tooltip.removeEventListener(
              "pointerdown",
              this.tooltipClickHandler
            );
            tooltip.removeEventListener("mousedown", this.tooltipClickHandler);
          }
          this.tooltipClickHandler = null;
        }
      }
    }
  );
}

/**
 * Create autocomplete extension with context-aware suggestions
 */
export function createAutocomplete(context: EvaluationContext) {
  return [
    autocompletion({
      activateOnTyping: true,
      // Force the dropdown to render above the cursor so it never hides behind the preview panel
      aboveCursor: true,
      override: [
        (ctx: CompletionContext): CompletionResult | null => {
          // Only provide autocomplete inside {{ }} expressions
          if (!isInsideExpression(ctx)) {
            return null;
          }

          const { word, before } = parseExpression(ctx);

          // Check if we're typing after a dot (property access)
          const isPropertyAccess = before.endsWith(".") || word.includes(".");

          if (isPropertyAccess) {
            // Fields section: Show properties of current object
            return handlePropertyAccess(ctx, word, before, context);
          }
          // Top-level completions: metadata and earlier nodes
          return handleTopLevelCompletions(ctx, word, before, context);
        },
      ],
    }),
    // Custom extension to show completion info in side panel
    completionInfoPanel(),
  ];
}
