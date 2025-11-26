import { type GeminiNodeData, nodeTypeSchema } from "@osman-boru/validation";
import { type Node, type NodeProps, useReactFlow } from "@xyflow/react";
import { memo, useState } from "react";
import { useExecutionContext } from "@/features/pipelines/hooks/use-execution-context";
import { useNodeStatus } from "@/features/pipelines/hooks/use-node-status";
import { BaseExecutionNode } from "../base-execution-node";
import GeminiNodeDialog from "./gemini-node-dialog";

type GeminiNodeType = Node<GeminiNodeData>;

export const GeminiNode = memo((props: NodeProps<GeminiNodeType>) => {
  const nodeData = props.data;
  const { setNodes } = useReactFlow();
  const [dialogOpen, setDialogOpen] = useState(false);

  const nodeStatus = useNodeStatus({
    nodeId: props.id,
    channel: "gemini-execution",
    topic: "status",
    nodeType: nodeTypeSchema.enum.GEMINI,
  });

  const executionContext = useExecutionContext({
    nodeId: props.id,
    channel: "gemini-execution",
    topic: "status",
    nodeType: nodeTypeSchema.enum.GEMINI,
  });

  const handleSubmit = (data: GeminiNodeData) => {
    setNodes((prev) =>
      prev.map((node) => {
        console.log(node, data, props.id);
        if (node.id === props.id) {
          return {
            ...node,
            data: {
              ...node.data,
              ...data,
            },
          };
        }
        return node;
      })
    );
  };

  const description = nodeData.model ? nodeData.model : "Not configured";
  return (
    <>
      <GeminiNodeDialog
        defaultOptions={nodeData}
        executionContext={executionContext}
        nodeId={props.id}
        onOpenChange={setDialogOpen}
        onSubmit={handleSubmit}
        open={dialogOpen}
      />
      <BaseExecutionNode
        {...props}
        description={description}
        icon="/gemini.svg"
        id={props.id}
        name="Gemini"
        onDoubleClick={() => setDialogOpen(true)}
        onSettings={() => setDialogOpen(true)}
        status={nodeStatus}
      />
    </>
  );
});

GeminiNode.displayName = "GeminiNode";
