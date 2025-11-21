import EntityEmpty from "@/components/entity-elements/entity-empty";

type ExecutionEmptyProps = {
  readonly message?: string;
};

export default function ExecutionEmpty({ message }: ExecutionEmptyProps) {
  return (
    <EntityEmpty
      entity="execution"
      message={
        message ?? "No executions found. Execute a pipeline to see results here"
      }
    />
  );
}
