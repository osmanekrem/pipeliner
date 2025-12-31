import {
  BoxIcon,
  CheckSquareIcon,
  HashIcon,
  ListIcon,
  PackageOpenIcon,
  TypeIcon,
} from "lucide-react";

export function DataTypeIcon({ dataType }: { dataType: string }) {
  switch (dataType) {
    case "string":
      return TypeIcon;
    case "number":
      return HashIcon;
    case "boolean":
      return CheckSquareIcon;
    case "null":
      return PackageOpenIcon;
    case "array":
      return ListIcon;
    case "object":
      return BoxIcon;
    default:
      return TypeIcon;
  }
}
