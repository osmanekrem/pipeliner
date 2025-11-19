import type { EditorView } from "@codemirror/view";
import CodeMirror from "@uiw/react-codemirror";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { createExtensions } from "../lib/extensions";
import { createRefObject } from "../lib/ref-object";
import type { AdvancedCodeMirrorProps, ExpressionStatusMap } from "../types";
import { safeEval } from "../utils/eval";

export type AdvancedCodeMirrorRef = {
  focus: (cursorPosition?: number) => void;
  insertText: (text: string) => void;
};

export function AdvancedCodeMirror({
  value,
  onChange,
  context = {},
  ref,
}: AdvancedCodeMirrorProps & {
  ref?: React.Ref<AdvancedCodeMirrorRef>;
}) {
  const [globalError, setGlobalError] = useState<string | null>(null);
  const [previewValue, setPreviewValue] = useState<string>("");
  const [expressionStatusMap, setExpressionStatusMap] =
    useState<ExpressionStatusMap>(new Map());
  const [isFocused, setIsFocused] = useState(false);
  const [panelPosition, setPanelPosition] = useState<{
    top: number;
    left: number;
    width: number;
  } | null>(null);
  const codeMirrorRef = useRef<{ editor: HTMLDivElement | null }>({
    editor: null,
  });
  const editorViewRef = useRef<EditorView | null>(null);
  const onChangeRef = useRef(onChange);
  const focusTimeoutRef = useRef<ReturnType<typeof setTimeout> | undefined>(
    undefined
  );

  useEffect(() => {
    onChangeRef.current = onChange;
  }, [onChange]);

  // Cleanup focus timeout on unmount
  useEffect(
    () => () => {
      if (focusTimeoutRef.current !== undefined) {
        clearTimeout(focusTimeoutRef.current);
      }
    },
    []
  );

  const handleEvaluate = useCallback(
    (text: string) => {
      const map: ExpressionStatusMap = new Map();
      let currentGlobalError: string | null = null;
      const expressionRegex = /\{\{([\s\S]*?)\}\}/g;

      const matches: Array<{
        fullMatch: string;
        code: string;
        index: number;
        length: number;
      }> = [];

      let match: RegExpExecArray | null;
      // biome-ignore lint/suspicious/noAssignInExpressions: regex exec pattern requires assignment in condition
      while ((match = expressionRegex.exec(text)) !== null) {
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

      const replacements: Array<{
        index: number;
        length: number;
        value: string;
      }> = [];

      for (const { fullMatch, code, index } of matches) {
        const template = `{{${code}}}`;
        const { value: evaluatedValue, error } = safeEval(template, context);

        if (error) {
          map.set(index, "error");

          if (!currentGlobalError) {
            currentGlobalError = `Evaluation Error: ${error}`;
          }
        } else {
          map.set(index, "success");
          if (!currentGlobalError) {
            replacements.push({
              index,
              length: fullMatch.length,
              value: String(evaluatedValue),
            });
          }
        }
      }

      let finalPreview = text;
      if (!currentGlobalError && replacements.length > 0) {
        replacements.sort((a, b) => b.index - a.index);

        for (const { index, length, value: replacementValue } of replacements) {
          finalPreview =
            finalPreview.slice(0, index) +
            replacementValue +
            finalPreview.slice(index + length);
        }
      }

      setGlobalError(currentGlobalError);
      setPreviewValue(currentGlobalError ? "" : finalPreview);
      setExpressionStatusMap(map);
    },
    [context]
  );

  useEffect(() => {
    handleEvaluate(value);
  }, [value, handleEvaluate]);

  // Calculate panel position when focused
  useEffect(() => {
    const shouldShowPanel = isFocused && (globalError || previewValue);
    if (!shouldShowPanel) {
      setPanelPosition(null);
      return;
    }

    const updatePosition = () => {
      const editorElement = codeMirrorRef.current.editor;
      if (!editorElement) {
        return;
      }

      const rect = editorElement.getBoundingClientRect();
      const newPosition = {
        top: rect.bottom + window.scrollY + 8, // 8px gap (mt-2)
        left: rect.left + window.scrollX,
        width: rect.width,
      };

      // Only update if position actually changed to prevent unnecessary rerenders
      setPanelPosition((prev) => {
        if (
          prev &&
          prev.top === newPosition.top &&
          prev.left === newPosition.left &&
          prev.width === newPosition.width
        ) {
          return prev;
        }
        return newPosition;
      });
    };

    // Use requestAnimationFrame to batch position updates
    const rafId = requestAnimationFrame(updatePosition);

    // Update position on scroll and resize with throttling
    let scrollTimeout: number | undefined;
    const handleScroll = () => {
      if (scrollTimeout) {
        cancelAnimationFrame(scrollTimeout);
      }
      scrollTimeout = requestAnimationFrame(updatePosition);
    };

    let resizeTimeout: number | undefined;
    const handleResize = () => {
      if (resizeTimeout) {
        cancelAnimationFrame(resizeTimeout);
      }
      resizeTimeout = requestAnimationFrame(updatePosition);
    };

    window.addEventListener("scroll", handleScroll, true);
    window.addEventListener("resize", handleResize);

    return () => {
      cancelAnimationFrame(rafId);
      if (scrollTimeout) {
        cancelAnimationFrame(scrollTimeout);
      }
      if (resizeTimeout) {
        cancelAnimationFrame(resizeTimeout);
      }
      window.removeEventListener("scroll", handleScroll, true);
      window.removeEventListener("resize", handleResize);
    };
  }, [isFocused, globalError, previewValue]);

  const refObject = useMemo<AdvancedCodeMirrorRef>(
    () =>
      createRefObject({
        editorViewRef,
        codeMirrorRef,
        onChange: (newValue) => {
          onChangeRef.current?.(newValue);
        },
      }),
    []
  );

  useEffect(() => {
    if (ref) {
      if (typeof ref === "function") {
        ref(refObject);
      } else {
        ref.current = refObject;
      }
    }
  }, [ref, refObject]);

  const extensions = useMemo(
    () =>
      createExtensions({
        expressionStatusMap,
        context,
        onChange: (newValue) => {
          onChangeRef.current?.(newValue);
        },
        onViewUpdate: (view) => {
          editorViewRef.current = view;
        },
        onFocusChange: (focused) => {
          // Debounce focus changes to prevent glitches during insert
          if (focusTimeoutRef.current) {
            clearTimeout(focusTimeoutRef.current);
          }
          focusTimeoutRef.current = globalThis.setTimeout(() => {
            setIsFocused(focused);
          }, 50);
        },
      }),
    [expressionStatusMap, context]
  );

  return (
    <div className="flex w-full flex-col">
      <div
        className="w-full [&_.cm-editor]:dark:bg-input/30"
        data-error={globalError ? "true" : "false"}
        ref={(el) => {
          codeMirrorRef.current.editor = el;
        }}
      >
        <CodeMirror
          basicSetup={false}
          extensions={extensions}
          onChange={onChange}
          value={value}
        />
      </div>

      {globalError && (
        <div className="mt-1.5 line-clamp-1 w-full font-mono text-destructive text-xs">
          {globalError}
        </div>
      )}
      {!globalError && previewValue && (
        <div className="mt-1.5 line-clamp-1 w-full font-mono text-muted-foreground text-xs">
          {previewValue}
        </div>
      )}

      {/* Expanded panel when focused - rendered as portal to body */}
      {isFocused &&
        (globalError || previewValue) &&
        panelPosition &&
        createPortal(
          <>
            {/* Backdrop to prevent clicks behind panel */}
            <div
              aria-hidden="true"
              className="fixed inset-0 z-40"
              style={{ pointerEvents: "auto" }}
            />
            <div
              aria-label="Code preview and error panel"
              className="fixed z-50 flex flex-col space-y-3 overflow-y-auto rounded-md border border-border bg-muted p-3 shadow-lg"
              role="dialog"
              style={{
                top: `${panelPosition.top}px`,
                left: `${panelPosition.left}px`,
                width: `${panelPosition.width}px`,
                maxHeight: `calc(100vh - ${panelPosition.top}px - 16px)`,
                pointerEvents: "auto",
              }}
            >
              {/* Error Display */}
              {globalError && (
                <div className="flex min-h-0 flex-1 flex-col space-y-1">
                  <div className="font-semibold text-destructive text-xs">
                    Error:
                  </div>
                  <div className="min-h-0 flex-1 overflow-y-auto font-mono text-destructive text-xs">
                    {globalError}
                  </div>
                </div>
              )}

              {/* Preview Display */}
              {!globalError && previewValue && (
                <div className="flex min-h-0 flex-1 flex-col space-y-1">
                  <div className="font-semibold text-muted-foreground text-xs">
                    Preview:
                  </div>
                  <div className="min-h-0 flex-1 overflow-y-auto font-mono text-muted-foreground text-xs">
                    {previewValue}
                  </div>
                </div>
              )}

              {/* Info Text */}
              <div className="border-border border-t pt-2">
                <p className="text-muted-foreground text-xs">
                  You can run JavaScript code inside{" "}
                  <code className="rounded bg-muted px-1 font-mono text-xs">
                    {"{{}}"}
                  </code>{" "}
                  expressions. Use variables from previous nodes with{" "}
                  <code className="rounded bg-muted px-1 font-mono text-xs">
                    $('variableName')
                  </code>
                  {"."}
                </p>
              </div>
            </div>
          </>,
          document.body
        )}
    </div>
  );
}
