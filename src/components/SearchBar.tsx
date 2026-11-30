import { useState, type FormEvent } from 'react'
import type { MovieType } from '../types/movie'
import { Close, Search } from './Icons'
import './SearchBar.css'

export interface SearchSubmitParams {
  q: string
  type: MovieType | ''
  year: string
}

interface SearchBarProps {
  initialQuery?: string
  initialType?: MovieType | ''
  initialYear?: string
  onSubmit: (params: SearchSubmitParams) => void
  onClear?: () => void
}

const MAX_YEAR = new Date().getFullYear() + 1

const TYPE_OPTIONS: { value: MovieType | ''; label: string }[] = [
  { value: '', label: 'Все' },
  { value: 'movie', label: 'Фильмы' },
  { value: 'series', label: 'Сериалы' },
]

export function SearchBar({
  initialQuery = '',
  initialType = '',
  initialYear = '',
  onSubmit,
  onClear,
}: SearchBarProps) {
  const [query, setQuery] = useState(initialQuery)
  const [type, setType] = useState<MovieType | ''>(initialType)
  const [year, setYear] = useState(initialYear)

  function handleSubmit(e: FormEvent) {
    e.preventDefault()
    const trimmed = query.trim()
    if (!trimmed) return
    onSubmit({
      q: trimmed,
      type,
      year: year.trim(),
    })
  }

  function handleTypeSelect(nextType: MovieType | '') {
    setType(nextType)
    if (initialQuery.trim() && query.trim()) {
      onSubmit({
        q: query.trim(),
        type: nextType,
        year: year.trim(),
      })
    }
  }

  function handleClearQuery() {
    setQuery('')
    if (initialQuery.trim() && onClear) {
      onClear()
    }
  }

  return (
    <form className="search-bar" onSubmit={handleSubmit} role="search">
      <div className="search-bar__main">
        <div className="search-bar__input-wrap">
          <Search size={19} className="search-bar__icon" />
          <input
            type="text"
            className="search-bar__input"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Введите название фильма или сериала (например, Inception)..."
            aria-label="Название фильма или сериала"
          />
          {query && (
            <button
              type="button"
              className="search-bar__clear"
              onClick={handleClearQuery}
              aria-label="Очистить запрос"
            >
              <Close size={14} />
            </button>
          )}
        </div>

        <button type="submit" className="btn btn--primary search-bar__submit">
          Найти
        </button>
      </div>

      <div className="search-bar__filters">
        <div className="search-bar__segmented" role="group" aria-label="Тип контента">
          {TYPE_OPTIONS.map((option) => (
            <button
              key={option.label}
              type="button"
              className={`search-bar__segment${type === option.value ? ' is-active' : ''}`}
              aria-pressed={type === option.value}
              onClick={() => handleTypeSelect(option.value)}
            >
              {option.label}
            </button>
          ))}
        </div>

        <label className="search-bar__year-wrap">
          <span className="search-bar__year-label">Год:</span>
          <input
            type="number"
            className="input search-bar__year"
            min={1900}
            max={MAX_YEAR}
            value={year}
            onChange={(e) => setYear(e.target.value)}
            placeholder="Любой"
            aria-label="Год выхода"
          />
        </label>
      </div>
    </form>
  )
}
