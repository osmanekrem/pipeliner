export function getCompletionType(
  valueType: string
): "class" | "function" | "variable" {
  if (valueType === "object") {
    return "class";
  }
  if (valueType === "function") {
    return "function";
  }
  return "variable";
}

export function formatDocToHTML(doc: string): string {
  const escapeHtml = (text: string): string => {
    const div = document.createElement("div");
    div.textContent = text;
    return div.innerHTML;
  };

  let html = doc;

  html = html.replace(/```([\s\S]*?)```/g, (_match, code) => {
    const trimmedCode = code.trim();

    let formattedCode: string;
    try {
      const parsed = JSON.parse(trimmedCode);
      formattedCode = JSON.stringify(parsed, null, 2);
    } catch {
      formattedCode = trimmedCode;
    }

    const escapedCode = escapeHtml(formattedCode);
    return `<pre><code>${escapedCode}</code></pre>`;
  });

  const inlineCodeMatches: Array<{
    match: string;
    code: string;
    index: number;
  }> = [];
  const inlineCodeRegex = /`([^`]+)`/g;

  let regexMatch: RegExpExecArray | null = inlineCodeRegex.exec(html);
  while (regexMatch !== null) {
    const beforeMatch = html.substring(0, regexMatch.index);
    const openPreCount = (beforeMatch.match(/<pre>/g) || []).length;
    const closePreCount = (beforeMatch.match(/<\/pre>/g) || []).length;

    if (openPreCount <= closePreCount) {
      inlineCodeMatches.push({
        match: regexMatch[0],
        code: regexMatch[1],
        index: regexMatch.index,
      });
    }
    regexMatch = inlineCodeRegex.exec(html);
  }

  for (let i = inlineCodeMatches.length - 1; i >= 0; i--) {
    const { match: matchStr, code } = inlineCodeMatches[i];
    const escapedCode = escapeHtml(code);
    html =
      html.substring(0, inlineCodeMatches[i].index) +
      `<code>${escapedCode}</code>` +
      html.substring(inlineCodeMatches[i].index + matchStr.length);
  }

  html = html.replace(/\*\*(.*?)\*\*/g, (boldMatch, text) => {
    const beforeMatch = html.substring(0, html.indexOf(boldMatch));
    const openPreCount = (beforeMatch.match(/<pre>/g) || []).length;
    const closePreCount = (beforeMatch.match(/<\/pre>/g) || []).length;
    if (openPreCount > closePreCount) {
      return boldMatch;
    }
    return `<strong>${text}</strong>`;
  });

  const lines = html.split("\n");
  let result = "";
  let insidePre = 0;

  for (const line of lines) {
    const preOpenInLine = (line.match(/<pre>/g) || []).length;
    const preCloseInLine = (line.match(/<\/pre>/g) || []).length;

    insidePre += preOpenInLine - preCloseInLine;

    result += line;

    if (insidePre <= 0) {
      result += '<div class="cm-doc-spacer"></div>';
    } else {
      result += "\n";
    }
  }

  return result;
}
