import { ContextTreeItem } from "./context-tree-item";

type ContextTreeViewProps = Readonly<{
  context: Record<string, unknown>;
  variableName: string;
}>;

export function ContextTreeView({
  context,
  variableName,
}: ContextTreeViewProps) {
  const value = context[variableName];

  if (value === undefined) {
    return null;
  }

  return (
    <div className="max-h-64 overflow-auto rounded-md border border-border bg-muted/30 p-2">
      <div className="mb-2 flex items-center gap-2">
        <code className="font-mono font-semibold text-foreground text-xs">
          {`$('${variableName}')`}
        </code>
        <span className="text-[10px] text-muted-foreground">structure:</span>
      </div>
      <ContextTreeItem level={0} name={variableName} value={value} />
    </div>
  );
}

