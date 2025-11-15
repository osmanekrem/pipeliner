import {
  type HttpRequestNodeData,
  httpRequestNodeDataSchema,
} from "@osman-boru/validation";
import { useForm, useStore } from "@tanstack/react-form";
import { useEffect } from "react";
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

type HttpRequestNodeDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (data: HttpRequestNodeData) => void;
  defaultOptions: Partial<HttpRequestNodeData>;
};

export default function HttpRequestNodeDialog({
  open,
  onOpenChange,
  onSubmit,
  defaultOptions,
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
  const shouldShowBody = ["POST", "PUT", "PATCH"].includes(watchMethod);
  return (
    <Dialog onOpenChange={onOpenChange} open={open}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>HTTP Request</DialogTitle>
          <DialogDescription>
            Configure settings for the HTTP request node.
          </DialogDescription>
        </DialogHeader>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            e.stopPropagation();
            form.handleSubmit();
          }}
        >
          <FieldSet>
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
                  <Input
                    id={field.name}
                    name={field.name}
                    onBlur={field.handleBlur}
                    onChange={(e) => field.handleChange(e.target.value)}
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
          <DialogFooter className="mt-4">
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
        </form>
      </DialogContent>
    </Dialog>
  );
}
