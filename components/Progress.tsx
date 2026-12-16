import type { Step } from "../templates/data"
import { Icon } from "./Icon"

export function Progress({ step }: { step: Step }) {
  const labels = ["Platforms & purpose", "Choose template", "Design & export"]
  return (
    <ol className="progress" aria-label="Creation progress">
      {labels.map((label, index) => {
        const number = index + 1
        return (
          <li key={label} className={number === step ? "active" : number < step ? "complete" : ""}>
            <span>{number < step ? <Icon name="check" size={12} /> : number}</span>
            <b>{label}</b>
          </li>
        )
      })}
    </ol>
  )
}
