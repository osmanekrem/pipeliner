import { ExpandableItemHeader } from "./expandable-item-header";
import { KeysTreeItem } from "./keys-tree-item";
import type { RenderValueParams } from "./types";

export function renderArrayValue(
  params: RenderValueParams & {
    readonly value: unknown[];
  }
) {
  const {
    name,
    value,
    level,
    currentPath,
    variableName,
    keyPath,
    indent,
    isExpanded,
    onToggle,
    onClick,
    onDragStart,
  } = params;

  if (name) {
    return (
      <div>
        <ExpandableItemHeader
          indent={indent}
          isExpanded={isExpanded}
          keyPath={keyPath}
          name={name}
          onClick={onClick}
          onDragStart={onDragStart}
          onToggle={onToggle}
          suffix={`${value.length} item${value.length !== 1 ? "s" : ""}`}
          valueType="array"
        />
        {isExpanded && value.length > 0 && (
          <div>
            <KeysTreeItem
              level={level + 1}
              name="[0]"
              path={currentPath}
              value={value[0]}
              variableName={variableName}
            />
          </div>
        )}
      </div>
    );
  }
  if (value.length > 0) {
    return (
      <div>
        <KeysTreeItem
          level={level}
          name="[0]"
          path={currentPath}
          value={value[0]}
          variableName={variableName}
        />
      </div>
    );
  }
  return null;
}

export function renderObjectValue(
  params: RenderValueParams & {
    readonly entries: [string, unknown][];
  }
) {
  const {
    name,
    entries,
    level,
    currentPath,
    variableName,
    keyPath,
    indent,
    isExpanded,
    onToggle,
    onClick,
    onDragStart,
  } = params;

  if (name) {
    return (
      <div>
        <ExpandableItemHeader
          indent={indent}
          isExpanded={isExpanded}
          keyPath={keyPath}
          name={name}
          onClick={onClick}
          onDragStart={onDragStart}
          onToggle={onToggle}
          valueType="object"
        />
        {isExpanded && (
          <div>
            {entries.map(([key, val]) => (
              <KeysTreeItem
                key={key}
                level={level + 1}
                name={key}
                path={currentPath}
                value={val}
                variableName={variableName}
              />
            ))}
          </div>
        )}
      </div>
    );
  }
  return (
    <div>
      {entries.map(([key, val]) => (
        <KeysTreeItem
          key={key}
          level={level}
          name={key}
          path={currentPath}
          value={val}
          variableName={variableName}
        />
      ))}
    </div>
  );
}
