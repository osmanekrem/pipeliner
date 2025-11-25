import type {
  CompletionContext,
  CompletionResult,
} from "@codemirror/autocomplete";
import { autocompletion } from "@codemirror/autocomplete";
import type { EvaluationContext } from "../../../types";
import { handlePropertyAccess, handleTopLevelCompletions } from "./handlers";
import { completionInfoPanel } from "./panel";
import { isInsideExpression, parseExpression } from "./parsing";

export function createAutocomplete(context: EvaluationContext) {
  return [
    autocompletion({
      activateOnTyping: true,
      aboveCursor: true,
      override: [
        (ctx: CompletionContext): CompletionResult | null => {
          if (!isInsideExpression(ctx)) {
            return null;
          }

          const { word, before } = parseExpression(ctx);

          const isPropertyAccess = before.endsWith(".") || word.includes(".");

          if (isPropertyAccess) {
            return handlePropertyAccess(ctx, word, before, context);
          }
          return handleTopLevelCompletions(ctx, word, before, context);
        },
      ],
    }),
    completionInfoPanel(),
  ];
}
