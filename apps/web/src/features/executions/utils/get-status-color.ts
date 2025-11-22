import type { ExecutionStatusSchema } from "@osman-boru/validation";

export const getStatusColor = (status: ExecutionStatusSchema) => {
  switch (status) {
    case "success":
      return "bg-green-500/10 text-green-500";
    case "failed":
      return "bg-red-500/10 text-red-500";
    case "running":
      return "bg-blue-500/10 text-blue-500";
    default:
      return "bg-gray-500/10 text-gray-500";
  }
};
