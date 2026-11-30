const POSTER_PLACEHOLDER = '/poster-placeholder.svg'

export function hasValue(value?: string | null): value is string {
  if (!value) return false
  const trimmed = value.trim()
  return trimmed !== '' && trimmed !== 'N/A'
}

export function getPosterUrl(poster?: string | null): string {
  return hasValue(poster) ? poster : POSTER_PLACEHOLDER
}

export function getPosterPlaceholderUrl(): string {
  return POSTER_PLACEHOLDER
}

const TYPE_LABELS: Record<string, string> = {
  movie: 'Фильм',
  series: 'Сериал',
  episode: 'Эпизод',
  game: 'Игра',
}

export function typeLabel(type?: string): string {
  if (!type) return 'Фильм'
  return TYPE_LABELS[type.toLowerCase()] ?? type
}

export function getTrailerUrl(title: string, year?: string): string {
  const query = [title, hasValue(year) ? year : '', 'trailer'].filter(Boolean).join(' ')
  return `https://www.youtube.com/results?search_query=${encodeURIComponent(query)}`
}

export function pluralizeSeasons(countRaw?: string): string | null {
  if (!hasValue(countRaw)) return null
  const num = Number.parseInt(countRaw, 10)
  if (!Number.isFinite(num) || num <= 0) return null
  const mod10 = num % 10
  const mod100 = num % 100
  if (mod10 === 1 && mod100 !== 11) return `${num} сезон`
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return `${num} сезона`
  return `${num} сезонов`
}
