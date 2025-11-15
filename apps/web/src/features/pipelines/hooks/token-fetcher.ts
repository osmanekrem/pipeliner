import type { Realtime } from "@inngest/realtime";
import type { NodeType } from "@osman-boru/validation";
import { trpcClient } from "../../../utils/trpc";

export const tokenFetcher = async (
  nodeType: NodeType
): Promise<Realtime.Subscribe.Token> => {
  const result = await trpcClient.realtime.getSubscriptionToken.query({
    nodeType,
  });
  // successResponse wrapper'ından token'ı çıkar
  return result.data as Realtime.Subscribe.Token;
};
