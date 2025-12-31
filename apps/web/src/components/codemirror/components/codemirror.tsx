import type { EditorView } from "@codemirror/view";
import CodeMirror from "@uiw/react-codemirror";
import { useEffect, useMemo, useRef } from "react";
import { cn } from "@/lib/utils";
import { useExpressionEvaluation } from "../hooks/use-expression-evaluation";
import { usePanelPosition } from "../hooks/use-panel-position";
import { usePanelVisibility } from "../hooks/use-panel-visibility";
import { createExtensions } from "../lib/extensions";
import { createRefObject } from "../lib/ref-object";
import type { AdvancedCodeMirrorProps } from "../types";
import { PreviewFooter } from "./preview-footer";
import { PreviewPanel } from "./preview-panel";

export type AdvancedCodeMirrorRef = {
  focus: (cursorPosition?: number) => void;
  insertText: (text: string) => void;
};

export function AdvancedCodeMirror({
  value,
  onChange,
  context = {},
  ref,
  hideComputedValue = false,
}: AdvancedCodeMirrorProps & {
  ref?: React.Ref<AdvancedCodeMirrorRef>;
} & {
  hideComputedValue?: boolean;
}) {
  const codeMirrorRef = useRef<{ editor: HTMLDivElement | null }>({
    editor: null,
  });
  const editorViewRef = useRef<EditorView | null>(null);
  const onChangeRef = useRef(onChange);
  const panelRef = useRef<HTMLDivElement | null>(null);

  // Update onChange ref when it changes
  useEffect(() => {
    onChangeRef.current = onChange;
  }, [onChange]);

  // Evaluate expressions in the value
  const { globalError, previewValue, expressionStatusMap } =
    useExpressionEvaluation(value, context);

  // Manage panel visibility and focus state
  const { isFocused, isPanelOpen, handleFocusChange } = usePanelVisibility({
    editorRef: codeMirrorRef,
    panelRef,
  });

  // Calculate panel position
  const panelPosition = usePanelPosition({
    isVisible: isFocused || isPanelOpen,
    editorRef: codeMirrorRef,
  });

  // Create ref object for external access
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

  // Forward ref to parent
  useEffect(() => {
    if (ref) {
      if (typeof ref === "function") {
        ref(refObject);
      } else {
        ref.current = refObject;
      }
    }
  }, [ref, refObject]);

  // Create CodeMirror extensions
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
        onFocusChange: handleFocusChange,
      }),
    [expressionStatusMap, context, handleFocusChange]
  );

  return (
    <div className="flex w-full flex-col">
      <div
        className={cn("w-full [&_.cm-editor]:dark:bg-input/30")}
        data-error={globalError ? "true" : "false"}
        data-panel-open={isPanelOpen ? "true" : "false"}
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
      <PreviewPanel
        globalError={globalError}
        isOpen={isPanelOpen}
        panelRef={panelRef}
        position={panelPosition}
        previewValue={previewValue}
      />
      {!hideComputedValue && (
        <PreviewFooter globalError={globalError} previewValue={previewValue} />
      )}
    </div>
  );
}
