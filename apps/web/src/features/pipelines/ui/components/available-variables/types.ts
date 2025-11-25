export type AvailableVariable = {
  name: string;
  nodeId: string;
  nodeType: string;
  nodeLabel: string;
};

export type AvailableVariablesProps = {
  readonly variables: AvailableVariable[];
  readonly executionContext?: Record<string, unknown>;
  readonly className?: string;
};

export type VariableInfo = {
  source: "pipeline" | "execution";
  value?: unknown;
};

export type VariableBadgeProps = {
  readonly name: string;
  readonly info: VariableInfo;
};
