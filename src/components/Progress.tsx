/**
 * Progress Indicator Component
 * Shows the current step in the asset generation flow
 */

import { type Step } from '../types'
import { Icon } from './Icon'

interface ProgressProps {
  step: Step
}

export function Progress({ step }: ProgressProps) {
  const labels = ["Platforms & purpose", "Choose template", "Design", "Review"]

  return (
    <ol className="progress" aria-label="Creation progress">
      {labels.map((label, index) => {
        const number = (index + 1) as Step
        const isActive = number === step
        const isComplete = number < step

        return (
          <li
            key={label}
            className={isActive ? "active" : isComplete ? "complete" : ""}
          >
            <span>
              {isComplete ? <Icon name="check" size={12} /> : number}
            </span>
            <b>{label}</b>
          </li>
        )
      })}
    </ol>
  )
}
