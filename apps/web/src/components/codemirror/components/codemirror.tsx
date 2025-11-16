import { defaultKeymap } from "@codemirror/commands";
import { javascriptLanguage } from "@codemirror/lang-javascript";
import { EditorSelection, EditorState } from "@codemirror/state";
import { EditorView, keymap, tooltips } from "@codemirror/view";
import CodeMirror, { type Extension } from "@uiw/react-codemirror";
import {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  createAutocomplete,
  expressionHighlighter,
  shadcnTheme,
} from "../lib/extensions";
import type { AdvancedCodeMirrorProps, ExpressionStatusMap } from "../types";
import { safeEval } from "../utils/eval";

export type AdvancedCodeMirrorRef = {
  focus: (cursorPosition?: number) => void;
};

/**
 * Ana Computed Input Bileşeni
 */
// biome-ignore lint/suspicious/noExplicitAny: forwardRef is still needed for TypeScript compatibility with React 19
export const AdvancedCodeMirror = forwardRef<
  AdvancedCodeMirrorRef,
  AdvancedCodeMirrorProps
>(({ value, onChange, context = {} }, ref) => {
  const [globalError, setGlobalError] = useState<string | null>(null);
  const [previewValue, setPreviewValue] = useState<string>("");
  const [expressionStatusMap, setExpressionStatusMap] =
    useState<ExpressionStatusMap>(new Map());
  const codeMirrorRef = useRef<{ editor: HTMLDivElement | null }>({
    editor: null,
  });
  const editorViewRef = useRef<EditorView | null>(null);

  const handleEvaluate = useCallback(
    (text: string) => {
      const map: ExpressionStatusMap = new Map();
      let currentGlobalError: string | null = null;
      const expressionRegex = /\{\{([\s\S]*?)\}\}/g;

      // Collect all matches first (we need to process from end to start to preserve indices)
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

      // Evaluate all expressions and build replacement map
      const replacements: Array<{
        index: number;
        length: number;
        value: string;
      }> = [];

      for (const { fullMatch, code, index } of matches) {
        // Her expression'ı Handlebars template olarak değerlendir
        // {{code}} formatında wrap ediyoruz çünkü safeEval Handlebars template bekliyor
        const template = `{{${code}}}`;
        const { value: evaluatedValue, error } = safeEval(template, context);

        if (error) {
          map.set(index, "error");
          // İlk hatayı global hata olarak ayarla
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

      // Build final preview by replacing expressions from end to start
      let finalPreview = text;
      if (!currentGlobalError && replacements.length > 0) {
        // Sort by index descending to replace from end to start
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

  // Değer değiştiğinde hemen değerlendir
  useEffect(() => {
    handleEvaluate(value);
  }, [value, handleEvaluate]);

  // Ref ile focus metodunu expose et
  useImperativeHandle(ref, () => ({
    focus: (cursorPosition?: number) => {
      // Önce EditorView üzerinden focus vermeyi dene
      if (editorViewRef.current) {
        // Eğer cursor pozisyonu belirtilmişse, önce pozisyonu ayarla
        if (cursorPosition !== undefined && cursorPosition !== null) {
          const state = editorViewRef.current.state;
          const docLength = state.doc.length;
          // Pozisyonu doküman uzunluğu içinde sınırla
          const safePosition = Math.min(Math.max(0, cursorPosition), docLength);
          const selection = EditorSelection.cursor(safePosition);
          editorViewRef.current.dispatch({
            selection,
            scrollIntoView: true,
          });
        }
        editorViewRef.current.focus();
        return;
      }
      // Fallback: DOM elementine focus ver
      const editorElement = codeMirrorRef.current.editor?.querySelector(
        ".cm-editor"
      ) as HTMLElement;
      if (editorElement) {
        editorElement.focus();
        // CodeMirror'un içindeki content elementine de focus ver
        const contentElement = editorElement.querySelector(
          ".cm-content"
        ) as HTMLElement;
        if (contentElement) {
          contentElement.focus();
        }
      }
    },
  }));

  const extensions: Extension[] = useMemo(() => {
    // Shadcn tema renklerini CodeMirror'a uygula

    // Yalnızca gerekli eklentileri yüklüyoruz.
    const minimalExtensions: Extension[] = [
      EditorState.allowMultipleSelections.of(true), // Çoklu seçimlere izin ver
      keymap.of([...defaultKeymap]), // Temel klavye komutları
      // 2. Özel Eklentiler
      javascriptLanguage,
      expressionHighlighter(expressionStatusMap),
      ...createAutocomplete(context), // Autocomplete with context-aware suggestions
      tooltips({
        parent: document.body,
      }),

      // 3. Shadcn Tema
      shadcnTheme,
      // EditorView'ı ref'e kaydet
      EditorView.updateListener.of((update) => {
        if (update.view) {
          editorViewRef.current = update.view;
        }
      }),
    ];

    return minimalExtensions;
  }, [expressionStatusMap, context]);

  return (
    <div className="flex w-full flex-col">
      <div
        className="[&_.cm-editor]:dark:bg-input/30"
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
        <div className="wrap-break-word mt-1.5 font-mono text-destructive text-xs">
          {globalError}
        </div>
      )}

      {/* Önizleme Alanı */}
      {!globalError && previewValue && (
        <div className="wrap-break-word mt-1.5 font-mono text-muted-foreground text-xs">
          {previewValue}
        </div>
      )}
    </div>
  );
});
