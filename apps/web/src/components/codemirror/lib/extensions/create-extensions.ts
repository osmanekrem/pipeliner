import { defaultKeymap } from "@codemirror/commands";
import { javascriptLanguage } from "@codemirror/lang-javascript";
import { EditorState } from "@codemirror/state";
import { EditorView, keymap, tooltips } from "@codemirror/view";
import type { Extension } from "@uiw/react-codemirror";
import type { EvaluationContext, ExpressionStatusMap } from "../../types";
import { createAutocomplete } from "./autocomplete/index";
import { createDropHandlerExtension } from "./drop-handler";
import { createEditorViewListenerExtension } from "./editor-view-listener";
import { expressionHighlighter } from "./highlighter";
import { shadcnTheme } from "./shadcn-theme";

type CreateExtensionsOptions = {
  expressionStatusMap: ExpressionStatusMap;
  context: EvaluationContext;
  onChange: (value: string) => void;
  onViewUpdate: (view: import("@codemirror/view").EditorView) => void;
  onFocusChange?: (isFocused: boolean) => void;
};

/**
 * Create all CodeMirror extensions
 */
export function createExtensions({
  expressionStatusMap,
  context,
  onChange,
  onViewUpdate,
  onFocusChange,
}: CreateExtensionsOptions): Extension[] {
  return [
    // Allow multiple selections
    EditorState.allowMultipleSelections.of(true),

    // Enable line wrapping
    EditorView.lineWrapping,

    // Basic keyboard commands
    keymap.of([...defaultKeymap]),

    // Language support
    javascriptLanguage,

    // Custom extensions
    expressionHighlighter(expressionStatusMap),
    ...createAutocomplete(context),

    // Tooltips
    tooltips({
      parent: document.body,
    }),

    // Theme
    shadcnTheme,

    // EditorView listener
    ...createEditorViewListenerExtension({ onViewUpdate, onFocusChange }),

    // Drop handler
    createDropHandlerExtension({ onChange }),
  ];
}
