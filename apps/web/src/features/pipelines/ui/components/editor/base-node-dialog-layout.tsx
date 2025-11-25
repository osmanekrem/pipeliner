import type * as DialogPrimitive from "@radix-ui/react-dialog";
import { useReactFlow } from "@xyflow/react";
import type { ReactNode } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { AvailableKeysPanel } from "@/features/pipelines/ui/components/available-keys-panel";
import { CurrentNodeOutputPanel } from "@/features/pipelines/ui/components/current-node-output-panel";
import { CodeMirrorContextProvider } from "./codemirror-context";
import { EditableVariableName } from "./editable-variable-name";

type BaseNodeDialogLayoutProps = {
  readonly open: boolean;
  readonly onOpenChange: (open: boolean) => void;
  readonly title: string;
  readonly description: string;
  readonly nodeId: string;
  readonly executionContext?: Record<string, unknown>;
  readonly children: ReactNode;
};

export function BaseNodeDialogLayout({
  open,
  onOpenChange,
  title,
  description,
  nodeId,
  executionContext,
  children,
}: BaseNodeDialogLayoutProps) {
  const { getNodes, getEdges } = useReactFlow();
  const nodes = open ? getNodes() : [];
  const edges = open ? getEdges() : [];
  const currentNode = nodes.find((node) => node.id === nodeId);
  const variableName =
    (currentNode?.data as { variableName?: string })?.variableName ?? "";

  // Prevent dialog from closing when clicking on autocomplete tooltip
  const handlePointerDownOutside: React.ComponentProps<
    typeof DialogPrimitive.Content
  >["onPointerDownOutside"] = (event) => {
    const target = event.detail.originalEvent.target as Node;
    const autocompleteTooltip = document.body.querySelector(
      ".cm-tooltip-autocomplete"
    );
    if (autocompleteTooltip?.contains(target)) {
      event.preventDefault();
    }
  };

  const handleInteractOutside: React.ComponentProps<
    typeof DialogPrimitive.Content
  >["onInteractOutside"] = (event) => {
    const originalEvent = event.detail.originalEvent;
    const target = originalEvent.target as Node;
    const autocompleteTooltip = document.body.querySelector(
      ".cm-tooltip-autocomplete"
    );
    if (autocompleteTooltip?.contains(target)) {
      event.preventDefault();
    }
  };

  return (
    <CodeMirrorContextProvider>
      <Dialog onOpenChange={onOpenChange} open={open}>
        <DialogContent
          className="flex h-full max-h-[600px] max-w-[600px] flex-col overflow-visible p-0"
          onInteractOutside={handleInteractOutside}
          onPointerDownOutside={handlePointerDownOutside}
        >
          <div className="relative flex h-full">
            {/* Left Panel - Available Keys (extends left, flexible width) */}
            <div className="absolute right-full mr-4 flex h-full max-h-[600px] min-w-[300px] max-w-[300px] flex-col rounded-lg border border-border bg-background p-4 shadow-lg">
              <AvailableKeysPanel
                currentNodeId={nodeId}
                edges={edges}
                executionContext={executionContext}
                nodes={nodes}
              />
            </div>

            {/* Center Panel - Content (fixed width) */}
            <div className="flex h-full w-full flex-col">
              <DialogHeader className="px-6 pt-6">
                <DialogTitle className="flex items-center gap-1">
                  {title}
                  <EditableVariableName nodeId={nodeId} />
                </DialogTitle>
                <DialogDescription>{description}</DialogDescription>
              </DialogHeader>
              {children}
            </div>

            {/* Right Panel - Current Node Output (extends right, flexible width) */}
            <div className="absolute left-full ml-4 flex h-full max-h-[600px] min-w-[300px] max-w-[300px] flex-col rounded-lg border border-border bg-background p-4 shadow-lg">
              <CurrentNodeOutputPanel
                executionContext={executionContext}
                variableName={variableName}
              />
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </CodeMirrorContextProvider>
  );
}
