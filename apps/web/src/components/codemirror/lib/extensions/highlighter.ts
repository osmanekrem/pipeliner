import type { EditorView } from "@codemirror/view";
import { Decoration, ViewPlugin } from "@codemirror/view";
import type { ExpressionStatusMap } from "../../types";
import { expressionRegex } from "../constants/regexs";

export const expressionHighlighter = (
  expressionStatusMap: ExpressionStatusMap
) => {
  return ViewPlugin.define(
    (view: EditorView) => {
      // Constructor'da sadece view'i yakala
      return { view }; // view özelliğine sahip bir nesne döndür.
    },
    {
      // İkinci argüman, bu sefer v.view'e erişebilir.
      decorations: (v: { view: EditorView }) =>
        computeDecorations(v.view, expressionStatusMap),
    }
  );
};

const computeDecorations = (
  view: EditorView,
  expressionStatusMap: ExpressionStatusMap
) => {
  const decorations: Array<{ from: number; to: number; value: Decoration }> =
    [];
  let match;
  const doc = view.state.doc.toString();
  expressionRegex.lastIndex = 0;

  while ((match = expressionRegex.exec(doc)) !== null) {
    const from = match.index;
    const to = match.index + match[0].length;

    const status = expressionStatusMap.get(from);

    const className = "rounded-sm px-0.5 border";
    let styleValue = "border-color: var(--border); font-family: monospace;";

    if (status === "error") {
      styleValue =
        "background-color: oklch(0.577 0.245 27.325 / 0.1); border-color: var(--destructive); color: var(--destructive); font-family: monospace;";
    } else if (status === "success") {
      styleValue =
        "background-color: oklch(0.55 0.18 165 / 0.1); border-color: oklch(0.55 0.18 165); color: oklch(0.55 0.18 165); font-family: monospace;";
    }

    const mark = Decoration.mark({
      attributes: {
        style: styleValue,
        class: className,
      },
    });

    decorations.push({
      from,
      to,
      value: mark,
    });
  }
  return Decoration.set(decorations);
};
