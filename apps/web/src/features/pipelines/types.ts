import type { trpcClient } from "@/utils/trpc";

export type Pipeline = Awaited<
  ReturnType<typeof trpcClient.pipeline.findById.query>
>["data"];

export type PipelineWithRelations = Awaited<
  ReturnType<typeof trpcClient.pipeline.findByIdWithRelations.query>
>["data"];
