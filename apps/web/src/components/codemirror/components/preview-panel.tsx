import { createPortal } from "react-dom";

type PanelPosition = {
  top: number;
  left: number;
  width: number;
};

type PreviewPanelProps = {
  isOpen: boolean;
  position: PanelPosition | null;
  globalError: string | null;
  previewValue: string;
  panelRef: React.RefObject<HTMLDivElement | null>;
};

/**
 * Preview panel component that displays evaluation results
 */
export function PreviewPanel({
  isOpen,
  position,
  globalError,
  previewValue,
  panelRef,
}: PreviewPanelProps) {
  if (!(isOpen && position)) {
    return null;
  }

  const maxHeight = `calc(min(100vh - ${position.top}px - 16px, 320px))`;

  return createPortal(
    <div
      aria-label="Code preview and error panel"
      className="fixed z-50 flex flex-col rounded-b-md border border-ring border-t-0 bg-background"
      ref={panelRef}
      role="dialog"
      style={{
        top: `${position.top}px`,
        left: `${position.left}px`,
        width: `${position.width}px`,
        maxHeight,
        pointerEvents: "auto",
      }}
    >
      <div
        className="flex flex-col space-y-3 p-3"
        onWheel={(e) => {
          e.stopPropagation();
        }}
        style={{
          maxHeight,
          minHeight: 0,
          userSelect: "text",
          WebkitUserSelect: "text",
          overscrollBehavior: "contain",
        }}
      >
        {/* Error Display */}
        {globalError && (
          <div className="flex min-h-0 flex-1 flex-col space-y-1">
            <div className="font-semibold text-destructive text-xs">Error:</div>
            <div className="min-h-0 flex-1 overflow-y-auto font-mono text-destructive text-xs">
              {globalError}
            </div>
          </div>
        )}

        {/* Preview Display */}
        {globalError === null && (
          <div className="flex min-h-0 flex-1 flex-col space-y-1">
            <div className="font-semibold text-muted-foreground text-xs">
              Preview:
            </div>
            <div
              className="min-h-0 flex-1 overflow-y-auto font-mono text-muted-foreground text-xs"
              style={{
                overscrollBehavior: "contain",
                scrollbarWidth: "thin",
              }}
            >
              {previewValue}
            </div>
          </div>
        )}

        {/* Info Text */}
        <div className="border-border border-t pt-2">
          <p className="text-muted-foreground text-xs">
            You can run JavaScript code inside{" "}
            <code className="rounded bg-muted px-1 font-mono text-xs">
              {"{{}}"}
            </code>{" "}
            expressions. Use variables from previous nodes with{" "}
            <code className="rounded bg-muted px-1 font-mono text-xs">
              $('variableName')
            </code>
            {"."}
          </p>
        </div>
      </div>
    </div>,
    document.body
  );
}
