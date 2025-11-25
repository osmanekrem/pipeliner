import { useEffect, useRef, useState } from "react";

type UsePanelVisibilityOptions = {
  editorRef: React.RefObject<{ editor: HTMLDivElement | null }>;
  panelRef: React.RefObject<HTMLDivElement | null>;
};

const FOCUS_DEBOUNCE_MS = 50;

/**
 * Hook to manage panel visibility and focus state
 */
export function usePanelVisibility({
  editorRef,
  panelRef,
}: UsePanelVisibilityOptions) {
  const [isFocused, setIsFocused] = useState(false);
  const [isPanelOpen, setIsPanelOpen] = useState(false);
  const focusTimeoutRef = useRef<ReturnType<typeof setTimeout> | undefined>(
    undefined
  );

  // Cleanup focus timeout on unmount
  useEffect(
    () => () => {
      if (focusTimeoutRef.current !== undefined) {
        clearTimeout(focusTimeoutRef.current);
      }
    },
    []
  );

  // Handle focus changes with debouncing
  const handleFocusChange = (focused: boolean) => {
    if (focusTimeoutRef.current) {
      clearTimeout(focusTimeoutRef.current);
    }
    focusTimeoutRef.current = globalThis.setTimeout(() => {
      setIsFocused(focused);
      if (focused) {
        setIsPanelOpen(true);
      }
    }, FOCUS_DEBOUNCE_MS);
  };

  // Apply focus styles when panel is open
  useEffect(() => {
    const editorElement = editorRef.current?.editor;
    if (!editorElement) {
      return;
    }

    const cmEditor = editorElement.querySelector(".cm-editor") as HTMLElement;
    if (!cmEditor) {
      return;
    }

    if (isPanelOpen) {
      cmEditor.style.borderColor = "var(--ring)";
      cmEditor.style.borderRadius =
        "calc(var(--radius) - 2px) calc(var(--radius) - 2px) 0 0";
      cmEditor.style.outline = "none";
    } else if (!isFocused) {
      cmEditor.style.borderColor = "";
      cmEditor.style.borderRadius = "";
      cmEditor.style.outline = "";
    }
  }, [isPanelOpen, isFocused, editorRef]);

  // Handle clicks outside panel to close it
  useEffect(() => {
    if (!isPanelOpen) {
      return;
    }

    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as Node;
      const editorElement = editorRef.current?.editor;
      const panelElement = panelRef.current;

      // Check if click is inside autocomplete tooltip
      // Autocomplete tooltip can be in editor DOM or document.body
      const autocompleteTooltip =
        editorElement?.querySelector(".cm-tooltip-autocomplete") ||
        document.body.querySelector(".cm-tooltip-autocomplete");
      const isClickInAutocomplete =
        autocompleteTooltip?.contains(target) ?? false;

      const isClickOutside =
        panelElement &&
        !panelElement.contains(target) &&
        editorElement &&
        !editorElement.contains(target) &&
        !isClickInAutocomplete;

      if (isClickOutside) {
        setIsPanelOpen(false);
        setIsFocused(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside, true);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside, true);
    };
  }, [isPanelOpen, editorRef, panelRef]);

  return {
    isFocused,
    isPanelOpen,
    handleFocusChange,
  };
}
