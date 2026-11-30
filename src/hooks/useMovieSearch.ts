import { useCallback, useEffect, useRef, useState } from 'react'
import { isAbortError, searchMovies } from '../api/omdb'
import type { Movie, MovieType } from '../types/movie'

interface SearchState {
  key: string
  items: Movie[]
  total: number
  page: number
  error: string | null
  exhausted: boolean
}

interface LoadMoreErrorState {
  key: string
  message: string
}

function deduplicateMovies(list: Movie[]): Movie[] {
  const seen = new Set<string>()
  const result: Movie[] = []
  for (const movie of list) {
    if (!seen.has(movie.imdbID)) {
      seen.add(movie.imdbID)
      result.push(movie)
    }
  }
  return result
}

export function useMovieSearch(query: string, type: MovieType | '', year: string) {
  const trimmedQuery = query.trim()
  const key = `${trimmedQuery}|${type}|${year}`

  const [state, setState] = useState<SearchState>({
    key: '',
    items: [],
    total: 0,
    page: 1,
    error: null,
    exhausted: false,
  })
  const [loadingMoreKey, setLoadingMoreKey] = useState<string | null>(null)
  const [loadMoreErrorState, setLoadMoreErrorState] = useState<LoadMoreErrorState | null>(null)
  const loadMoreControllerRef = useRef<AbortController | null>(null)

  useEffect(() => {
    if (!trimmedQuery) {
      return
    }

    const controller = new AbortController()

    searchMovies(
      {
        query: trimmedQuery,
        type,
        year,
        page: 1,
      },
      controller.signal
    )
      .then((data) => {
        if (controller.signal.aborted) return
        const items = deduplicateMovies(data.Search ?? [])
        const total = Number.parseInt(data.totalResults ?? '', 10) || items.length
        setState({
          key,
          items,
          total,
          page: 1,
          error: null,
          exhausted: items.length === 0,
        })
      })
      .catch((err: unknown) => {
        if (controller.signal.aborted || isAbortError(err)) return
        const message = err instanceof Error ? err.message : 'Ошибка поиска'
        setState({
          key,
          items: [],
          total: 0,
          page: 1,
          error: message,
          exhausted: true,
        })
      })

    return () => {
      controller.abort()
      loadMoreControllerRef.current?.abort()
    }
  }, [key, trimmedQuery, type, year])

  const hasQuery = trimmedQuery.length > 0
  const isCurrent = hasQuery && state.key === key
  const loading = hasQuery && !isCurrent
  const items = isCurrent ? state.items : []
  const total = isCurrent ? state.total : 0
  const error = isCurrent ? state.error : null
  const loadingMore = isCurrent && loadingMoreKey === key
  const hasMore = isCurrent && !state.exhausted && state.items.length < state.total
  const loadMoreError =
    isCurrent && loadMoreErrorState?.key === key ? loadMoreErrorState.message : null

  const loadMore = useCallback(() => {
    if (!hasQuery || !isCurrent || loadingMore || !hasMore) return

    loadMoreControllerRef.current?.abort()
    const controller = new AbortController()
    loadMoreControllerRef.current = controller

    const nextPage = state.page + 1
    const requestKey = key
    setLoadingMoreKey(requestKey)
    setLoadMoreErrorState(null)

    searchMovies(
      {
        query: trimmedQuery,
        type,
        year,
        page: nextPage,
      },
      controller.signal
    )
      .then((data) => {
        if (controller.signal.aborted) return
        const incoming = data.Search ?? []
        setState((prev) => {
          if (prev.key !== requestKey) return prev
          const merged = deduplicateMovies([...prev.items, ...incoming])
          const addedNew = merged.length > prev.items.length
          const totalCount = Number.parseInt(data.totalResults ?? '', 10) || prev.total
          return {
            ...prev,
            items: merged,
            total: totalCount,
            page: nextPage,
            exhausted: !addedNew || incoming.length === 0,
          }
        })
      })
      .catch((err: unknown) => {
        if (controller.signal.aborted || isAbortError(err)) return
        const message = err instanceof Error ? err.message : 'Не удалось загрузить ещё'
        setLoadMoreErrorState({ key: requestKey, message })
      })
      .finally(() => {
        setLoadingMoreKey((prev) => (prev === requestKey ? null : prev))
      })
  }, [hasMore, hasQuery, isCurrent, key, loadingMore, state.page, trimmedQuery, type, year])

  return {
    items,
    total,
    loading,
    loadingMore,
    error,
    loadMoreError,
    hasMore,
    loadMore,
  }
}
