import { parseAsBoolean, useQueryStates } from "nuqs";

export const useCreateCredentialSheetParams = () => {
  const [params, setParams] = useQueryStates({
    open: parseAsBoolean.withDefault(false),
  });

  const isOpen = params.open;
  const setIsOpen = (open: boolean) => {
    setParams({ ...params, open });
  };

  return {
    isOpen,
    setIsOpen,
  };
};
