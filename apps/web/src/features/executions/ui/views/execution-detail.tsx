import { Link } from "@tanstack/react-router";
import { differenceInSeconds, format } from "date-fns";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Field, FieldDescription, FieldLabel } from "@/components/ui/field";
import { cn } from "@/lib/utils";
import { Route } from "@/routes/__protected/executions/$id";
import { getStatusColor } from "../../utils/get-status-color";
import StatusIcon from "../components/status-icon";
export default function ExecutionDetail() {
  const { data } = Route.useLoaderData();
  return (
    <div className="flex flex-col p-4 md:px-10 md:py-6">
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
            <CardTitle>
              Execution for {data.pipelineName}
              <Badge className={getStatusColor(data.status)}>
                {data.status}
              </Badge>
            </CardTitle>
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
            <Field>
              <FieldLabel>Duration</FieldLabel>
              <FieldDescription>
                {data.completedAt
                  ? differenceInSeconds(data.completedAt, data.startedAt)
                  : "N/A"}
                s
              </FieldDescription>
            </Field>
            <Field />
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
