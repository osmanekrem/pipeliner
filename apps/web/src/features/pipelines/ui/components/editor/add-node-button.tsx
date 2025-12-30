import { PlusIcon } from "lucide-react";
import { memo, useState } from "react";
import { Button } from "@/components/ui/button";
import { type NodeInsertContext, NodeSelector } from "./node-selector";

type AddNodeButtonProps = {
  insertContext?: NodeInsertContext;
  size?: "default" | "sm" | "lg" | "icon";
  variant?: "outline" | "ghost" | "default";
  className?: string;
  iconClass?: string;
};

export const AddNodeButton = memo(
  ({
    insertContext,
    size = "icon",
    iconClass = "size-2.5",
    variant = "outline",
    className = "bg-background",
  }: AddNodeButtonProps) => {
    const [open, setOpen] = useState(false);
    return (
      <NodeSelector
        insertContext={insertContext}
        onOpenChange={setOpen}
        open={open}
      >
        <Button
          className={className}
          onClick={() => setOpen(true)}
          size={size}
          variant={variant}
        >
          <PlusIcon className={iconClass} />
        </Button>
      </NodeSelector>
    );
  }
);

AddNodeButton.displayName = "AddNodeButton";
