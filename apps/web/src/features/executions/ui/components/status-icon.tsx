import type { ExecutionStatusSchema } from "@osman-boru/validation";
import { CheckCircleIcon, Loader2Icon, XCircleIcon } from "lucide-react";

type StatusIconProps = {
  readonly status: ExecutionStatusSchema;
};

export default function StatusIcon({ status }: StatusIconProps) {
  switch (status) {
    case "success":
      return <CheckCircleIcon className="size-5" />;
    case "failed":
      return <XCircleIcon className="size-5" />;
    case "running":
      return <Loader2Icon className="size-5 animate-spin" />;
    default:
      return null;
  }
}
