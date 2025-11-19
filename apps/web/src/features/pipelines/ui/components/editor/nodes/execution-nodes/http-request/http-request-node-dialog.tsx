import {
  type HttpRequestNodeData,
  httpRequestNodeDataSchema,
} from "@osman-boru/validation";
import { useForm, useStore } from "@tanstack/react-form";
import type { Edge, Node } from "@xyflow/react";
import { useEffect } from "react";
import ComputedInput from "@/components/computed-input";
import { Button } from "@/components/ui/button";
import { DialogFooter } from "@/components/ui/dialog";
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
import { BaseNodeDialogLayout } from "@/features/pipelines/ui/components/editor/base-node-dialog-layout";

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

  const watchMethod = useStore(form.baseStore, (state) => state.values.method);
  const watchVariableName = useStore(
    form.baseStore,
    (state) => state.values.variableName
  );
  const shouldShowBody = ["POST", "PUT", "PATCH"].includes(watchMethod);

  const nodes = open ? getNodes() : [];
  const edges = open ? getEdges() : [];

  return (
    <BaseNodeDialogLayout
      description="Configure settings for the HTTP request node."
      executionContext={executionContext}
      getEdges={getEdges}
      getNodes={getNodes}
      nodeId={nodeId}
      onOpenChange={onOpenChange}
      open={open}
      title="HTTP Request"
      variableName={watchVariableName}
    >
      <form
        className="min-h-0 flex-1"
        onSubmit={(e) => {
          e.preventDefault();
          e.stopPropagation();
          form.handleSubmit();
        }}
      >
        <div className="flex h-full flex-col">
          <FieldSet className="overflow-x-visible! flex min-h-0 w-full flex-1 flex-col overflow-y-auto px-6">
            <form.Field name="variableName">
              {(field) => (
                <Field>
                  <FieldLabel htmlFor={field.name}>Variable Name</FieldLabel>
                  <Input
                    id={field.name}
                    name={field.name}
                    onBlur={field.handleBlur}
                    onChange={(e) => field.handleChange(e.target.value)}
                    value={field.state.value}
                  />
                  <FieldDescription>
                    use this name to reference the response in the next nodes.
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
                        value as "GET" | "POST" | "PUT" | "DELETE" | "PATCH"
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
                    Static URL or use {"{{variables}}"} for simple values or{" "}
                    {"{{json variables}}"} to stringify objects.
                  </FieldDescription>
                  <FieldError errors={field.state.meta.errors} />
                </Field>
              )}
            </form.Field>
            {shouldShowBody && (
              <form.Field name="body">
                {(field) => (
                  <Field>
                    <FieldLabel htmlFor={field.name}>Request Body</FieldLabel>
                    <Textarea
                      id={field.name}
                      name={field.name}
                      onBlur={field.handleBlur}
                      onChange={(e) => field.handleChange(e.target.value)}
                      placeholder='{"name": "John Doe"}'
                      value={field.state.value}
                    />
                    <FieldDescription>
                      JSON with template variables. Use {"{{variables}}"} for
                      simple values or {"{{json variables}}"} to stringify
                      objects.
                    </FieldDescription>
                    <FieldError errors={field.state.meta.errors} />
                  </Field>
                )}
              </form.Field>
            )}
          </FieldSet>
          <DialogFooter className="mt-4 px-6 pb-6">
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
    </BaseNodeDialogLayout>
  );
}
