import { ErrorBoundary } from "react-error-boundary";
import ErrorComponent from "@/components/error";
import PipelineContainer from "../components/pipeline-crud/pipeline-container";
import PipelineList from "../components/pipeline-crud/pipeline-list";

export default function PipelineListPage() {
  return (
    <PipelineContainer>
      <ErrorBoundary
        fallback={<ErrorComponent message="Error loading pipelines" />}
      >
        <PipelineList />
      </ErrorBoundary>
    </PipelineContainer>
  );
}
