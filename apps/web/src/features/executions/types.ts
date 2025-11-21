import type { trpcClient } from "@/utils/trpc";

export type Execution = Awaited<
  ReturnType<typeof trpcClient.execution.findManyByUserIdPaginated.query>
>["data"]["data"][number];
