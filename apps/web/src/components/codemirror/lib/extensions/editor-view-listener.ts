import { EditorView } from "@codemirror/view";
import type { Extension } from "@uiw/react-codemirror";

type EditorViewListenerOptions = {
  onViewUpdate: (view: EditorView) => void;
  onFocusChange?: (isFocused: boolean) => void;
};

/**
 * Extension to track EditorView instance and focus state
 */
export function createEditorViewListenerExtension({
  onViewUpdate,
  onFocusChange,
}: EditorViewListenerOptions): Extension[] {
  return [
    EditorView.updateListener.of((update) => {
      if (update.view) {
        onViewUpdate(update.view);
      }
      // Track focus changes
      if (update.focusChanged && onFocusChange) {
        onFocusChange(update.view.hasFocus);
      }
    }),
  ];
}

