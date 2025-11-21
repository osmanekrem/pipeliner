import { PAGINATION } from "@osman-boru/validation";
import {
  parseAsArrayOf,
  parseAsInteger,
  parseAsString,
  parseAsStringEnum,
  useQueryStates,
} from "nuqs";

export const useExecutionSearchParams = () =>
  useQueryStates({
    page: parseAsInteger.withDefault(PAGINATION.DEFAULT_PAGE).withOptions({
      clearOnDefault: true,
    }),
    limit: parseAsInteger
      .withDefault(PAGINATION.DEFAULT_PAGE_SIZE)
      .withOptions({
        clearOnDefault: true,
      }),
    search: parseAsString.withDefault("").withOptions({
      clearOnDefault: true,
    }),
    sort: parseAsStringEnum(["asc", "desc"]).withOptions({
      clearOnDefault: true,
    }),
    sortBy: parseAsStringEnum(["startedAt", "completedAt"]).withOptions({
      clearOnDefault: true,
    }),
    status: parseAsArrayOf(
      parseAsStringEnum(["running", "success", "failed"])
    ).withOptions({
      clearOnDefault: true,
    }),
    pipelineId: parseAsArrayOf(parseAsString).withOptions({
      clearOnDefault: true,
    }),
    startedAtStartDate: parseAsString.withOptions({
      clearOnDefault: true,
    }),
    startedAtEndDate: parseAsString.withOptions({
      clearOnDefault: true,
    }),
    completedAtStartDate: parseAsString.withOptions({
      clearOnDefault: true,
    }),
    completedAtEndDate: parseAsString.withOptions({
      clearOnDefault: true,
    }),
    durationMin: parseAsInteger.withOptions({
      clearOnDefault: true,
    }),
    durationMax: parseAsInteger.withOptions({
      clearOnDefault: true,
    }),
  });
