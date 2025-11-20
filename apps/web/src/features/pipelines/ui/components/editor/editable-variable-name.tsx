import { useReactFlow } from "@xyflow/react";
import { useEffect, useRef, useState } from "react";
import { Input } from "@/components/ui/input";
import { ensureUniqueVariableName } from "@/features/pipelines/lib/utils/node-variable-name";

type EditableVariableNameProps = {
  readonly nodeId: string;
};

export function EditableVariableName({ nodeId }: EditableVariableNameProps) {
  const { getNodes, setNodes } = useReactFlow();
  const [isEditing, setIsEditing] = useState(false);
  const [localVariableName, setLocalVariableName] = useState("");

  const nodes = getNodes();
  const currentNode = nodes.find((node) => node.id === nodeId);
  const variableName =
    (currentNode?.data as { variableName?: string })?.variableName ?? "";

  useEffect(() => {
    setLocalVariableName(variableName);
  }, [variableName]);

  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isEditing && inputRef.current) {
      inputRef.current.focus();
      inputRef.current.select();
    }
  }, [isEditing]);

  const handleSave = () => {
    const trimmedName = localVariableName.trim();

    // If empty, don't save
    if (!trimmedName) {
      setLocalVariableName(variableName);
      setIsEditing(false);
      return;
    }

    // Ensure the variable name is unique
    const uniqueVariableName = ensureUniqueVariableName(
      trimmedName,
      nodes,
      nodeId
    );

    // Update local state if the name was changed to ensure uniqueness
    if (uniqueVariableName !== trimmedName) {
      setLocalVariableName(uniqueVariableName);
    }

    // Save if different from current
    if (uniqueVariableName !== variableName) {
      setNodes((prev) =>
        prev.map((node) => {
          if (node.id === nodeId) {
            return {
              ...node,
              data: {
                ...node.data,
                variableName: uniqueVariableName,
              },
            };
          }
          return node;
        })
      );
    }

    setIsEditing(false);
  };

  const handleKeyDown = (event: React.KeyboardEvent) => {
    if (event.key === "Enter") {
      handleSave();
    } else if (event.key === "Escape") {
      setLocalVariableName(variableName);
      setIsEditing(false);
    }
  };

  if (isEditing) {
    return (
      <span className="inline-flex h-6 items-center gap-0.5 font-medium text-muted-foreground text-sm">
        <span className="text-muted-foreground">(</span>
        <Input
          className="h-6 w-auto min-w-24 border-0 bg-transparent px-1.5 font-medium text-sm shadow-none focus-visible:ring-1"
          onBlur={handleSave}
          onChange={(e) => setLocalVariableName(e.target.value)}
          onKeyDown={handleKeyDown}
          ref={inputRef}
          type="text"
          value={localVariableName}
        />
        <span className="text-muted-foreground">)</span>
      </span>
    );
  }

  return (
    <span className="inline-flex h-6 items-center gap-0.5 font-medium text-muted-foreground text-sm">
      {" ("}
      <button
        className="cursor-pointer font-medium text-muted-foreground text-sm transition-colors hover:text-foreground"
        onClick={() => setIsEditing(true)}
        type="button"
      >
        {variableName || "Variable name"}
      </button>
      {")"}
    </span>
  );
}
