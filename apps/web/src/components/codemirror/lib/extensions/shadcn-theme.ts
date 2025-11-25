import { EditorView } from "@codemirror/view";

export const shadcnTheme = EditorView.theme(
  {
    "&": {
      backgroundColor: "transparent",
      color: "var(--foreground)",
    },
    ".cm-content": {
      padding: "0.35rem 0.75rem",
      lineHeight: "1.5rem",
      minHeight: "2.25rem",
      color: "var(--foreground)",
      caretColor: "var(--foreground)",
      wordBreak: "break-word",
      overflowWrap: "break-word",
      whiteSpace: "pre-wrap",
      width: "100%",
      maxWidth: "100%",
      fontSize: "0.875rem",
      boxSizing: "border-box",
      overflow: "hidden",
    },
    "&.cm-editor": {
      height: "auto",
      minHeight: "2.25rem",
      width: "100%",
      maxWidth: "100%",
      maxHeight: "6.75rem",
      backgroundColor: "transparent",
      borderRadius: "calc(var(--radius) - 2px)",
      border: "1px solid var(--input)",
      boxShadow: "0 1px 2px 0 rgb(0 0 0 / 0.05)",
      transition: "color 0.15s ease-in-out, box-shadow 0.15s ease-in-out",
      boxSizing: "border-box",
      overflow: "hidden",
    },
    "&.cm-focused": {
      outline: "none",
      borderColor: "var(--ring)",
      borderRadius: "calc(var(--radius) - 2px) calc(var(--radius) - 2px) 0 0",
    },
    ".cm-scroller": {
      overflowX: "hidden",
      overflowY: "auto",
      width: "100%",
      maxWidth: "100%",
      fontFamily: "var(--font-sans)",
      boxSizing: "border-box",
    },
    ".cm-line": {
      padding: "0",
      wordBreak: "break-word",
      overflowWrap: "break-word",
      whiteSpace: "pre-wrap",
      maxWidth: "100%",
      overflow: "hidden",
      boxSizing: "border-box",
    },
    ".cm-line *": {
      wordBreak: "break-word",
      overflowWrap: "break-word",
    },
    ".cm-gutters": {
      display: "none !important",
    },
    ".cm-selectionBackground": {
      backgroundColor: "var(--primary) !important",
      color: "var(--primary-foreground) !important",
    },
    "&.cm-focused .cm-selectionBackground": {
      backgroundColor: "var(--primary) !important",
    },
    ".cm-cursor": {
      borderLeftColor: "var(--foreground)",
    },
    ".cm-focused .cm-cursor": {
      borderLeftColor: "var(--foreground)",
    },
    ".cm-selectionMatch": {
      backgroundColor: "var(--accent)",
    },
    ".cm-activeLine": {
      backgroundColor: "transparent",
    },
    ".cm-focused .cm-activeLine": {
      backgroundColor: "transparent",
    },
    // Autocomplete popup stilleri - shadcn teması (2 sütunlu grid)
    // CodeMirror'un varsayılan completion info tooltip'ini gizle (bizim custom panel kullanıyoruz)
    ".cm-tooltip-autocomplete-info": {
      display: "none !important",
      visibility: "hidden !important",
      opacity: "0 !important",
      pointerEvents: "none !important",
    },
    // CodeMirror'un varsayılan completion info'yu gizle (ayrı tooltip olarak gösteriliyor)
    ".cm-tooltip:not(.cm-tooltip-autocomplete) .cm-completionInfo": {
      display: "none !important",
      visibility: "hidden !important",
      opacity: "0 !important",
      pointerEvents: "none !important",
    },
    // Ayrı bir tooltip olarak gösterilen completion info'yu gizle
    ".cm-tooltip.cm-completionInfo": {
      display: "none !important",
      visibility: "hidden !important",
      opacity: "0 !important",
      pointerEvents: "none !important",
    },
    // Autocomplete dışındaki tüm tooltip'leri gizle (gri overlay'ler - completion info tooltip'leri)
    // Ancak autocomplete tooltip'ini koru
    ".cm-tooltip:not(.cm-tooltip-autocomplete)": {
      display: "none !important",
      visibility: "hidden !important",
      opacity: "0 !important",
      pointerEvents: "none !important",
    },
    // Completion ile ilgili tüm ayrı tooltip'leri gizle (ok tuşlarıyla gezinirken görünen gri overlay)
    ".cm-tooltip:has(.cm-completionInfo):not(.cm-tooltip-autocomplete)": {
      display: "none !important",
      visibility: "hidden !important",
      opacity: "0 !important",
      pointerEvents: "none !important",
    },
    // Completion info içeren tüm tooltip'leri gizle
    ".cm-tooltip[class*='completion']:not(.cm-tooltip-autocomplete)": {
      display: "none !important",
      visibility: "hidden !important",
      opacity: "0 !important",
      pointerEvents: "none !important",
    },
    // ul içindeki completion info'yu gizle (CodeMirror'un varsayılan gösterimi)
    ".cm-tooltip-autocomplete > ul .cm-completionInfo": {
      display: "none !important",
    },
    // ul içindeki completion detail'leri gizle (bunlar info olarak gösteriliyor olabilir)
    ".cm-tooltip-autocomplete > ul > li .cm-completionDetail": {
      display: "none !important",
    },
    // 2 sütunlu grid container
    ".cm-tooltip-autocomplete": {
      backgroundColor: "var(--popover)",
      border: "1px solid var(--border)",
      borderRadius: "calc(var(--radius) - 2px)",
      color: "var(--popover-foreground)",
      boxShadow:
        "0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1)",
      zIndex: "50",
      display: "grid",
      gridTemplateColumns: "minmax(200px, 1fr) 300px",
      gap: "0",
      padding: "0",
      height: "100%",
      maxHeight: "14rem",
      overflow: "hidden",
      minWidth: "500px",
      pointerEvents: "auto",
      isolation: "isolate",
    },
    // Sol sütun: completion listesi (her zaman ilk sütun)
    ".cm-tooltip-autocomplete > ul": {
      listStyle: "none",
      margin: "0",
      padding: "0.25rem",
      height: "100%",
      maxHeight: "14rem",
      overflowY: "auto",
      minHeight: "14rem",
      overflowX: "hidden",
      borderRight: "1px solid var(--border)",
      boxSizing: "border-box",
      gridColumn: "1",
      order: "1",
    },
    ".cm-tooltip-autocomplete > ul > li": {
      position: "relative",
      display: "flex",
      alignItems: "center",
      gap: "0.5rem",
      padding: "0.5rem 0.75rem",
      borderRadius: "calc(var(--radius) - 4px)",
      fontSize: "0.875rem",
      lineHeight: "1.25rem",
      cursor: "pointer",
      transition: "background-color 0.15s ease-in-out, color 0.15s ease-in-out",
      color: "var(--popover-foreground)",
      pointerEvents: "auto",
      userSelect: "none",
    },
    ".cm-tooltip-autocomplete > ul > li:hover": {
      backgroundColor: "var(--accent)",
      color: "var(--accent-foreground)",
    },
    ".cm-tooltip-autocomplete > ul > li[aria-selected]": {
      backgroundColor: "var(--accent)",
      color: "var(--accent-foreground)",
      outline: "none",
    },
    // Section headers (metadata, earlier-nodes, functions, fields)
    ".cm-completionSectionLabel": {
      fontSize: "0.75rem",
      fontWeight: "500",
      color: "var(--muted-foreground)",
      padding: "0.375rem 0.75rem",
      textTransform: "uppercase",
      letterSpacing: "0.05em",
      pointerEvents: "none",
      backgroundColor: "transparent",
    },
    ".cm-tooltip-autocomplete .cm-completionSectionLabel": {
      textTransform: "uppercase",
    },
    ".cm-tooltip-autocomplete > ul > li.cm-completionSectionLabel": {
      textTransform: "uppercase",
    },
    ".cm-tooltip-autocomplete > ul > li.cm-completionSectionLabel *": {
      textTransform: "uppercase",
    },
    ".cm-completionSectionLabel:hover": {
      backgroundColor: "transparent",
      color: "var(--muted-foreground)",
    },
    // Completion label (main text)
    ".cm-completionLabel": {
      flex: "1",
      fontWeight: "400",
      color: "inherit",
    },
    // Completion detail (info text on the right)
    ".cm-completionDetail": {
      fontSize: "0.75rem",
      color: "var(--muted-foreground)",
      marginLeft: "auto",
      fontStyle: "italic",
    },
    ".cm-tooltip-autocomplete > ul > li[aria-selected] .cm-completionDetail": {
      color: "var(--accent-foreground)",
      opacity: "0.8",
    },
    // Matched text highlighting
    ".cm-completionMatchedText": {
      textDecoration: "underline",
      textDecorationColor: "var(--primary)",
      textUnderlineOffset: "2px",
      fontWeight: "500",
    },
    // Completion icons (variable, function, class, etc.)
    ".cm-completionIcon": {
      width: "1rem",
      height: "1rem",
      flexShrink: "0",
      opacity: "0.6",
    },
    ".cm-tooltip-autocomplete > ul > li[aria-selected] .cm-completionIcon": {
      opacity: "1",
    },
    ".cm-completionIcon-function": {
      color: "var(--primary)",
    },
    ".cm-completionIcon-variable": {
      color: "var(--muted-foreground)",
    },
    ".cm-completionIcon-class": {
      color: "var(--primary)",
    },
    // Sağ sütun: JSDoc info panel (sadece .cm-tooltip-autocomplete içindeki)
    ".cm-tooltip-autocomplete > .cm-completionInfo": {
      display: "flex !important",
      flexDirection: "column",
      padding: "0",
      width: "300px",
      height: "14rem",
      maxHeight: "14rem",
      minHeight: "0",
      overflow: "hidden",
      fontSize: "0.75rem",
      lineHeight: "1.25",
      color: "var(--popover-foreground)",
      backgroundColor: "var(--muted)",
      visibility: "visible !important",
      opacity: "1 !important",
      boxSizing: "border-box",
      gridColumn: "2",
      order: "2",
      position: "relative",
    },
    ".cm-tooltip-autocomplete > .cm-completionInfo:empty": {
      display: "none !important",
    },
    ".cm-completionInfo .cm-completion-info-content": {
      color: "var(--popover-foreground)",
      fontSize: "0.75rem",
      lineHeight: "1.5",
      flex: "1 1 auto",
      minHeight: "0",
      overflowY: "auto",
      overflowX: "hidden",
      padding: "0.5rem",
      userSelect: "text",
      pointerEvents: "auto",
      WebkitOverflowScrolling: "touch",
    },
    ".cm-completionInfo .cm-completion-info-content *": {
      color: "var(--popover-foreground)",
      userSelect: "text",
      pointerEvents: "auto",
    },
    ".cm-completionInfo .cm-completion-info-content p": {
      margin: "0",
      color: "var(--popover-foreground)",
      whiteSpace: "normal",
      wordBreak: "break-word",
      flexShrink: "1",
      minWidth: "0",
    },
    ".cm-completionInfo .cm-completion-info-content h1, .cm-completionInfo .cm-completion-info-content h2, .cm-completionInfo .cm-completion-info-content h3":
      {
        margin: "0",
        fontWeight: "600",
        fontSize: "0.875rem",
        color: "var(--popover-foreground)",
      },
    ".cm-completionInfo .cm-completion-info-content ul, .cm-completionInfo .cm-completion-info-content ol":
      {
        margin: "0",
        paddingLeft: "1rem",
        color: "var(--popover-foreground)",
      },
    ".cm-completionInfo .cm-completion-info-content li": {
      margin: "0",
      color: "var(--popover-foreground)",
    },
    ".cm-completionInfo .cm-completion-info-content pre": {
      margin: "0",
      padding: "0.5rem",
      fontFamily: "var(--font-mono)",
      fontSize: "0.75rem",
      whiteSpace: "pre-wrap",
      wordBreak: "break-word",
      backgroundColor: "var(--border)",
      borderRadius: "calc(var(--radius) - 4px)",
      overflowX: "auto",
      color: "var(--popover-foreground)",
      opacity: "1",
    },
    ".cm-completionInfo .cm-completion-info-content pre code": {
      fontFamily: "var(--font-mono)",
      fontSize: "0.75rem",
      backgroundColor: "transparent",
      padding: "0",
      borderRadius: "0",
      border: "none",
      color: "var(--popover-foreground)",
    },
    ".cm-completionInfo .cm-completion-info-content code": {
      fontFamily: "var(--font-mono)",
      fontSize: "0.75rem",
      backgroundColor: "var(--border)",
      padding: "0 0.375rem",
      borderRadius: "calc(var(--radius) - 4px)",
      color: "var(--popover-foreground)",
      display: "inline-flex",
      opacity: "1",
      width: "fit-content",
      alignSelf: "flex-start",
    },
    ".cm-completionInfo .cm-completion-info-content .cm-doc-spacer": {
      display: "block",
      width: "100%",
      height: "0.25rem",
      margin: "0",
      padding: "0",
      lineHeight: "0",
      fontSize: "0",
      overflow: "hidden",
    },
    ".cm-completionInfo .cm-completion-info-content strong": {
      fontWeight: "600",
      color: "var(--foreground)",
    },
    ".cm-completionInfo .cm-completion-info-content em": {
      fontStyle: "italic",
      color: "var(--muted-foreground)",
    },
    // Error state (when globalError exists)
    "&[data-error='true'] .cm-editor": {
      borderColor: "var(--destructive)",
      boxShadow:
        "0 0 0 3px color-mix(in srgb, var(--destructive) 20%, transparent)",
    },
  },
  { dark: false }
);
