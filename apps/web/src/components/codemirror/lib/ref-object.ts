import { EditorSelection } from "@codemirror/state";
import type { EditorView } from "@codemirror/view";
import type { AdvancedCodeMirrorRef } from "../components/codemirror";

type CreateRefObjectOptions = {
  editorViewRef: React.RefObject<EditorView | null>;
  codeMirrorRef: React.RefObject<{ editor: HTMLDivElement | null }>;
  onChange: (value: string) => void;
};

/**
 * Create ref object with focus and insertText methods
 */
export function createRefObject({
  editorViewRef,
  codeMirrorRef,
  onChange,
}: CreateRefObjectOptions): AdvancedCodeMirrorRef {
  return {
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
    insertText: (text: string) => {
      if (!editorViewRef.current) {
        return;
      }
      const view = editorViewRef.current;
      const state = view.state;
      const selection = state.selection.main;
      const from = selection.from;
      const to = selection.to;
      const docText = state.doc.toString();

      // Check if cursor is inside {{ }} expression
      const textBeforePos = docText.slice(0, from);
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
          isInsideExpression =
            from > lastOpen + 2 && from < lastOpen + nextClose;
        }
      }

      // If not inside {{ }} and text starts with $(), wrap it with {{ }}
      const textToInsert =
        isInsideExpression || !text.startsWith("$(") ? text : `{{${text}}}`;

      // Calculate new value
      const newValue =
        docText.slice(0, from) + textToInsert + docText.slice(to);

      // Insert text at cursor position
      view.dispatch({
        changes: {
          from,
          to,
          insert: textToInsert,
        },
        selection: EditorSelection.cursor(from + textToInsert.length),
        scrollIntoView: true,
      });

      // Update the value through onChange
      onChange(newValue);
    },
  };
}
