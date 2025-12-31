import { type HandleProps, Position } from "@xyflow/react";
import { BaseHandle } from "@/components/react-flow/base-handle";

const wrapperClassNames: Record<Position, string> = {
  [Position.Top]:
    "flex-col-reverse left-1/2 -translate-y-full -translate-x-1/2",
  [Position.Bottom]: "flex-col left-1/2 -translate-x-1/2",
  [Position.Left]:
    "flex-row-reverse top-1/2 -translate-x-full -translate-y-1/2",
  [Position.Right]: "top-1/2 -translate-y-1/2",
};

export function ButtonHandle({
  showButton = true,
  position = Position.Bottom,
  children,
  label,
  ...props
}: HandleProps & { showButton?: boolean; label?: string }) {
  const wrapperClassName = wrapperClassNames[position || Position.Bottom];
  const vertical = position === Position.Top || position === Position.Bottom;

  return (
    <BaseHandle id={props.id} position={position} {...props}>
      {showButton && (
        <div
          className={`absolute flex items-center ${wrapperClassName} pointer-events-none`}
        >
          <div
            className={`bg-gray-300 ${vertical ? "h-10 w-px" : "h-px w-10"}`}
          />
          <div className="nodrag nopan pointer-events-auto flex size-4 items-center justify-center">
            {children}
          </div>
        </div>
      )}
      {label && (
        <p
          className={
            "!text-[6px] pointer-events-none absolute bottom-0 flex items-center px-1.5 py-0.5"
          }
        >
          {label}
        </p>
      )}
    </BaseHandle>
  );
}
