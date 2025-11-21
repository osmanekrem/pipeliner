import EntityHeader from "@/components/entity-elements/entity-header";

type ExecutionHeaderProps = {
  readonly disabled?: boolean;
};

export default function ExecutionHeader({ disabled }: ExecutionHeaderProps) {
  return (
    <EntityHeader
      description="View and manage your pipeline executions"
      disabled={disabled}
      title="Executions"
    />
  );
}
