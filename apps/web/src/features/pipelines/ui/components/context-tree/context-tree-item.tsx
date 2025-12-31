import { ChevronRight } from "lucide-react";
import { useState } from "react";
import { DataTypeIcon } from "@/components/datatype-icon";
import { cn, filterInternalKeys } from "@/lib/utils";

type ContextTreeProps = Readonly<{
  value: unknown;
  name: string;
  level?: number;
  path?: string;
}>;

export function ContextTreeItem({
  value,
  name,
  level = 0,
  path = "",
}: ContextTreeProps) {
  const [isExpanded, setIsExpanded] = useState(level < 2); // Auto-expand first 2 levels
  const currentPath = path ? `${path}.${name}` : name;
  const indent = level * 16;
  const nullishLabel = getNullishLabel(value);

  const handleToggle = () => {
    if (isExpandable(value)) {
      setIsExpanded((prev) => !prev);
    }
  };

  if (nullishLabel) {
    return renderNullishValue({ name, indent, label: nullishLabel });
  }

  if (Array.isArray(value)) {
    return renderArrayNode({
      name,
      indent,
      isExpanded,
      handleToggle,
      value,
      level,
      currentPath,
    });
  }

  if (typeof value === "object") {
    return renderObjectNode({
      name,
      indent,
      isExpanded,
      handleToggle,
      value: value as Record<string, unknown>,
      level,
      currentPath,
    });
  }

  return renderPrimitiveValue({ name, indent, value });
}

function isExpandable(value: unknown): boolean {
  return (
    value !== null &&
    value !== undefined &&
    (typeof value === "object" || Array.isArray(value))
  );
}

function renderNullishValue({
  name,
  indent,
  label,
}: {
  name: string;
  indent: number;
  label: string;
}) {
  return (
    <div
      className="flex items-center gap-1 py-0.5 text-xs"
      style={{ paddingLeft: `${indent}px` }}
    >
      <span className="font-medium text-muted-foreground">{name}:</span>
      <span className="text-muted-foreground italic">{label}</span>
    </div>
  );
}

function renderPrimitiveValue({
  name,
  indent,
  value,
}: {
  name: string;
  indent: number;
  value: unknown;
}) {
  const displayValue = getDisplayValue(value);

  const Icon = DataTypeIcon({ dataType: typeof value });
  return (
    <div
      className="flex items-center gap-1 py-0.5 text-xs"
      style={{ paddingLeft: `${indent}px` }}
    >
      <span
        className="flex items-center gap-0.5 text-muted-foreground"
        title={typeof value}
      >
        <Icon className="inline-block size-2.5" />
      </span>
      <span className="font-medium text-muted-foreground">{name}:</span>
      <code className="rounded bg-muted px-1 py-0.5 font-mono text-[11px] text-foreground">
        {displayValue}
      </code>
    </div>
  );
}

function renderArrayNode({
  name,
  indent,
  isExpanded,
  handleToggle,
  value,
  level,
  currentPath,
}: {
  name: string;
  indent: number;
  isExpanded: boolean;
  handleToggle: () => void;
  value: unknown[];
  level: number;
  currentPath: string;
}) {
  const Icon = DataTypeIcon({ dataType: "array" });
  return (
    <div>
      <button
        className="flex cursor-pointer items-center gap-1 rounded py-0.5 text-xs hover:bg-muted/50"
        onClick={handleToggle}
        style={{ paddingLeft: `${indent}px` }}
        type="button"
      >
        <ChevronRight
          className={cn(
            "size-3 transition-transform",
            isExpanded && "rotate-90"
          )}
        />
        <span
          className="flex items-center gap-0.5 text-muted-foreground"
          title={typeof value}
        >
          <Icon className="inline-block size-2.5" />
        </span>
        <span className="font-medium text-muted-foreground">{name}:</span>
        <span className="text-[10px] text-muted-foreground">
          {value.length} item{value.length !== 1 ? "s" : ""}
        </span>
      </button>
      {isExpanded && (
        <div>
          {value.length === 0 ? (
            <div
              className="py-0.5 text-muted-foreground text-xs italic"
              style={{ paddingLeft: `${indent + 20}px` }}
            >
              (empty)
            </div>
          ) : (
            value.map((item, index) => {
              const childKey = getArrayItemKey(item, currentPath);
              return (
                <ContextTreeItem
                  key={childKey}
                  level={level + 1}
                  name={`[${index}]`}
                  path={currentPath}
                  value={item}
                />
              );
            })
          )}
        </div>
      )}
    </div>
  );
}

function renderObjectNode({
  name,
  indent,
  isExpanded,
  handleToggle,
  value,
  level,
  currentPath,
}: {
  name: string;
  indent: number;
  isExpanded: boolean;
  handleToggle: () => void;
  value: Record<string, unknown>;
  level: number;
  currentPath: string;
}) {
  const entries = filterInternalKeys(value);
  const Icon = DataTypeIcon({ dataType: "object" });

  return (
    <div>
      <button
        className="flex cursor-pointer items-center gap-1 rounded py-0.5 text-xs hover:bg-muted/50"
        onClick={handleToggle}
        style={{ paddingLeft: `${indent}px` }}
        type="button"
      >
        <ChevronRight
          className={cn(
            "size-3 transition-transform",
            isExpanded && "rotate-90"
          )}
        />
        <span
          className="flex items-center gap-0.5 text-muted-foreground"
          title={typeof value}
        >
          <Icon className="inline-block size-2.5" />
        </span>
        <span className="font-medium text-muted-foreground">{name}</span>
      </button>
      {isExpanded && (
        <div>
          {entries.length === 0 ? (
            <div
              className="py-0.5 text-muted-foreground text-xs italic"
              style={{ paddingLeft: `${indent + 20}px` }}
            >
              (empty)
            </div>
          ) : (
            entries.map(([key, val]) => (
              <ContextTreeItem
                key={key}
                level={level + 1}
                name={key}
                path={currentPath}
                value={val}
              />
            ))
          )}
        </div>
      )}
    </div>
  );
}

function getDisplayValue(value: unknown) {
  if (typeof value !== "string") {
    return String(value);
  }

  const truncated = value.length > 50 ? `${value.slice(0, 50)}...` : value;
  return `"${truncated}"`;
}

function getNullishLabel(value: unknown) {
  if (value === null) {
    return "null";
  }
  if (value === undefined) {
    return "undefined";
  }
  return null;
}

function getArrayItemKey(item: unknown, basePath: string) {
  if (
    item &&
    typeof item === "object" &&
    "id" in item &&
    typeof (item as { id: unknown }).id !== "object"
  ) {
    return `${basePath}.${String((item as { id: unknown }).id)}`;
  }

  if (item === null || item === undefined) {
    return `${basePath}.null`;
  }

  if (typeof item === "object") {
    return `${basePath}.${JSON.stringify(item)}`;
  }

  if (typeof item === "function") {
    return `${basePath}.${item.name || "fn"}`;
  }

  if (typeof item === "string") {
    return `${basePath}.${item}`;
  }

  if (
    typeof item === "number" ||
    typeof item === "bigint" ||
    typeof item === "boolean"
  ) {
    return `${basePath}.${item}`;
  }

  if (typeof item === "symbol") {
    return `${basePath}.${item.description ?? "symbol"}`;
  }

  return `${basePath}.unknown`;
}
