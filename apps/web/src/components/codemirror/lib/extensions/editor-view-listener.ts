import { EditorView } from "@codemirror/view";
import type { Extension } from "@uiw/react-codemirror";

type EditorViewListenerOptions = {
  onViewUpdate: (view: EditorView) => void;
};

/**
 * Extension to track EditorView instance
 */
export function createEditorViewListenerExtension({
  onViewUpdate,
}: EditorViewListenerOptions): Extension {
  return EditorView.updateListener.of((update) => {
    if (update.view) {
      onViewUpdate(update.view);
    }
  });
}

