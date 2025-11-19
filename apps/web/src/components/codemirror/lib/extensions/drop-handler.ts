import { EditorSelection } from "@codemirror/state";
import { EditorView } from "@codemirror/view";
import type { Extension } from "@uiw/react-codemirror";

type DropHandlerOptions = {
  onChange: (value: string) => void;
};

export function createDropHandlerExtension({
  onChange,
}: DropHandlerOptions): Extension {
  return EditorView.domEventHandlers({
    drop: (event, view) => {
      const dataTransfer = event.dataTransfer;
      if (!dataTransfer) {
        return false;
      }
      const keyText = dataTransfer.getData("text/plain");
      if (!keyText?.startsWith("$(")) {
        return false;
      }
      event.preventDefault();
      event.stopPropagation();
      const pos = view.posAtCoords({ x: event.clientX, y: event.clientY });
      if (pos === null) {
        return false;
      }
      const state = view.state;
      const docText = state.doc.toString();

      // Check if cursor is inside {{ }} expression
      const textBeforePos = docText.slice(0, pos);
      const lastOpen = textBeforePos.lastIndexOf("{{");
      let isInsideExpression = false;

      if (lastOpen !== -1) {
        // Find the next }} after lastOpen
        const textAfterOpen = docText.slice(lastOpen);
        const nextClose = textAfterOpen.indexOf("}}");
        if (nextClose === -1) {
          // Inside but not closed yet
          isInsideExpression = true;
        } else {
          // Check if pos is between {{ and }}
          isInsideExpression = pos > lastOpen + 2 && pos < lastOpen + nextClose;
        }
      }

      // If not inside {{ }}, wrap the key with {{ }}
      const textToInsert = isInsideExpression ? keyText : `{{${keyText}}}`;
      const from = pos;
      const to = pos;

      // Insert text at drop position
      view.dispatch({
        changes: {
          from,
          to,
          insert: textToInsert,
        },
        selection: EditorSelection.cursor(from + textToInsert.length),
        scrollIntoView: true,
        userEvent: "input.drop",
      });

      // Manually trigger onChange
      requestAnimationFrame(() => {
        const currentValue = view.state.doc.toString();
        if (currentValue !== docText) {
          setTimeout(() => {
            onChange(currentValue);
          }, 0);
        }
      });

      return true;
    },
    dragover: (event) => {
      const dataTransfer = event.dataTransfer;
      if (dataTransfer?.types.includes("text/plain")) {
        event.preventDefault();
        dataTransfer.dropEffect = "copy";
        return true;
      }
      return false;
    },
  });
}
