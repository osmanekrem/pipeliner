import type { Realtime } from "@inngest/realtime";
import type { GetStepTools, Inngest } from "inngest";

export type PipelineContext = Record<string, unknown>;

export type StepTools = GetStepTools<Inngest.Any>;

export type NodeExecutorParams<TData = Record<string, unknown>> = {
  data: TData;
  nodeId: string;
  context: PipelineContext;
  step: StepTools;
  publish: Realtime.PublishFn;
};

export type NodeExecutor<TData = Record<string, unknown>> = (
  params: NodeExecutorParams<TData>
) => Promise<PipelineContext>;

export type NodeStatus = "loading" | "success" | "error" | "initial";

export type ChannelStatusMessage = {
  nodeId: string;
  status: NodeStatus;
  executionContext?: Record<string, unknown>;
  message?: string;
};
