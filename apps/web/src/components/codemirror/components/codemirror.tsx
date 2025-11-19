import type { EditorView } from "@codemirror/view";
import CodeMirror from "@uiw/react-codemirror";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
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
  const codeMirrorRef = useRef<{ editor: HTMLDivElement | null }>({
    editor: null,
  });
  const editorViewRef = useRef<EditorView | null>(null);
  const onChangeRef = useRef(onChange);

  useEffect(() => {
    onChangeRef.current = onChange;
  }, [onChange]);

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

      {/* Hata Alanı */}
      {globalError && (
        <div className="mt-1.5 line-clamp-1 w-full font-mono text-destructive text-xs">
          {globalError}
        </div>
      )}

      {/* Önizleme Alanı */}
      {!globalError && previewValue && (
        <div className="mt-1.5 line-clamp-1 w-full font-mono text-muted-foreground text-xs">
          {previewValue}
        </div>
      )}
    </div>
  );
}
