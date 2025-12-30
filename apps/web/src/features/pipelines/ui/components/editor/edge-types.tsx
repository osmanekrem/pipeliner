import type { EdgeTypes } from "@xyflow/react";
import { PipelineEdge } from "./edges/pipeline-edge";

export const edgeComponents = {
  default: PipelineEdge,
} as const satisfies EdgeTypes;
