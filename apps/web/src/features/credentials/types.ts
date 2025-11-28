import type { trpcClient } from "@/utils/trpc";

export type Credential = Awaited<
  ReturnType<typeof trpcClient.credential.findById.query>
>["data"];
