import { useEffect, useRef, useState } from "react";
import { Input } from "@/components/ui/input";

type EditableVariableNameProps = {
  readonly variableName?: string;
  readonly onVariableNameChange?: (value: string) => void;
};

export function EditableVariableName({
  variableName,
  onVariableNameChange,
}: EditableVariableNameProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [localVariableName, setLocalVariableName] = useState(
    variableName ?? ""
  );
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setLocalVariableName(variableName ?? "");
  }, [variableName]);

  useEffect(() => {
    if (isEditing && inputRef.current) {
      inputRef.current.focus();
      inputRef.current.select();
    }
  }, [isEditing]);

  const handleSave = () => {
    if (onVariableNameChange && localVariableName !== variableName) {
      onVariableNameChange(localVariableName);
    }
    setIsEditing(false);
  };

  const handleKeyDown = (event: React.KeyboardEvent) => {
    if (event.key === "Enter") {
      handleSave();
    } else if (event.key === "Escape") {
      setLocalVariableName(variableName ?? "");
      setIsEditing(false);
    }
  };

  if (variableName === undefined && !onVariableNameChange) {
    return null;
  }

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
