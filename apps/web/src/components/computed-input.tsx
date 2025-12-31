import type { Edge, Node } from "@xyflow/react";
import type { ComponentProps } from "react";
import { useEffect, useId, useMemo, useRef, useState } from "react";
import {
  AdvancedCodeMirror,
  type AdvancedCodeMirrorRef,
} from "@/components/codemirror/components/codemirror";
import { Input } from "@/components/ui/input";
import { getAvailableVariables } from "@/features/pipelines/lib/utils/get-available-variables";
import { useCodeMirrorContext } from "@/features/pipelines/ui/components/editor/codemirror-context";
import { cn } from "@/lib/utils";

export interface ComputedInputProps
  extends Omit<ComponentProps<"input">, "onChange" | "value"> {
  readonly value?: string;
  readonly onChange?: (value: string) => void;
  // Context props for computed mode
  readonly currentNodeId?: string;
  readonly nodes?: Node[];
  readonly edges?: Edge[];
  readonly executionContext?: Record<string, unknown>;
  hideComputedValue?: boolean;
}

export default function ComputedInput({
  value = "",
  onChange,
  currentNodeId,
  nodes = [],
  edges = [],
  executionContext,
  className,
  hideComputedValue = false,
  ...inputProps
}: ComputedInputProps) {
  const [activeTab, setActiveTab] = useState<"fixed" | "computed">("fixed");
  const codeMirrorRef = useRef<AdvancedCodeMirrorRef>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const shouldFocusRef = useRef(false);
  const cursorPositionRef = useRef<number | null>(null);
  const hasProcessedInitialValueRef = useRef(false);
  const inputId = useId();
  const { registerCodeMirror, unregisterCodeMirror, setActiveCodeMirror } =
    useCodeMirrorContext();

  // Determine if value contains expressions to auto-switch to computed tab
  useEffect(() => {
    if (value?.includes("{{") && value.includes("}}")) {
      // İlk mount'ta otomatik focus verme, sadece tab'ı değiştir
      // Sonraki değişikliklerde (kullanıcı yazdığında) focus ver
      if (hasProcessedInitialValueRef.current) {
        shouldFocusRef.current = true;
      }
      setActiveTab("computed");
    }
    // İlk değer işlendikten sonra flag'i true yap
    hasProcessedInitialValueRef.current = true;
  }, [value]);

  // Register/unregister CodeMirror in context
  // Register when computed tab is active and ref is available
  useEffect(() => {
    if (activeTab === "computed") {
      // Use a small delay to ensure the ref is set after the component mounts
      const timeoutId = setTimeout(() => {
        if (codeMirrorRef.current) {
          registerCodeMirror(inputId, codeMirrorRef.current);
        }
      }, 0);
      return () => {
        clearTimeout(timeoutId);
        unregisterCodeMirror(inputId);
      };
    }
    return () => {
      unregisterCodeMirror(inputId);
    };
  }, [activeTab, inputId, registerCodeMirror, unregisterCodeMirror]);

  // Set as active when computed tab is active or when focused
  useEffect(() => {
    if (activeTab === "computed" && codeMirrorRef.current) {
      setActiveCodeMirror(inputId);
    } else if (activeTab === "fixed") {
      setActiveCodeMirror(null);
    }
  }, [activeTab, inputId, setActiveCodeMirror]);

  // Tab değiştiğinde ve computed tab aktif olduğunda focus ver
  useEffect(() => {
    if (activeTab === "computed" && shouldFocusRef.current) {
      // Kısa bir gecikme ile focus ver (DOM'un güncellenmesi için)
      const timeoutId = setTimeout(() => {
        const cursorPos = cursorPositionRef.current;
        codeMirrorRef.current?.focus(cursorPos ?? undefined);
        shouldFocusRef.current = false;
        cursorPositionRef.current = null;
      }, 0);
      return () => clearTimeout(timeoutId);
    }
  }, [activeTab]);

  // Get available variables and build context for AdvancedCodeMirror
  const availableVariables = useMemo(() => {
    if (!currentNodeId || nodes.length === 0 || edges.length === 0) {
      return [];
    }
    return getAvailableVariables(currentNodeId, nodes, edges);
  }, [currentNodeId, nodes, edges]);

  // Build previousNodeContext from executionContext and available variables
  // Preserve execution order metadata for $json to work correctly
  const previousNodeContext = useMemo(() => {
    if (!executionContext) {
      return;
    }

    const context: Record<string, unknown> = {};

    // Add available variables
    for (const variable of availableVariables) {
      const contextValue = executionContext[variable.name];
      if (contextValue !== undefined) {
        context[variable.name] = contextValue;
      }
    }

    // Preserve execution order metadata if it exists
    if (Array.isArray(executionContext.__executionOrder)) {
      context.__executionOrder = executionContext.__executionOrder;
    }
    if (typeof executionContext.__currentNodeVariableName === "string") {
      context.__currentNodeVariableName =
        executionContext.__currentNodeVariableName;
    }

    return Object.keys(context).length > 0 ? context : undefined;
  }, [executionContext, availableVariables]);

  // Build variables map for $() function
  const variables = useMemo(() => {
    if (!executionContext) {
      return;
    }

    const vars: Record<string, unknown> = {};
    for (const variable of availableVariables) {
      const varValue = executionContext[variable.name];
      if (varValue !== undefined) {
        vars[variable.name] = varValue;
      }
    }
    return Object.keys(vars).length > 0 ? vars : undefined;
  }, [executionContext, availableVariables]);

  const handleFixedChange = (e: { target: { value: string } }) => {
    const newValue = e.target.value;
    // Eğer {{}} içeriyorsa, cursor pozisyonunu kaydet
    if (newValue.includes("{{") && newValue.includes("}}")) {
      // Input'taki cursor pozisyonunu kaydet
      if (inputRef.current) {
        cursorPositionRef.current = inputRef.current.selectionStart ?? null;
      }
    }
    onChange?.(newValue);
  };

  const handleComputedChange = (newValue: string) => {
    onChange?.(newValue);
  };

  const handleTabChange = (val: string) => {
    const newTab = val as "fixed" | "computed";
    // Kullanıcı manuel olarak tab değiştirdiğinde focus ver
    if (newTab === "computed" && activeTab !== "computed") {
      shouldFocusRef.current = true;
    }
    setActiveTab(newTab);
  };

  return (
    <div className={cn("group relative w-full", className)}>
      <div className="ro absolute right-0 bottom-[100%] z-10 hidden rounded-md bg-background group-focus-within:block group-hover:block">
        <button onClick={() => handleTabChange("fixed")} type="button">
          <span
            className={cn(
              "rounded-l-md border bg-background px-1.5 py-0.5 text-xs",
              activeTab === "fixed"
                ? "bg-muted font-medium underline"
                : "text-muted-foreground"
            )}
          >
            Fixed
          </span>
        </button>
        <button onClick={() => handleTabChange("computed")} type="button">
          <span
            className={cn(
              "rounded-r-md border bg-background px-1.5 py-0.5 text-xs",
              activeTab === "computed"
                ? "bg-muted font-medium underline"
                : "text-muted-foreground"
            )}
          >
            Computed
          </span>
        </button>
      </div>
      {activeTab === "fixed" && (
        <Input
          {...inputProps}
          onChange={handleFixedChange}
          ref={inputRef}
          value={value}
        />
      )}
      {activeTab === "computed" && (
        <div
          onFocus={() => setActiveCodeMirror(inputId)}
          onMouseDown={() => setActiveCodeMirror(inputId)}
        >
          <AdvancedCodeMirror
            context={previousNodeContext ?? {}}
            hideComputedValue={hideComputedValue}
            onChange={handleComputedChange}
            ref={codeMirrorRef}
            value={value}
          />
        </div>
      )}
    </div>
  );
}
