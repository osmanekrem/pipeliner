import type { FormApi } from "@tanstack/react-form";
import { useEffect } from "react";

/**
 * Hook to reset form values when dependencies change.
 * Useful for resetting forms when a dialog opens or default values change.
 */
export function useFormReset<T>(
  form: FormApi<T, any>,
  defaultValues: T,
  shouldReset: boolean = true
) {
  useEffect(() => {
    if (shouldReset) {
      form.reset(defaultValues);
    }
  }, [form, defaultValues, shouldReset]);
}

