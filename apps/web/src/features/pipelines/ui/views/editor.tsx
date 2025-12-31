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
import { useAtomValue, useSetAtom } from "jotai";
import { useCallback, useMemo, useRef, useState } from "react";
import "@xyflow/react/dist/style.css";
import {
  nodeTypeSchema,
  type PipelineUpdateRelationsSchema,
} from "@osman-boru/validation";
import { useTheme } from "@/components/theme-provider";
import { Route } from "@/routes/__protected/pipelines/$id";
import { editorAtom } from "../../lib/atoms";
import {
  normalizeNodes,
  shouldCreateInitialNode,
} from "../../lib/utils/node-management";
import { AddNodeButton } from "../components/editor/add-node-button";
import { edgeComponents } from "../components/editor/edge-types";
import ExecutePipelineButton from "../components/editor/execute-pipeline-button";
import { nodeComponents } from "../components/editor/node-types";

export default function PipelineEditor() {
  const { data: pipeline } = Route.useLoaderData();

  const editor = useAtomValue(editorAtom);
  const setEditor = useSetAtom(editorAtom);
  const { theme } = useTheme();

  const [nodes, setNodes] = useState<Node[]>(pipeline?.nodes ?? []);
  const [edges, setEdges] = useState<Edge[]>(pipeline?.edges ?? []);
  const previousNodesRef = useRef<Node[]>(pipeline?.nodes ?? []);

  const onNodesChange = useCallback(
    (changes: NodeChange[]) => {
      setNodes((nodesSnapshot) => {
        const updatedNodes = applyNodeChanges(changes, nodesSnapshot);
        const previousNodes = previousNodesRef.current;
        // Node'ları normalize et (INITIAL node kurallarını uygula)
        let normalizedNodes = normalizeNodes(updatedNodes);

        // Eğer INITIAL node oluşturulması gerekiyorsa
        if (shouldCreateInitialNode(normalizedNodes)) {
          const newInitialNode: Node = {
            id: `initial-${Date.now()}`,
            type: nodeTypeSchema.enum.INITIAL,
            position: { x: 0, y: 0 },
            data: { label: "INITIAL" },
          };

          normalizedNodes = [newInitialNode];
        }

        // Eğer INITIAL node oluşturulduysa (önceki node'larda INITIAL yoktu, şimdi var)
        const hadInitialNode = previousNodes.some(
          (node) => node.type === nodeTypeSchema.enum.INITIAL
        );
        const hasInitialNode = normalizedNodes.some(
          (node) => node.type === nodeTypeSchema.enum.INITIAL
        );

        // INITIAL node yeni oluşturulduysa ve editor hazırsa, viewport'u odakla
        if (!hadInitialNode && hasInitialNode && editor) {
          // setTimeout ile bir sonraki render cycle'da çalıştır
          setTimeout(() => {
            editor.fitView({ padding: 0.2, duration: 300 });
          }, 0);
        }

        previousNodesRef.current = normalizedNodes;
        return normalizedNodes;
      });
    },
    [editor]
  );
  const onEdgesChange = useCallback((changes: EdgeChange[]) => {
    console.log(changes, edges);
    setEdges((edgesSnapshot) => applyEdgeChanges(changes, edgesSnapshot));
  }, []);
  const onConnect = useCallback((params: Connection) => {
    if (!(params.source && params.target)) return;

    setEdges((edgesSnapshot) => {
      // Aynı source handle'dan çıkan mevcut bağlantıyı bul
      const existingEdgeIndex = edgesSnapshot.findIndex(
        (edge) =>
          edge.source === params.source &&
          edge.sourceHandle === params.sourceHandle
      );

      // Eğer aynı source handle'dan başka bir bağlantı varsa, onu kaldır
      let updatedEdges = edgesSnapshot;
      if (existingEdgeIndex !== -1) {
        updatedEdges = edgesSnapshot.filter(
          (_, index) => index !== existingEdgeIndex
        );
      }

      // Yeni bağlantıyı ekle
      return addEdge(params, updatedEdges);
    });
  }, []);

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
        edgeTypes={edgeComponents}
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
