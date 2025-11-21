import { PAGINATION } from "@osman-boru/validation";
import {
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
  });
