import { PAGINATION } from "@osman-boru/validation";
import { useEffect, useState } from "react";

type UseEntitySearchProps<
  T extends {
    search: string;
    page: number;
  },
> = {
  params: T;
  setParams: (params: T) => void;
  debounceTime?: number;
};

export function useEntitySearch<
  T extends {
    search: string;
    page: number;
  },
>({ params, setParams, debounceTime = 500 }: UseEntitySearchProps<T>) {
  const [localSearch, setLocalSearch] = useState(params.search);

  useEffect(() => {
    if (params.search !== "" && localSearch === "") {
      setParams({ ...params, search: "", page: PAGINATION.DEFAULT_PAGE });
      return;
    }

    const timer = setTimeout(() => {
      if (localSearch !== params.search) {
        setParams({
          ...params,
          search: localSearch,
          page: PAGINATION.DEFAULT_PAGE,
        });
      }
    }, debounceTime);

    return () => clearTimeout(timer);
  }, [localSearch, params, debounceTime, setParams]);

  return {
    searchValue: localSearch,
    setSearchValue: setLocalSearch,
  };
}
