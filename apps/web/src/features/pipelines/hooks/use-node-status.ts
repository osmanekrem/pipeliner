import { useInngestSubscription } from "@inngest/realtime/hooks";
import type { NodeStatus } from "@osman-boru/inngest";
import type { NodeType } from "@osman-boru/validation";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { tokenFetcher } from "./token-fetcher";

type UseNodeStatusProps = {
  nodeId: string;
  channel: string;
  topic: string;
  nodeType: NodeType;
};
export function useNodeStatus({
  nodeId,
  channel,
  topic,
  nodeType,
}: UseNodeStatusProps) {
  const [status, setStatus] = useState<NodeStatus>("initial");
  const { data } = useInngestSubscription({
    refreshToken: () => tokenFetcher(nodeType),
    enabled: true,
  });
  const lastErrorTimestampRef = useRef<number>(0);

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
      console.log("latestMessage", latestMessage);
      const newStatus = latestMessage.data.status;
      setStatus(newStatus);

      // Show toast for error messages
      if (newStatus === "error" && latestMessage.data.message) {
        const messageTimestamp = new Date(latestMessage.createdAt).getTime();
        // Only show toast if this is a new error (different timestamp)
        if (messageTimestamp > lastErrorTimestampRef.current) {
          lastErrorTimestampRef.current = messageTimestamp;
          toast.error(latestMessage.data.message);
        }
      }
    }
  }, [data, nodeId, channel, topic]);

  return status;
}
