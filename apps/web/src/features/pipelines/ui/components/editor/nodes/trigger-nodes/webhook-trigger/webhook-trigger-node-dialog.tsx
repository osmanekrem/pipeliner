import { CheckIcon, CopyIcon } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { BaseNodeDialogLayout } from "@/features/pipelines/ui/components/editor/base-node-dialog-layout";

type WebhookTriggerNodeDialogProps = {
  readonly open: boolean;
  readonly onOpenChange: (open: boolean) => void;
  readonly nodeId: string;
  readonly executionContext?: Record<string, unknown>;
};

export default function WebhookTriggerNodeDialog({
  open,
  onOpenChange,
  nodeId,
  executionContext,
}: WebhookTriggerNodeDialogProps) {
  const [copied, setCopied] = useState(false);
  const webhookUrl = `${import.meta.env.VITE_SERVER_URL}/api/webhooks/${nodeId}`;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(webhookUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (error) {
      console.error("Failed to copy:", error);
    }
  };

  return (
    <BaseNodeDialogLayout
      description="Configure settings for the webhook trigger node."
      executionContext={executionContext}
      nodeId={nodeId}
      onOpenChange={onOpenChange}
      open={open}
      title="Webhook Trigger"
    >
      <div className="flex h-full flex-col">
        <div className="flex-1 overflow-y-auto px-6 py-4">
          <div className="space-y-4">
            <div>
              <p className="mb-2 text-muted-foreground text-sm">
                Use this webhook URL to trigger your pipeline. Send a POST
                request to this URL with your payload.
              </p>
            </div>

            <div className="space-y-2">
              <label
                className="font-medium text-foreground text-sm"
                htmlFor="webhook-url"
              >
                Webhook URL
              </label>
              <div className="flex gap-2">
                <Input
                  className="font-mono text-sm"
                  id="webhook-url"
                  readOnly
                  value={webhookUrl}
                />
                <Button
                  onClick={handleCopy}
                  size="icon"
                  type="button"
                  variant="outline"
                >
                  {copied ? (
                    <CheckIcon className="size-4" />
                  ) : (
                    <CopyIcon className="size-4" />
                  )}
                </Button>
              </div>
            </div>

            <div className="space-y-2">
              <label
                className="font-medium text-foreground text-sm"
                htmlFor="webhook-id"
              >
                Webhook ID
              </label>
              <Input
                className="font-mono text-sm"
                id="webhook-id"
                readOnly
                value={nodeId}
              />
            </div>

            <div className="rounded-lg border border-border bg-muted/50 p-4">
              <h4 className="mb-2 font-medium text-foreground text-sm">
                Request Format
              </h4>
              <p className="mb-2 text-muted-foreground text-xs">
                Send a POST request with JSON body. The payload will be
                available in the execution context.
              </p>
              <pre className="rounded border border-border bg-background p-2 text-xs">
                <code>{`POST ${webhookUrl}
Content-Type: application/json

{
  "key": "value",
  "data": "any JSON data"
}`}</code>
              </pre>
            </div>

            <div className="rounded-lg border border-border bg-muted/50 p-4">
              <h4 className="mb-2 font-medium text-foreground text-sm">
                Response
              </h4>
              <p className="text-muted-foreground text-xs">
                The webhook will return a 200 OK response immediately after
                accepting the request. The pipeline will execute asynchronously.
              </p>
            </div>
          </div>
        </div>
      </div>
    </BaseNodeDialogLayout>
  );
}
