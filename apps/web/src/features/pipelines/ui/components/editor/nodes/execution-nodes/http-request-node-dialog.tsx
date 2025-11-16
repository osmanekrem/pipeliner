import {
  type HttpRequestNodeData,
  httpRequestNodeDataSchema,
} from "@osman-boru/validation";
import { useForm, useStore } from "@tanstack/react-form";
import type { Edge, Node } from "@xyflow/react";
import { useEffect, useMemo } from "react";
import ComputedInput from "@/components/computed-input";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
  FieldSet,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { AvailableKeysPanel } from "@/features/pipelines/ui/components/available-keys-panel";
import { CurrentNodeOutputPanel } from "@/features/pipelines/ui/components/current-node-output-panel";

type HttpRequestNodeDialogProps = {
  readonly open: boolean;
  readonly onOpenChange: (open: boolean) => void;
  readonly onSubmit: (data: HttpRequestNodeData) => void;
  readonly defaultOptions: Partial<HttpRequestNodeData>;
  readonly nodeId: string;
  readonly getNodes: () => Node[];
  readonly getEdges: () => Edge[];
  readonly executionContext?: Record<string, unknown>;
};

export default function HttpRequestNodeDialog({
  open,
  onOpenChange,
  onSubmit,
  defaultOptions,
  nodeId,
  getNodes,
  getEdges,
  executionContext,
}: HttpRequestNodeDialogProps) {
  const form = useForm({
    defaultValues: {
      endpoint: defaultOptions.endpoint ?? "",
      method: defaultOptions.method ?? "GET",
      body: defaultOptions.body ?? "",
      variableName: defaultOptions.variableName ?? "",
    },
    onSubmit: ({ value }) => {
      onSubmit(value);
      onOpenChange(false);
    },
    validators: {
      onSubmit: httpRequestNodeDataSchema,
    },
  });

  useEffect(() => {
    if (open) {
      form.reset({
        endpoint: defaultOptions.endpoint ?? "",
        method: defaultOptions.method ?? "GET",
        body: defaultOptions.body ?? "",
        variableName: defaultOptions.variableName ?? "",
      });
    }
  }, [defaultOptions, open, form]);

  const nodes = useMemo(() => (open ? getNodes() : []), [open, getNodes]);
  const edges = useMemo(() => (open ? getEdges() : []), [open, getEdges]);

  const watchMethod = useStore(form.baseStore, (state) => state.values.method);
  const watchVariableName = useStore(
    form.baseStore,
    (state) => state.values.variableName
  );
  const shouldShowBody = ["POST", "PUT", "PATCH"].includes(watchMethod);

  return (
    <Dialog onOpenChange={onOpenChange} open={open}>
      <DialogContent className="max-h-[600px] h-full max-w-[600px] overflow-visible p-0 flex flex-col">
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

          {/* Center Panel - Settings Form (fixed width) */}
          <div className="flex h-full w-full flex-col">
            <DialogHeader className="px-6 pt-6">
              <DialogTitle>HTTP Request</DialogTitle>
              <DialogDescription>
                Configure settings for the HTTP request node.
              </DialogDescription>
            </DialogHeader>
            <form
              className="min-h-0 flex-1"
              onSubmit={(e) => {
                e.preventDefault();
                e.stopPropagation();
                form.handleSubmit();
              }}
            >
              <div className="flex h-full flex-col">
                <FieldSet className="flex min-h-0 flex-1 flex-col overflow-y-auto overflow-x-visible! px-6">
                  <form.Field name="variableName">
                    {(field) => (
                      <Field>
                        <FieldLabel htmlFor={field.name}>
                          Variable Name
                        </FieldLabel>
                        <Input
                          id={field.name}
                          name={field.name}
                          onBlur={field.handleBlur}
                          onChange={(e) => field.handleChange(e.target.value)}
                          value={field.state.value}
                        />
                        <FieldDescription>
                          use this name to reference the response in the next
                          nodes.
                          {`{{${field.state.value}}}.httpResponse.data`}
                        </FieldDescription>
                        <FieldError errors={field.state.meta.errors} />
                      </Field>
                    )}
                  </form.Field>
                  <form.Field name="method">
                    {(field) => (
                      <Field>
                        <FieldLabel htmlFor={field.name}>Method</FieldLabel>
                        <Select
                          name={field.name}
                          onValueChange={(value) =>
                            field.handleChange(
                              value as
                                | "GET"
                                | "POST"
                                | "PUT"
                                | "DELETE"
                                | "PATCH"
                            )
                          }
                          value={field.state.value}
                        >
                          <SelectTrigger>
                            <SelectValue placeholder="Select a method" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="GET">GET</SelectItem>
                            <SelectItem value="POST">POST</SelectItem>
                            <SelectItem value="PUT">PUT</SelectItem>
                            <SelectItem value="DELETE">DELETE</SelectItem>
                            <SelectItem value="PATCH">PATCH</SelectItem>
                          </SelectContent>
                        </Select>
                        <FieldDescription>
                          The HTTP method to use for the request.
                        </FieldDescription>
                        <FieldError errors={field.state.meta.errors} />
                      </Field>
                    )}
                  </form.Field>
                  <form.Field name="endpoint">
                    {(field) => (
                      <Field>
                        <FieldLabel htmlFor={field.name}>Endpoint</FieldLabel>
                        <ComputedInput
                          currentNodeId={nodeId}
                          edges={edges}
                          executionContext={executionContext}
                          id={field.name}
                          name={field.name}
                          nodes={nodes}
                          onBlur={field.handleBlur}
                          onChange={(value) => field.handleChange(value)}
                          placeholder="https://api.example.com/users/{{httpResponse.data.id}}"
                          value={field.state.value}
                        />
                        <FieldDescription>
                          Static URL or use {"{{variables}}"} for simple values
                          or {"{{json variables}}"} to stringify objects.
                        </FieldDescription>
                        <FieldError errors={field.state.meta.errors} />
                      </Field>
                    )}
                  </form.Field>
                  {shouldShowBody && (
                    <form.Field name="body">
                      {(field) => (
                        <Field>
                          <FieldLabel htmlFor={field.name}>
                            Request Body
                          </FieldLabel>
                          <Textarea
                            id={field.name}
                            name={field.name}
                            onBlur={field.handleBlur}
                            onChange={(e) => field.handleChange(e.target.value)}
                            placeholder='{"name": "John Doe"}'
                            value={field.state.value}
                          />
                          <FieldDescription>
                            JSON with template variables. Use {"{{variables}}"}{" "}
                            for simple values or {"{{json variables}}"} to
                            stringify objects.
                          </FieldDescription>
                          <FieldError errors={field.state.meta.errors} />
                        </Field>
                      )}
                    </form.Field>
                  )}
                </FieldSet>
                <DialogFooter className="mt-4 pb-6 px-6">
                  <form.Subscribe>
                    {(state) => (
                      <Button
                        className="w-full"
                        disabled={!state.canSubmit || state.isSubmitting}
                        type="submit"
                      >
                        {state.isSubmitting ? "Submitting..." : "Save"}
                      </Button>
                    )}
                  </form.Subscribe>
                </DialogFooter>
              </div>
            </form>
          </div>

          {/* Right Panel - Current Node Output (extends right, flexible width) */}
          <div className="absolute left-full ml-4 flex h-full max-h-[600px] min-w-[300px] max-w-[300px] flex-col rounded-lg border border-border bg-background p-4 shadow-lg">
            <CurrentNodeOutputPanel
              executionContext={executionContext}
              variableName={watchVariableName}
            />
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
