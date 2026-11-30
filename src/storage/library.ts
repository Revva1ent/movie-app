import type { Movie } from '../types/movie'

export type ListName = 'favorite' | 'watchlist' | 'watched'

export interface LibraryItem {
  imdbID: string
  Title: string
  Year: string
  Poster: string
  Type: string
  lists: Record<ListName, boolean>
  rating: number | null
  note: string
  addedAt: number
  updatedAt: number
}

const STORAGE_KEY = 'cine-library-v1'
const LEGACY_KEY = 'favorite'
const EMPTY_SNAPSHOT: LibraryItem[] = []

const listeners = new Set<() => void>()
let cachedRaw: string | null | undefined = undefined
let cachedSnapshot: LibraryItem[] = EMPTY_SNAPSHOT
let migrated = false
let storageListenerAttached = false

interface LegacyFavorite {
  imdbID?: unknown
  Title?: unknown
  Year?: unknown
  Poster?: unknown
  Type?: unknown
}

function isValidItem(value: unknown): value is LibraryItem {
  if (!value || typeof value !== 'object') return false
  const obj = value as Partial<LibraryItem>
  return (
    typeof obj.imdbID === 'string' &&
    typeof obj.Title === 'string' &&
    typeof obj.Year === 'string' &&
    typeof obj.Poster === 'string' &&
    Boolean(obj.lists && typeof obj.lists === 'object')
  )
}

function normalizeItem(raw: LibraryItem): LibraryItem {
  return {
    imdbID: raw.imdbID,
    Title: raw.Title,
    Year: raw.Year,
    Poster: raw.Poster,
    Type: typeof raw.Type === 'string' && raw.Type ? raw.Type : 'movie',
    lists: {
      favorite: Boolean(raw.lists?.favorite),
      watchlist: Boolean(raw.lists?.watchlist),
      watched: Boolean(raw.lists?.watched),
    },
    rating:
      typeof raw.rating === 'number' && raw.rating >= 1 && raw.rating <= 10
        ? Math.round(raw.rating)
        : null,
    note: typeof raw.note === 'string' ? raw.note : '',
    addedAt: typeof raw.addedAt === 'number' ? raw.addedAt : Date.now(),
    updatedAt: typeof raw.updatedAt === 'number' ? raw.updatedAt : Date.now(),
  }
}

function migrateLegacyFavorites(): void {
  if (migrated) return
  migrated = true

  try {
    const legacyRaw = localStorage.getItem(LEGACY_KEY)
    if (!legacyRaw) return

    const parsed = JSON.parse(legacyRaw) as unknown
    if (!Array.isArray(parsed)) {
      localStorage.removeItem(LEGACY_KEY)
      return
    }

    const currentRaw = localStorage.getItem(STORAGE_KEY)
    let existing: LibraryItem[] = []
    if (currentRaw) {
      try {
        const currentParsed = JSON.parse(currentRaw) as unknown
        if (Array.isArray(currentParsed)) {
          existing = currentParsed.filter(isValidItem).map(normalizeItem)
        }
      } catch {
        existing = []
      }
    }

    const existingMap = new Map(existing.map((item) => [item.imdbID, item]))
    const now = Date.now()

    for (const entry of parsed as LegacyFavorite[]) {
      if (!entry || typeof entry.imdbID !== 'string' || typeof entry.Title !== 'string') {
        continue
      }

      const prev = existingMap.get(entry.imdbID)
      if (prev) {
        existingMap.set(entry.imdbID, {
          ...prev,
          lists: { ...prev.lists, favorite: true },
          updatedAt: now,
        })
      } else {
        existingMap.set(entry.imdbID, {
          imdbID: entry.imdbID,
          Title: entry.Title,
          Year: typeof entry.Year === 'string' ? entry.Year : '',
          Poster: typeof entry.Poster === 'string' ? entry.Poster : 'N/A',
          Type: typeof entry.Type === 'string' && entry.Type ? entry.Type : 'movie',
          lists: { favorite: true, watchlist: false, watched: false },
          rating: null,
          note: '',
          addedAt: now,
          updatedAt: now,
        })
      }
    }

    const merged = Array.from(existingMap.values())
    const serialized = JSON.stringify(merged)
    localStorage.setItem(STORAGE_KEY, serialized)
    localStorage.removeItem(LEGACY_KEY)
    cachedRaw = serialized
    cachedSnapshot = merged
  } catch {
    // Ignore corrupted legacy data
  }
}

