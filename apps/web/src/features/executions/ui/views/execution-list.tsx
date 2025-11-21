import { ErrorBoundary } from "react-error-boundary";
import ErrorComponent from "@/components/error";
import ExecutionContainer from "../components/execution-crud/execution-container";
import ExecutionList from "../components/execution-crud/execution-list";

export default function ExecutionListPage() {
  return (
    <ExecutionContainer>
      <ErrorBoundary
        fallback={<ErrorComponent message="Error loading executions" />}
      >
        <ExecutionList />
      </ErrorBoundary>
    </ExecutionContainer>
  );
}

