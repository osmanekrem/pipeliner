import type { trpcClient } from "@/utils/trpc";

export type Execution = Awaited<
  ReturnType<typeof trpcClient.execution.findById.query>
>["data"];

