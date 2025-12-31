import { type NodeType, nodeTypeSchema } from "@osman-boru/validation";
import { createId } from "@paralleldrive/cuid2";
import { type Edge, useReactFlow, type XYPosition } from "@xyflow/react";
import {
  CodeIcon,
  GitBranchIcon,
  GlobeIcon,
  MousePointerIcon,
  WebhookIcon,
} from "lucide-react";
import { useCallback } from "react";
import { Separator } from "@/components/ui/separator";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import {
  canAddNodeType,
  normalizeNodes,
} from "@/features/pipelines/lib/utils/node-management";
import { generateDefaultVariableName } from "@/features/pipelines/lib/utils/node-variable-name";

export type NodeInsertContext = {
  position: XYPosition;
  sourceNodeId?: string;
  sourceHandleId?: string;
  targetNodeId?: string;
  targetHandleId?: string;
  edgeId?: string;
};

/**
 * Edge'in ortasına yeni node eklerken edge bağlantılarını günceller
 */
function handleEdgeInsert(
  edges: Edge[],
  edgeId: string,
  newNodeId: string
): Edge[] {
  const oldEdge = edges.find((e) => e.id === edgeId);
  if (!oldEdge) {
    return edges;
  }

  // Mevcut edge'i kaldır ve iki yeni edge ekle
  const filteredEdges = edges.filter((e) => e.id !== edgeId);

  return [
    ...filteredEdges,
    // Source -> Yeni Node
    {
      id: `${oldEdge.source}-${newNodeId}`,
      source: oldEdge.source,
      sourceHandle: oldEdge.sourceHandle,
      target: newNodeId,
      targetHandle: "target-1",
    },
    // Yeni Node -> Target
    {
      id: `${newNodeId}-${oldEdge.target}`,
      source: newNodeId,
      sourceHandle: "source-1",
      target: oldEdge.target,
      targetHandle: oldEdge.targetHandle,
    },
  ];
}

export type NodeTypeOption = {
  type: NodeType;
  label: string;
  description: string;
  icon: React.ComponentType<{ className?: string }> | string;
};

export const triggerNodes: NodeTypeOption[] = [
  {
    type: nodeTypeSchema.enum.MANUAL_TRIGGER,
    label: "Trigger Manually",
    description: "Trigger the pipeline manually",
    icon: MousePointerIcon,
  },
  {
    type: nodeTypeSchema.enum.WEBHOOK_TRIGGER,
    label: "Webhook Trigger",
    description: "Trigger the pipeline via webhook",
    icon: WebhookIcon,
  },
];

export const executionNodes: NodeTypeOption[] = [
  {
    type: nodeTypeSchema.enum.HTTP_REQUEST,
    label: "HTTP Request",
    description: "Execute a HTTP request",
    icon: GlobeIcon,
  },
  {
    type: nodeTypeSchema.enum.GEMINI,
    label: "Gemini",
    description: "Execute a Gemini request",
    icon: "/gemini.svg",
  },
  {
    type: nodeTypeSchema.enum.JAVASCRIPT,
    label: "JavaScript",
    description: "Execute JavaScript code",
    icon: CodeIcon,
  },
  {
    type: nodeTypeSchema.enum.IF,
    label: "IF Condition",
    description: "Branch execution based on conditions",
    icon: GitBranchIcon,
  },
];

type NodeSelectorProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  children: React.ReactNode;
  insertContext?: NodeInsertContext;
};

