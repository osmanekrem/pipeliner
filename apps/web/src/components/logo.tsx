import { WorkflowIcon } from "lucide-react";
import { cn } from "@/lib/utils";

export type LogoProps = {
  className?: string;
  size?: "sm" | "md" | "lg";
};

export default function Logo({ className, size = "md" }: LogoProps) {
  return (
    <span className={cn("flex items-center gap-2 font-medium", className)}>
      <div
        className={cn(
          "flex items-center justify-center rounded-md bg-primary text-primary-foreground",
          size === "sm" && "size-6",
          size === "md" && "size-8 text-lg",
          size === "lg" && "size-10 text-2xl"
        )}
      >
        <WorkflowIcon
          className={cn(
            "size-4",
            size === "sm" && "size-4",
            size === "md" && "size-6",
            size === "lg" && "size-8"
          )}
        />
      </div>
      Osman Boru
    </span>
  );
}
