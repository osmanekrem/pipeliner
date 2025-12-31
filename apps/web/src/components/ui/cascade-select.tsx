import * as React from "react"
import { CheckIcon, ChevronRightIcon, TextIcon, type LucideIcon } from "lucide-react"

import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSub,
  DropdownMenuSubTrigger,
  DropdownMenuSubContent,
  DropdownMenuLabel,
  DropdownMenuSeparator,
} from "./dropdown-menu"

import { Button } from "./button"
import { cn } from "@/lib/utils"

export type CascadeOption = {
  label: string
  value: string
  disabled?: boolean
  children?: CascadeOption[]
  icon?: LucideIcon
}

type Props = {
  options: CascadeOption[]
  value?: string
  onValueChange?: (value: string) => void
  placeholder?: string
  className?: string
  disabled?: boolean
  /**
   * Optional custom trigger element. If provided, it will be used as the
   * DropdownMenu trigger (the component will render it as a child of
   * `DropdownMenuTrigger` with `asChild`). If omitted, a default Button is used.
   */
  children?: React.ReactNode
}

/**
 * CascadeSelect
 *
 * A dropdown-based cascading select that uses the project's shadcn-styled
 * `DropdownMenu` primitives. Options can have `children` to create sub-menus.
 *
 * Example:
 * <CascadeSelect options={[{label:'A', value:'a', children:[{label:'A1', value:'a1'}]}]} onValueChange={...} />
 */
export function CascadeSelect({
  options,
  value: controlledValue,
  onValueChange,
  placeholder = "Select...",
  className,
  disabled,
  children,
}: Props) {
  const [value, setValue] = React.useState<string | undefined>(controlledValue)

  React.useEffect(() => {
    setValue(controlledValue)
  }, [controlledValue])

  const handleSelect = (val: string) => {
    setValue(val)
    onValueChange?.(val)
  }

  const renderOptions = (opts: CascadeOption[]) =>
    opts.map((opt) => {
      if (opt.children && opt.children.length > 0) {
        const Icon = opt.icon
        const selectedInChildren = opt.children.some((child) => child.value === value)
        return (
          <DropdownMenuSub key={opt.value}>
            <DropdownMenuSubTrigger>
                {Icon && <Icon />}
                <p className={cn("flex-1", selectedInChildren && "!font-bold ")}>{opt.label}</p>
                {selectedInChildren && <CheckIcon className="ml-auto size-4" />}
            </DropdownMenuSubTrigger>
            <DropdownMenuSubContent className="min-w-36">
              {opt.children!.map((child) => (
                <DropdownMenuItem
                  key={child.value}
                  onSelect={() => handleSelect(child.value)}
                  data-variant={child.disabled ? "destructive" : "default"}
                  aria-disabled={child.disabled}
                  className="w-full flex items-center justify-between"
                >
                  <span className="flex items-center w-full justify-between gap-2">
                    {child.label}
                    {value === child.value && (
                      <CheckIcon className="ml-auto size-4" />
                    )}
                  </span>
                </DropdownMenuItem>
              ))}
            </DropdownMenuSubContent>
          </DropdownMenuSub>
        )
      }

      return (
        <DropdownMenuItem
          key={opt.value}
          onSelect={() => handleSelect(opt.value)}
          aria-disabled={opt.disabled}
        >
          <span className="flex items-center gap-2">
            {opt.label}
            {value === opt.value && <CheckIcon className="ml-auto size-4" />}
          </span>
        </DropdownMenuItem>
      )
    })

  // label to show on trigger
  const selectedLabel = React.useMemo(() => {
    const walker = (opts: CascadeOption[]): string | undefined => {
      for (const o of opts) {
        if (o.value === value) return o.label
        if (o.children) {
          const c = walker(o.children)
          if (c) return c
        }
      }
      return undefined
    }

    return walker(options)
  }, [options, value])

  return (
    <DropdownMenu>
      {/* If a custom trigger child is provided, render it as the trigger; otherwise use the default Button */}
      {children ? (
        <DropdownMenuTrigger asChild>
          {children}
        </DropdownMenuTrigger>
      ) : (
        <DropdownMenuTrigger asChild>
          <Button
            variant="outline"
            size="default"
            className={cn("w-full justify-between", className)}
            disabled={disabled}
          >
            <span className="truncate">{selectedLabel ?? placeholder}</span>
          </Button>
        </DropdownMenuTrigger>
      )}
      <DropdownMenuContent className="min-w-[14rem]">
        {renderOptions(options)}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

export default CascadeSelect
