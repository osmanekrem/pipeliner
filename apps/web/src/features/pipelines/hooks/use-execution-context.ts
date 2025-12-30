import { useInngestSubscription } from "@inngest/realtime/hooks";
import type { NodeType } from "@osman-boru/validation";
import { useEffect, useState } from "react";
import { executionContextStore } from "@/features/pipelines/lib/execution-context-store";
import { tokenFetcher } from "./token-fetcher";

type UseExecutionContextProps = {
  nodeId: string;
  channel: string;
  topic: string;
  nodeType: NodeType;
};

export function useExecutionContext({
  nodeId,
  channel,
  topic,
  nodeType,
}: UseExecutionContextProps) {
  const [executionContext, setExecutionContext] = useState<
    Record<string, unknown> | undefined
  >(undefined);
  const { data } = useInngestSubscription({
    refreshToken: () => tokenFetcher(nodeType),
    enabled: true,
  });

  useEffect(() => {
    if (!data?.length) {
      return;
    }
    const latestMessage = data
      .filter(
        (message) =>
          message?.kind === "data" &&
          message.channel === channel &&
          message.topic === topic &&
          message.data?.nodeId === nodeId
      )
      .sort((a, b) => {
        if (a?.kind === "data" && b?.kind === "data") {
          return (
            new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
          );
        }
        return 0;
      })[0];

    if (latestMessage?.kind === "data") {
      const ctx = latestMessage.data.executionContext as
        | Record<string, unknown>
        | undefined;
      if (ctx) {
        setExecutionContext(ctx);
        executionContextStore.set(nodeId, ctx);
      } else {
        // Clear if no context provided
        setExecutionContext(undefined);
        executionContextStore.set(nodeId, undefined);
      }
    }
  }, [data, nodeId, channel, topic]);

  return executionContext;
}
