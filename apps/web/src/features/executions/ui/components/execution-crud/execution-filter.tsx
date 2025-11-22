import { useQuery } from "@tanstack/react-query";
import { CheckCircleIcon, Loader2Icon, XCircleIcon } from "lucide-react";
import { DateRangeFilter } from "@/components/date-range-filter";
import { DurationRangeFilter } from "@/components/duration-range-filter";
import {
  FacetedFilter,
  type FacetedFilterOption,
} from "@/components/faceted-filter";
import { pipelineQueries } from "@/features/pipelines/lib/queries";
import { cn } from "@/lib/utils";
import { useExecutionSearchParams } from "../../../hooks/use-execution-params";
import ExecutionSort from "./execution-sort";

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

export default function ExecutionFilter({ className }: { className?: string }) {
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

  const handleStartedAtStartDateChange = (date: string | null) => {
    setParams({
      ...params,
      startedAtStartDate: date,
      page: 1,
    });
  };

  const handleStartedAtEndDateChange = (date: string | null) => {
    setParams({
      ...params,
      startedAtEndDate: date,
      page: 1,
    });
  };

  const handleCompletedAtStartDateChange = (date: string | null) => {
    setParams({
      ...params,
      completedAtStartDate: date,
      page: 1,
    });
  };

  const handleCompletedAtEndDateChange = (date: string | null) => {
    setParams({
      ...params,
      completedAtEndDate: date,
      page: 1,
    });
  };

  const handleClearStartedAt = () => {
    setParams({
      ...params,
      startedAtStartDate: null,
      startedAtEndDate: null,
      page: 1,
    });
  };

  const handleClearCompletedAt = () => {
    setParams({
      ...params,
      completedAtStartDate: null,
      completedAtEndDate: null,
      page: 1,
    });
  };

  const handleDurationMinChange = (duration: number | null) => {
    setParams({
      ...params,
      durationMin: duration,
      page: 1,
    });
  };

  const handleDurationMaxChange = (duration: number | null) => {
    setParams({
      ...params,
      durationMax: duration,
      page: 1,
    });
  };

  const handleClearDuration = () => {
    setParams({
      ...params,
      durationMin: null,
      durationMax: null,
      page: 1,
    });
  };

  const selectedStatus = params.status ?? [];
  const selectedPipeline = params.pipelineId ?? [];

  return (
    <div
      className={cn(
        "grid w-full grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3 2xl:grid-cols-6",
        className
      )}
    >
      <ExecutionSort />
      <FacetedFilter
        className="w-full"
        onSelectionChange={handleStatusChange}
        options={STATUS_OPTIONS}
        selectedValues={selectedStatus}
        title="Status"
      />
      <FacetedFilter
        className="w-full"
        onSelectionChange={handlePipelineChange}
        options={pipelineOptions}
        selectedValues={selectedPipeline}
        title="Pipeline"
      />
      <DateRangeFilter
        className="w-full"
        endDate={params.startedAtEndDate ?? null}
        onClear={handleClearStartedAt}
        onEndDateChange={handleStartedAtEndDateChange}
        onStartDateChange={handleStartedAtStartDateChange}
        startDate={params.startedAtStartDate ?? null}
        title="Started At"
      />
      <DateRangeFilter
        className="w-full"
        endDate={params.completedAtEndDate ?? null}
        onClear={handleClearCompletedAt}
        onEndDateChange={handleCompletedAtEndDateChange}
        onStartDateChange={handleCompletedAtStartDateChange}
        startDate={params.completedAtStartDate ?? null}
        title="Completed At"
      />
      <DurationRangeFilter
        className="w-full"
        maxDuration={params.durationMax ?? null}
        minDuration={params.durationMin ?? null}
        onClear={handleClearDuration}
        onMaxDurationChange={handleDurationMaxChange}
        onMinDurationChange={handleDurationMinChange}
        title="Duration"
      />
    </div>
  );
}