export function NodeSelector({
  open,
  onOpenChange,
  children,
  insertContext,
}: NodeSelectorProps) {
  const { setNodes, setEdges, screenToFlowPosition } = useReactFlow();

  const handleNodeSelect = useCallback(
    (node: NodeTypeOption) => {
      // Node type'ı eklenebilir mi kontrol et
      if (!canAddNodeType(node.type)) {
        return;
      }

      const newNodeId = createId();

      setNodes((nodes) => {
        // Initial node'u bul
        const initialNode = nodes.find(
          (n) => n.type === nodeTypeSchema.enum.INITIAL
        );

        // Pozisyonu belirle
        const getPosition = () => {
          if (insertContext?.position) {
            return insertContext.position;
          }
          if (initialNode) {
            return initialNode.position;
          }
          return screenToFlowPosition({
            x: window.innerWidth / 2 + 200 * (Math.random() - 0.5),
            y: window.innerHeight / 2 + 200 * (Math.random() - 0.5),
          });
        };

        const position = getPosition();

        // Generate default variable name based on node label
        const defaultVariableName = generateDefaultVariableName(
          node.label,
          node.type,
          nodes,
          newNodeId
        );

        const newNode = {
          id: newNodeId,
          position,
          data: {
            label: node.label,
            variableName: defaultVariableName,
          },
          type: node.type,
        };

        // Yeni node'u ekle ve normalize et (initial node'u kaldır)
        return normalizeNodes([...nodes, newNode]);
      });

      // Edge bağlantılarını güncelle
      if (insertContext) {
        setEdges((edges) => {
          // Eğer edge'in ortasına eklendiyse, mevcut edge'i kaldır ve iki yeni edge ekle
          if (insertContext.edgeId) {
            return handleEdgeInsert(edges, insertContext.edgeId, newNodeId);
          }

          // Source handle'dan eklendiyse, sadece source -> yeni node edge'i ekle
          if (insertContext.sourceNodeId) {
            return [
              ...edges,
              {
                id: `${insertContext.sourceNodeId}-${newNodeId}`,
                source: insertContext.sourceNodeId,
                sourceHandle: insertContext.sourceHandleId ?? "source-1",
                target: newNodeId,
                targetHandle: "target-1",
              },
            ];
          }

          return edges;
        });
      }

      onOpenChange(false);
    },
    [setNodes, setEdges, screenToFlowPosition, onOpenChange, insertContext]
  );

  return (
    <Sheet onOpenChange={onOpenChange} open={open}>
      <SheetTrigger asChild>{children}</SheetTrigger>
      <SheetContent className="w-full max-w-md" side="right">
        <SheetHeader>
          <SheetTitle>Add Trigger Node</SheetTitle>
          <SheetDescription>
            Select a trigger node to add to your pipeline.
          </SheetDescription>
        </SheetHeader>
        <div>
          {triggerNodes.map((node) => {
            const Icon = node.icon;
            return (
              <button
                className="h-auto w-full cursor-pointer justify-start rounded-none border-transparent border-l-2 px-4 py-5 hover:border-l-primary"
                key={node.type}
                onClick={() => handleNodeSelect(node)}
                type="button"
              >
                <div className="flex w-full items-center gap-6 overflow-hidden">
                  {typeof Icon === "string" ? (
                    <img
                      alt={node.label}
                      className="size-5 rounded-sm object-contain"
                      height={20}
                      src={Icon}
                      width={20}
                    />
                  ) : (
                    <Icon className="size-5" />
                  )}
                  <div className="flex flex-col items-start gap-1 text-left">
                    <span className="font-medium text-sm">{node.label}</span>
                    <span className="text-muted-foreground text-xs">
                      {node.description}
                    </span>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
        <Separator className="my-4" />
        <div>
          {executionNodes.map((node) => {
            const Icon = node.icon;
            return (
              <button
                className="h-auto w-full cursor-pointer justify-start rounded-none border-transparent border-l-2 px-4 py-5 hover:border-l-primary"
                key={node.type}
                onClick={() => handleNodeSelect(node)}
                type="button"
              >
                <div className="flex w-full items-center gap-6 overflow-hidden">
                  {typeof Icon === "string" ? (
                    <img
                      alt={node.label}
                      className="size-5 rounded-sm object-contain"
                      height={20}
                      src={Icon}
                      width={20}
                    />
                  ) : (
                    <Icon className="size-5" />
                  )}
                  <div className="flex flex-col items-start gap-1 text-left">
                    <span className="font-medium text-sm">{node.label}</span>
                    <span className="text-muted-foreground text-xs">
                      {node.description}
                    </span>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </SheetContent>
    </Sheet>
  );
}
