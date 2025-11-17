import { nodeTypeSchema } from "@osman-boru/validation";
import type { Node } from "@xyflow/react";

/**
 * Node'ları normalize eder ve INITIAL node kurallarını uygular:
 * - INITIAL node varsa ve başka node'lar varsa, INITIAL node'u kaldırır (INITIAL node ile başka node birlikte olamaz)
 * - Sadece INITIAL node varsa, onu tutar
 * - Birden fazla INITIAL node varsa sadece birini tutar
 *
 * NOT: INITIAL node oluşturma işlemi editor.tsx içinde yapılmalı çünkü flow koordinatlarına ihtiyaç var
 */
export function normalizeNodes(nodes: Node[]): Node[] {
  const initialNodes = nodes.filter(
    (node) => node.type === nodeTypeSchema.enum.INITIAL
  );
  const nonInitialNodes = nodes.filter(
    (node) => node.type !== nodeTypeSchema.enum.INITIAL
  );

  // Birden fazla INITIAL node varsa, sadece birini tut
  const singleInitialNode = initialNodes.length > 0 ? [initialNodes[0]] : [];

  // INITIAL node varsa ve başka node'lar varsa, INITIAL node'u kaldır
  // (INITIAL node ile başka node birlikte olamaz)
  if (singleInitialNode.length > 0 && nonInitialNodes.length > 0) {
    return nonInitialNodes;
  }

  // Sadece INITIAL node varsa, onu tut
  if (singleInitialNode.length > 0 && nonInitialNodes.length === 0) {
    return singleInitialNode;
  }

  return nodes;
}

/**
 * INITIAL node oluşturulması gerekip gerekmediğini kontrol eder
 */
export function shouldCreateInitialNode(nodes: Node[]): boolean {
  const initialNodes = nodes.filter(
    (node) => node.type === nodeTypeSchema.enum.INITIAL
  );
  const nonInitialNodes = nodes.filter(
    (node) => node.type !== nodeTypeSchema.enum.INITIAL
  );

  // Tüm non-INITIAL node'lar silindiğinde ve hiç node kalmadığında INITIAL node oluştur
  return nonInitialNodes.length === 0 && initialNodes.length === 0;
}

/**
 * Bir node'un silinip silinemeyeceğini kontrol eder
 */
export function canDeleteNode(node: Node | undefined): boolean {
  if (!node) {
    return false;
  }
  // INITIAL node'lar silinemez
  return node.type !== nodeTypeSchema.enum.INITIAL;
}

/**
 * Bir node type'ının eklenip eklenemeyeceğini kontrol eder
 */
export function canAddNodeType(nodeType: string): boolean {
  // INITIAL node manuel eklenemez - sadece pipeline oluşturulduğunda otomatik oluşturulur
  return nodeType !== nodeTypeSchema.enum.INITIAL;
}
