import * as React from "react"
import CascadeSelect, { type CascadeOption } from "./cascade-select"
import { Button } from "./button"

const demoOptions: CascadeOption[] = [
  {
    label: "Fruits",
    value: "fruits",
    children: [
      { label: "Apple", value: "apple" },
      { label: "Banana", value: "banana" },
      { label: "Orange", value: "orange" },
    ],
  },
  {
    label: "Vegetables",
    value: "veggies",
    children: [
      { label: "Carrot", value: "carrot" },
      { label: "Cucumber", value: "cucumber" },
    ],
  },
  { label: "Water", value: "water" },
]

export function CascadeSelectDemo() {
  const [value, setValue] = React.useState<string | undefined>(undefined)

  return (
    <div className="space-y-4 w-64">
      <CascadeSelect
        options={demoOptions}
        value={value}
        onValueChange={(v) => setValue(v)}
        placeholder="Pick an item"
      />

      {/* Custom trigger example: pass children to use as trigger */}
      <CascadeSelect
        options={demoOptions}
        value={value}
        onValueChange={(v) => setValue(v)}
        placeholder="Custom trigger"
      >
        <Button variant="ghost" className="w-full justify-between">
          <span className="truncate">{value ?? "Choose..."}</span>
        </Button>
      </CascadeSelect>

      <div className="mt-2 text-sm text-muted-foreground">Selected: {value ?? "—"}</div>
    </div>
  )
}

export default CascadeSelectDemo
