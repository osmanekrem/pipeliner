import { parseAsString, useQueryStates } from "nuqs";

export const useEditCredentialSheetParams = () => {
  const [params, setParams] = useQueryStates({
    id: parseAsString.withDefault("").withOptions({
      clearOnDefault: true,
    }),
  });

  const isOpen = !!params.id;
  const setIsOpen = (credentialId: string) => {
    setParams({ ...params, id: credentialId });
  };
  const id = params.id;
  return { id, isOpen, setIsOpen };
};
