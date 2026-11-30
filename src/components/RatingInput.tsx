import { useState } from 'react'
import { Star } from './Icons'
import './RatingInput.css'

interface RatingInputProps {
  value: number | null
  onChange: (rating: number | null) => void
  compact?: boolean
}

const STARS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]

export function RatingInput({ value, onChange, compact = false }: RatingInputProps) {
  const [hoverValue, setHoverValue] = useState<number | null>(null)
  const displayValue = hoverValue ?? value ?? 0

  return (
    <div
      className={`rating-input${compact ? ' rating-input--compact' : ''}`}
      onMouseLeave={() => setHoverValue(null)}
    >
      <div className="rating-input__stars" role="group" aria-label="Ваша оценка">
        {STARS.map((star) => {
          const isFilled = star <= displayValue
          return (
            <button
              key={star}
              type="button"
              className={`rating-input__star${isFilled ? ' is-filled' : ''}`}
              onMouseEnter={() => setHoverValue(star)}
              onClick={() => onChange(value === star ? null : star)}
              aria-label={`Оценка ${star} из 10`}
              aria-pressed={value === star}
              title={`${star} из 10`}
            >
              <Star size={compact ? 14 : 20} filled={isFilled} />
            </button>
          )
        })}
      </div>

      <span className={`rating-input__value${value === null ? ' is-empty' : ''}`}>
        {value !== null ? `${value}/10` : compact ? '—' : 'Не оценено'}
      </span>
    </div>
  )
}
