// src/utils/eval.ts

import { compileTemplate } from "@osman-boru/template";
import type { EvaluationContext, EvaluationResult } from "../types";

/**
 * JavaScript expression olarak değerlendir
 * {{...}} içindeki expression'ları JavaScript olarak derler ve çalıştırır
 * Mevcut özel tanımlamalar ($('nodeName'), $json, $now vb.) JavaScript context'ine inject edilir
 */
export const safeEval = (
  code: string,
  context: EvaluationContext
): EvaluationResult => {
  try {
    // JavaScript olarak compile et
    // {{...}} formatı içindeki kod JavaScript expression olarak değerlendirilir
    const result = compileTemplate(code, context);
    return { value: result, error: null };
  } catch (e) {
    return { value: null, error: (e as Error).message };
  }
};