function attachStorageListener(): void {
  if (storageListenerAttached || typeof window === 'undefined') return
  storageListenerAttached = true
  window.addEventListener('storage', (event) => {
    if (event.key === null || event.key === STORAGE_KEY) {
      cachedRaw = undefined
      notify()
    }
  })
}

function notify(): void {
  for (const listener of listeners) {
    listener()
  }
}

export function subscribe(listener: () => void): () => void {
  attachStorageListener()
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

export function getSnapshot(): LibraryItem[] {
  migrateLegacyFavorites()
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw === cachedRaw) {
      return cachedSnapshot
    }
    cachedRaw = raw
    if (!raw) {
      cachedSnapshot = EMPTY_SNAPSHOT
      return cachedSnapshot
    }
    const parsed = JSON.parse(raw) as unknown
    if (!Array.isArray(parsed)) {
      cachedSnapshot = EMPTY_SNAPSHOT
      return cachedSnapshot
    }
    cachedSnapshot = parsed.filter(isValidItem).map(normalizeItem)
    return cachedSnapshot
  } catch {
    cachedRaw = null
    cachedSnapshot = EMPTY_SNAPSHOT
    return cachedSnapshot
  }
}

function writeItems(items: LibraryItem[]): void {
  const serialized = JSON.stringify(items)
  cachedRaw = serialized
  cachedSnapshot = items
  try {
    localStorage.setItem(STORAGE_KEY, serialized)
  } catch {
    // Ignore quota errors while keeping in-memory snapshot consistent
  }
  notify()
}

function shouldKeepItem(item: LibraryItem): boolean {
  const inAnyList = item.lists.favorite || item.lists.watchlist || item.lists.watched
  const hasRating = item.rating !== null
  const hasNote = item.note.trim() !== ''
  return inAnyList || hasRating || hasNote
}

function createItemFromMovie(movie: Movie, now: number): LibraryItem {
  return {
    imdbID: movie.imdbID,
    Title: movie.Title,
    Year: movie.Year,
    Poster: movie.Poster,
    Type: movie.Type || 'movie',
    lists: {
      favorite: false,
      watchlist: false,
      watched: false,
    },
    rating: null,
    note: '',
    addedAt: now,
    updatedAt: now,
  }
}

function upsertItem(
  movie: Movie,
  updater: (current: LibraryItem, now: number) => LibraryItem
): void {
  const items = getSnapshot()
  const now = Date.now()
  const index = items.findIndex((item) => item.imdbID === movie.imdbID)

  let nextItems: LibraryItem[]
  if (index === -1) {
    const created = updater(createItemFromMovie(movie, now), now)
    nextItems = shouldKeepItem(created) ? [created, ...items] : items
  } else {
    const current = items[index]
    const updated = updater(
      {
        ...current,
        Title: movie.Title || current.Title,
        Year: movie.Year || current.Year,
        Poster: movie.Poster || current.Poster,
        Type: movie.Type || current.Type,
      },
      now
    )
    if (shouldKeepItem(updated)) {
      nextItems = items.map((item, i) => (i === index ? updated : item))
    } else {
      nextItems = items.filter((item) => item.imdbID !== movie.imdbID)
    }
  }

  writeItems(nextItems)
}

export function toggleList(movie: Movie, list: ListName): boolean {
  const current = getSnapshot().find((item) => item.imdbID === movie.imdbID)
  const nextValue = !(current?.lists[list] ?? false)

  upsertItem(movie, (item, now) => ({
    ...item,
    lists: {
      ...item.lists,
      [list]: nextValue,
    },
    updatedAt: now,
  }))

  return nextValue
}

export function setRating(movie: Movie, rating: number | null): void {
  const normalized =
    rating === null ? null : Math.min(10, Math.max(1, Math.round(rating)))

  upsertItem(movie, (item, now) => ({
    ...item,
    rating: normalized,
    updatedAt: now,
  }))
}

export function setNote(movie: Movie, note: string): void {
  const cleaned = note.trim()

  upsertItem(movie, (item, now) => ({
    ...item,
    note: cleaned,
    updatedAt: now,
  }))
}

export function removeFromList(id: string, list: ListName): void {
  const items = getSnapshot()
  const index = items.findIndex((item) => item.imdbID === id)
  if (index === -1) return

  const now = Date.now()
  const updated: LibraryItem = {
    ...items[index],
    lists: {
      ...items[index].lists,
      [list]: false,
    },
    updatedAt: now,
  }

  const nextItems = shouldKeepItem(updated)
    ? items.map((item, i) => (i === index ? updated : item))
    : items.filter((item) => item.imdbID !== id)

  writeItems(nextItems)
}
