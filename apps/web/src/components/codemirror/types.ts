// src/types/index.ts

export type ExpressionStatus = "success" | "error";

/**
 * Harita: İfadenin başlangıç pozisyonu (number) -> Durum (success/error)
 */
export type ExpressionStatusMap = Map<number, ExpressionStatus>;

/**
 * JS ifadelerinin değerlendirileceği bağlam (Context)
 */
export type EvaluationContext = {
  /** Önceki düğümün yanıt nesnesi */
  $json?: Record<string, unknown>;
  /** Diğer düğüm yanıtları ($<nodeName>) */
  [key: string]: any; // Diğer değişkenler ($nodeName, vb.)
};

export type AdvancedCodeMirrorProps = {
  value: string;
  onChange: (value: string) => void;
  context?: EvaluationContext;
};

export type EvaluationResult = {
  value: unknown | null;
  error: string | null;
};
