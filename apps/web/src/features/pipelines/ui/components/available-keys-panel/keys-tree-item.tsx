import { useState } from "react";
import { filterInternalKeys } from "@/lib/utils";
import { useCodeMirrorContext } from "../editor/codemirror-context";
import { PrimitiveItem } from "./primitive-item";
import { renderArrayValue, renderObjectValue } from "./renderers";
import type { KeysTreeItemProps } from "./types";
import { buildKeyPath } from "./utils";

export function KeysTreeItem({
  name,
  value,
  level = 0,
  path = "",
  variableName,
}: KeysTreeItemProps) {
  const [isExpanded, setIsExpanded] = useState(level < 2);
  const { getActiveCodeMirror } = useCodeMirrorContext();
  let currentPath: string;
  if (path) {
    currentPath = name ? `${path}.${name}` : path;
  } else {
    currentPath = name;
  }
  const indent = level * 16;
  const keyPath = buildKeyPath(currentPath, variableName);

  const handleClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    const codeMirror = getActiveCodeMirror();
    if (codeMirror) {
      codeMirror.insertText(keyPath);
      codeMirror.focus();
    }
  };

  const handleDragStart = (e: React.DragEvent) => {
    e.stopPropagation();
    e.dataTransfer.setData("text/plain", keyPath);
    e.dataTransfer.effectAllowed = "copy";
  };

  if (value === null || value === undefined) {
    return null;
  }

  if (Array.isArray(value)) {
    return renderArrayValue({
      name,
      value,
      level,
      currentPath,
      variableName,
      keyPath,
      indent,
      isExpanded,
      onToggle: () => setIsExpanded(!isExpanded),
      onClick: handleClick,
      onDragStart: handleDragStart,
    });
  }

  if (typeof value === "object") {
    const entries = filterInternalKeys(value as Record<string, unknown>);
    return renderObjectValue({
      name,
      entries,
      level,
      currentPath,
      variableName,
      keyPath,
      indent,
      isExpanded,
      onToggle: () => setIsExpanded(!isExpanded),
      onClick: handleClick,
      onDragStart: handleDragStart,
    });
  }

  if (name) {
    return (
      <PrimitiveItem
        indent={indent}
        keyPath={keyPath}
        name={name}
        onClick={handleClick}
        onDragStart={handleDragStart}
        value={value}
        valueType={typeof value}
      />
    );
  }
  return null;
}
