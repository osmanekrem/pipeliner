import {
  type JavascriptNodeData,
  nodeTypeSchema,
} from "@osman-boru/validation";
import { type Node, type NodeProps, useReactFlow } from "@xyflow/react";
import { CodeIcon } from "lucide-react";
import { memo, useState } from "react";
import { useExecutionContext } from "@/features/pipelines/hooks/use-execution-context";
import { useNodeStatus } from "@/features/pipelines/hooks/use-node-status";
import { BaseExecutionNode } from "../base-execution-node";
import JavascriptNodeDialog from "./javascript-node-dialog";

type JavascriptNodeType = Node<JavascriptNodeData>;

export const JavascriptNode = memo((props: NodeProps<JavascriptNodeType>) => {
  const nodeData = props.data;
  const { setNodes } = useReactFlow();
  const [dialogOpen, setDialogOpen] = useState(false);

  const nodeStatus = useNodeStatus({
    nodeId: props.id,
    channel: "javascript-execution",
    topic: "status",
    nodeType: nodeTypeSchema.enum.JAVASCRIPT,
  });

  const executionContext = useExecutionContext({
    nodeId: props.id,
    channel: "javascript-execution",
    topic: "status",
    nodeType: nodeTypeSchema.enum.JAVASCRIPT,
  });

  const handleSubmit = (data: JavascriptNodeData) => {
    setNodes((prev) =>
      prev.map((node) => {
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

  const description = nodeData.code
    ? `${nodeData.code.substring(0, 50)}${nodeData.code.length > 50 ? "..." : ""}`
    : "Not configured";
  return (
    <>
      <JavascriptNodeDialog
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
        icon={CodeIcon}
        id={props.id}
        name="JavaScript"
        onDoubleClick={() => setDialogOpen(true)}
        onSettings={() => setDialogOpen(true)}
        status={nodeStatus}
      />
    </>
  );
});

JavascriptNode.displayName = "JavascriptNode";
