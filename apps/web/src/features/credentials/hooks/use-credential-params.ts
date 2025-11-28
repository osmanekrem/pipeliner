import { CREDENTIAL_TYPES, PAGINATION } from "@osman-boru/validation";
import {
  parseAsInteger,
  parseAsString,
  parseAsStringEnum,
  useQueryStates,
} from "nuqs";

export const useCredentialSearchParams = () =>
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
    type: parseAsStringEnum(Array.from(CREDENTIAL_TYPES)).withOptions({
      clearOnDefault: true,
    }),
  });
