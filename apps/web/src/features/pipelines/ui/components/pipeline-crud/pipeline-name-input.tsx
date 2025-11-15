import { useEffect, useRef, useState } from "react";
import { BreadcrumbItem, BreadcrumbPage } from "@/components/ui/breadcrumb";
import { Input } from "@/components/ui/input";
import { useUpdatePipelineMutation } from "../../../lib/mutations";
import type { PipelineWithRelations } from "../../../types";

type PipelineNameInputProps = {
  pipeline: PipelineWithRelations;
};

export default function PipelineNameInput({
  pipeline,
}: PipelineNameInputProps) {
  const { mutateAsync: updatePipeline, isPending: isUpdating } =
    useUpdatePipelineMutation();
  const [name, setName] = useState(pipeline.name);
  const [isEditing, setIsEditing] = useState(false);

  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (pipeline.name) {
      setName(pipeline.name);
    }
  }, [pipeline.name]);

  useEffect(() => {
    if (isEditing && inputRef.current) {
      inputRef.current?.focus();
      inputRef.current?.select();
    }
  }, [isEditing]);

  const handleSave = async () => {
    if (isUpdating) {
      return;
    }

    if (name.trim() === pipeline.name) {
      setIsEditing(false);
      return;
    }

    try {
      await updatePipeline({ id: pipeline.id, name });
    } catch {
      setName(pipeline.name);
    } finally {
      setIsEditing(false);
    }
  };

  const handleKeyDown = (event: React.KeyboardEvent) => {
    if (event.key === "Enter") {
      handleSave();
    } else if (event.key === "Escape") {
      setName(pipeline.name);
      setIsEditing(false);
    }
  };

  if (isEditing) {
    return (
      <Input
        className="h-7 w-auto min-w-28 px-2"
        disabled={isUpdating}
        onBlur={handleSave}
        onChange={(e) => setName(e.target.value)}
        onKeyDown={handleKeyDown}
        ref={inputRef}
        type="text"
        value={name}
      />
    );
  }

  return (
    <BreadcrumbItem
      className="cursor-pointer transition-colors hover:text-foreground"
      onClick={() => setIsEditing(true)}
    >
      <BreadcrumbPage>{name}</BreadcrumbPage>
    </BreadcrumbItem>
  );
}
