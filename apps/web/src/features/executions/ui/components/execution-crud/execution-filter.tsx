import { useQuery } from "@tanstack/react-query";
import { CheckCircleIcon, Loader2Icon, XCircleIcon } from "lucide-react";
import {
  FacetedFilter,
  type FacetedFilterOption,
} from "@/components/faceted-filter";
import { pipelineQueries } from "@/features/pipelines/lib/queries";
import { useExecutionSearchParams } from "../../../hooks/use-execution-params";

const STATUS_OPTIONS: FacetedFilterOption[] = [
  {
    label: "Running",
    value: "running",
    icon: Loader2Icon,
  },
  {
    label: "Success",
    value: "success",
    icon: CheckCircleIcon,
  },
  {
    label: "Failed",
    value: "failed",
    icon: XCircleIcon,
  },
];

export default function ExecutionFilter() {
  const [params, setParams] = useExecutionSearchParams();
  const { data: pipelinesData } = useQuery(pipelineQueries.listByUserId());

  const pipelineOptions: FacetedFilterOption[] =
    pipelinesData?.data?.map((pipeline) => ({
      label: pipeline.name,
      value: pipeline.id,
    })) ?? [];

  const handleStatusChange = (values: string[]) => {
    setParams({
      ...params,
      status: values.length > 0 ? values : null,
      page: 1,
    });
  };

  const handlePipelineChange = (values: string[]) => {
    setParams({
      ...params,
      pipelineId: values.length > 0 ? values : null,
      page: 1,
    });
  };

  const selectedStatus = params.status ?? [];
  const selectedPipeline = params.pipelineId ?? [];

  return (
    <div className="flex flex-wrap gap-2">
      <FacetedFilter
        onSelectionChange={handleStatusChange}
        options={STATUS_OPTIONS}
        selectedValues={selectedStatus}
        title="Status"
      />
      <FacetedFilter
        onSelectionChange={handlePipelineChange}
        options={pipelineOptions}
        selectedValues={selectedPipeline}
        title="Pipeline"
      />
    </div>
  );
}
