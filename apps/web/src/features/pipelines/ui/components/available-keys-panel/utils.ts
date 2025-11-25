export function buildKeyPath(
  currentPath: string,
  variableName: string
): string {
  if (!currentPath) {
    return `$('${variableName}')`;
  }
  if (currentPath.startsWith("[")) {
    return `$('${variableName}')${currentPath}`;
  }
  const normalizedPath = currentPath.replaceAll(".[", "[");
  return `$('${variableName}').${normalizedPath}`;
}
