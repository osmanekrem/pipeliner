import { Link } from "@tanstack/react-router";
import { differenceInSeconds, format } from "date-fns";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { CopyButton } from "@/components/ui/copy-button";
import { Field, FieldDescription, FieldLabel } from "@/components/ui/field";
import { cn, jsonStringifyReplacer } from "@/lib/utils";
import { Route } from "@/routes/__protected/executions/$id";
import { getStatusColor } from "../../utils/get-status-color";
import StatusIcon from "../components/status-icon";

export default function ExecutionDetail() {
  const { data } = Route.useLoaderData();
  return (
    <div className="flex h-full flex-col gap-4 overflow-y-auto p-4 md:px-10 md:py-6">
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <div
              className={cn(
                "flex size-8 items-center justify-center rounded-md",
                getStatusColor(data.status)
              )}
            >
              <StatusIcon status={data.status} />
            </div>
            <div className="flex flex-col gap-1">
              <CardTitle className="flex items-center gap-2">
                Execution for {data.pipelineName}
                <Badge className={getStatusColor(data.status)}>
                  {data.status}
                </Badge>
              </CardTitle>
              <CardDescription>Event ID: {data.inngestEventId}</CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 gap-4">
            <Field>
              <FieldLabel>Pipeline</FieldLabel>
              <FieldDescription>
                <Link params={{ id: data.pipelineId }} to="/pipelines/$id">
                  {data.pipelineName}
                </Link>
              </FieldDescription>
            </Field>
            <Field>
              <FieldLabel>Duration</FieldLabel>
              <FieldDescription>
                {data.completedAt
                  ? differenceInSeconds(data.completedAt, data.startedAt)
                  : "N/A"}
                s
              </FieldDescription>
            </Field>
            <Field>
              <FieldLabel>Started At</FieldLabel>
              <FieldDescription>
                {format(data.startedAt, "MM/dd/yyyy HH:mm:ss")}
              </FieldDescription>
            </Field>
            <Field>
              <FieldLabel>Completed At</FieldLabel>
              <FieldDescription>
                {format(data.completedAt, "MM/dd/yyyy HH:mm:ss")}
              </FieldDescription>
            </Field>

            <Field />
          </div>
        </CardContent>
      </Card>
      {data.status === "failed" && (
        <Card className="border-destructive/20 bg-destructive/10 text-destructive">
          <CardHeader>
            <CardTitle>Error</CardTitle>
            <CardDescription className="text-destructive">
              {data.error}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <pre className="whitespace-pre-wrap font-mono text-destructive-foreground text-xs">
              {data.errorStack}
            </pre>
          </CardContent>
        </Card>
      )}
      {data.status === "success" && (
        <Card>
          <CardHeader>
            <CardTitle>Result</CardTitle>
          </CardHeader>
          <CardContent>
            <pre className="relative whitespace-pre-wrap rounded-md border bg-muted/30 p-4 font-mono text-muted-foreground text-xs">
              <CopyButton
                className="absolute top-2 right-2"
                text={JSON.stringify(data.result, jsonStringifyReplacer, 2)}
              />
              {JSON.stringify(data.result, jsonStringifyReplacer, 2)}
            </pre>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
