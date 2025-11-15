import { nodeTypeSchema } from "@osman-boru/validation";
import { type Node, type NodeProps, useReactFlow } from "@xyflow/react";
import { GlobeIcon } from "lucide-react";
import { memo, useMemo, useState } from "react";
import { useExecutionContext } from "@/features/pipelines/hooks/use-execution-context";
import { useNodeStatus } from "@/features/pipelines/hooks/use-node-status";
import { generateDefaultVariableName } from "@/features/pipelines/lib/utils/node-variable-name";
import { BaseExecutionNode } from "../../base-execution-node";
import HttpRequestNodeDialog from "./http-request-node-dialog";

type HttpRequestNodeData = {
  variableName?: string;
  endpoint?: string;
  method?: "GET" | "POST" | "PUT" | "DELETE" | "PATCH";
  body?: string;
};

type HttpRequestNodeType = Node<HttpRequestNodeData>;

export const HttpRequestNode = memo((props: NodeProps<HttpRequestNodeType>) => {
  const nodeData = props.data;
  const { setNodes, getNodes, getEdges } = useReactFlow();
  const [dialogOpen, setDialogOpen] = useState(false);

  const nodeStatus = useNodeStatus({
    nodeId: props.id,
    channel: "http-request-execution",
    topic: "status",
    nodeType: nodeTypeSchema.enum.HTTP_REQUEST,
  });

  const executionContext = useExecutionContext({
    nodeId: props.id,
    channel: "http-request-execution",
    topic: "status",
    nodeType: nodeTypeSchema.enum.HTTP_REQUEST,
  });

  // Generate default variable name when dialog opens
  const defaultVariableName = useMemo(() => {
    if (dialogOpen && !nodeData.variableName) {
      const allNodes = getNodes();
      // Label is stored at the top level of node data, not in HttpRequestNodeData type
      const nodeLabel =
        (props.data as { label?: string }).label || "HTTP Request";
      return generateDefaultVariableName(
        nodeLabel,
        nodeTypeSchema.enum.HTTP_REQUEST,
        allNodes,
        props.id
      );
    }
    return nodeData.variableName || "";
  }, [dialogOpen, nodeData.variableName, getNodes, props.id, props.data]);

  const handleSubmit = (data: HttpRequestNodeData) => {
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

  const description = nodeData.endpoint
    ? `${nodeData.method ?? "GET"}: ${nodeData.endpoint}`
    : "Not configured";
  return (
    <>
      <HttpRequestNodeDialog
        defaultOptions={{
          ...nodeData,
          variableName: nodeData.variableName || defaultVariableName,
        }}
        executionContext={executionContext}
        getEdges={getEdges}
        getNodes={getNodes}
        nodeId={props.id}
        onOpenChange={setDialogOpen}
        onSubmit={handleSubmit}
        open={dialogOpen}
      />
      <BaseExecutionNode
        {...props}
        description={description}
        icon={GlobeIcon}
        id={props.id}
        name="HTTP Request"
        onDoubleClick={() => setDialogOpen(true)}
        onSettings={() => setDialogOpen(true)}
        status={nodeStatus}
      />
    </>
  );
});

HttpRequestNode.displayName = "HttpRequestNode";
