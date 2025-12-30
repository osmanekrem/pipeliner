import { type EdgeProps, useReactFlow } from "@xyflow/react";
import { memo, useMemo } from "react";
import { ButtonEdge } from "@/components/react-flow/button-edge";
import { AddNodeButton } from "../add-node-button";

export const PipelineEdge = memo((props: EdgeProps) => {
  const { getNode } = useReactFlow();

  const sourceNode = getNode(props.source);
  const targetNode = getNode(props.target);

  const insertContext = useMemo(() => {
    if (!sourceNode) {
      return null;
    }
    if (!targetNode) {
      return null;
    }

    // Edge'in ortasına yeni node eklenecek
    const midX = (sourceNode.position.x + targetNode.position.x) / 2;
    const midY = (sourceNode.position.y + targetNode.position.y) / 2;

    return {
      position: { x: midX, y: midY },
      sourceNodeId: props.source,
      sourceHandleId: props.sourceHandleId ?? "source-1",
      targetNodeId: props.target,
      targetHandleId: props.targetHandleId ?? "target-1",
      edgeId: props.id,
    };
  }, [
    sourceNode,
    targetNode,
    props.source,
    props.target,
    props.sourceHandleId,
    props.targetHandleId,
    props.id,
  ]);

  return (
    <ButtonEdge {...props}>
      {insertContext && (
        <AddNodeButton
          className="size-4 rounded-full opacity-0 shadow-md transition-opacity hover:opacity-100 group-hover:opacity-100 [.react-flow__edge:hover_&]:opacity-100"
          insertContext={insertContext}
          size="icon"
          variant="outline"
        />
      )}
    </ButtonEdge>
  );
});

PipelineEdge.displayName = "PipelineEdge";
