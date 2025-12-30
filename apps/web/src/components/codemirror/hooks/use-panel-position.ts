import { useEffect, useState } from "react";

type PanelPosition = {
  top: number;
  left: number;
  width: number;
};

type UsePanelPositionOptions = {
  isVisible: boolean;
  editorRef: React.RefObject<{ editor: HTMLDivElement | null }>;
};

/**
 * Hook to calculate and update panel position based on editor element
 */
export function usePanelPosition({
  isVisible,
  editorRef,
}: UsePanelPositionOptions): PanelPosition | null {
  const [panelPosition, setPanelPosition] = useState<PanelPosition | null>(
    null
  );

  useEffect(() => {
    const editorElement = editorRef.current?.editor;
    if (!(isVisible && editorElement)) {
      setPanelPosition(null);
      return;
    }

    const updatePosition = () => {
      const currentElement = editorRef.current?.editor;
      if (!currentElement) {
        return;
      }
      const rect = currentElement.getBoundingClientRect();
      const newPosition: PanelPosition = {
        top: rect.bottom + window.scrollY,
        left: rect.left + window.scrollX,
        width: rect.width,
      };

      setPanelPosition((prev) => {
        if (
          prev &&
          prev.top === newPosition.top &&
          prev.left === newPosition.left &&
          prev.width === newPosition.width
        ) {
          return prev;
        }
        return newPosition;
      });
    };

    // Initial position update
    const rafId = requestAnimationFrame(updatePosition);

    // Throttled scroll handler
    let scrollTimeout: number | undefined;
    const handleScroll = () => {
      if (scrollTimeout) {
        cancelAnimationFrame(scrollTimeout);
      }
      scrollTimeout = requestAnimationFrame(updatePosition);
    };

    // Throttled resize handler
    let resizeTimeout: number | undefined;
    const handleResize = () => {
      if (resizeTimeout) {
        cancelAnimationFrame(resizeTimeout);
      }
      resizeTimeout = requestAnimationFrame(updatePosition);
    };

    // ResizeObserver to watch for editor size changes (e.g., when content changes)
    let resizeObserver: ResizeObserver | undefined;
    if (typeof ResizeObserver !== "undefined") {
      resizeObserver = new ResizeObserver(() => {
        updatePosition();
      });
      resizeObserver.observe(editorElement);
    }

    window.addEventListener("scroll", handleScroll, true);
    window.addEventListener("resize", handleResize);

    return () => {
      cancelAnimationFrame(rafId);
      if (scrollTimeout) {
        cancelAnimationFrame(scrollTimeout);
      }
      if (resizeTimeout) {
        cancelAnimationFrame(resizeTimeout);
      }
      if (resizeObserver) {
        resizeObserver.disconnect();
      }
      window.removeEventListener("scroll", handleScroll, true);
      window.removeEventListener("resize", handleResize);
    };
  }, [isVisible, editorRef]);

  return panelPosition;
}
