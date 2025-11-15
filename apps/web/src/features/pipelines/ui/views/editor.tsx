import {
  addEdge,
  applyEdgeChanges,
  applyNodeChanges,
  Background,
  type ColorMode,
  type Connection,
  Controls,
  type Edge,
  type EdgeChange,
  MiniMap,
  type Node,
  type NodeChange,
  Panel,
  ReactFlow,
} from "@xyflow/react";
import { useSetAtom } from "jotai";
import { useCallback, useMemo, useState } from "react";
import "@xyflow/react/dist/style.css";
import {
  nodeTypeSchema,
  type PipelineUpdateRelationsSchema,
} from "@osman-boru/validation";
import { useTheme } from "@/components/theme-provider";
import { Route } from "@/routes/__protected/pipelines/$id";
import { editorAtom } from "../../lib/atoms";
import { AddNodeButton } from "../components/editor/add-node-button";
import ExecutePipelineButton from "../components/editor/execute-pipeline-button";
import { nodeComponents } from "../components/editor/node-types";

export default function PipelineEditor() {
  const { data: pipeline } = Route.useLoaderData();

  const setEditor = useSetAtom(editorAtom);
  const { theme } = useTheme();

  const [nodes, setNodes] = useState<Node[]>(pipeline?.nodes ?? []);
  const [edges, setEdges] = useState<Edge[]>(pipeline?.edges ?? []);

  const onNodesChange = useCallback(
    (changes: NodeChange[]) =>
      setNodes((nodesSnapshot) => applyNodeChanges(changes, nodesSnapshot)),
    []
  );
  const onEdgesChange = useCallback(
    (changes: EdgeChange[]) =>
      setEdges((edgesSnapshot) => applyEdgeChanges(changes, edgesSnapshot)),
    []
  );
  const onConnect = useCallback(
    (params: Connection) =>
      setEdges((edgesSnapshot) => addEdge(params, edgesSnapshot)),
    []
  );

  const selectedManualTrigger = useMemo(() => {
    const manualTriggers = nodes.filter(
      (node) => node.type === nodeTypeSchema.enum.MANUAL_TRIGGER
    );

    if (manualTriggers.length === 0) {
      return null;
    }

    if (manualTriggers.length === 1) {
      return manualTriggers[0];
    }

    return manualTriggers.find((node) => node.selected) ?? null;
  }, [nodes]);

  return (
    <div className="size-full">
      <ReactFlow
        colorMode={theme as unknown as ColorMode}
        edges={edges}
        fitView
        nodes={nodes}
        nodeTypes={nodeComponents}
        onConnect={onConnect}
        onEdgesChange={onEdgesChange}
        onInit={setEditor}
        onNodesChange={onNodesChange}
        panOnDrag={false}
        panOnScroll
        selectionOnDrag
        snapGrid={[10, 10]}
        snapToGrid
      >
        <Background />
        <Controls />
        <MiniMap />
        <Panel position={"top-right"}>
          <AddNodeButton />
        </Panel>
        {selectedManualTrigger && (
          <Panel position={"bottom-center"}>
            <ExecutePipelineButton
              manualTrigger={selectedManualTrigger}
              pipeline={{
                id: pipeline.id,
                name: pipeline.name,
                nodes: nodes as PipelineUpdateRelationsSchema["nodes"],
                edges: edges as PipelineUpdateRelationsSchema["edges"],
              }}
            />
          </Panel>
        )}
      </ReactFlow>
    </div>
  );
}
