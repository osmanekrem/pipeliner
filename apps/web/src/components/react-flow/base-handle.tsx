import { Handle, type HandleProps, useNodeConnections } from "@xyflow/react";
import type { ComponentProps } from "react";

import { cn } from "@/lib/utils";

export type BaseHandleProps = HandleProps;

export function BaseHandle({
  className,
  children,
  ...props
}: ComponentProps<typeof Handle>) {
  const connections = useNodeConnections({
    handleId: props.id ?? undefined,
    handleType: props.type,
  });

  // Source handle (output) için sadece bir bağlantıya izin ver
  // Target handle (input) için birden fazla bağlantıya izin ver
  const isConnectable =
    props.type === "target" ? true : connections.length === 0;

  return (
    <Handle
      {...props}
      className={cn(
        "h-[11px] w-[11px] rounded-full border border-slate-300 bg-slate-100 transition dark:border-secondary dark:bg-secondary",
        className
      )}
      isConnectable={isConnectable}
    >
      {children}
    </Handle>
  );
}
