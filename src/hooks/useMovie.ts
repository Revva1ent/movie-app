import { useEffect, useState } from 'react'
import { getMovieById, isAbortError } from '../api/omdb'
import type { MovieDetails } from '../types/movie'

interface MovieState {
  id: string
  data: MovieDetails | null
  error: string | null
}

export function useMovie(id: string | undefined) {
  const normalizedId = id?.trim() ?? ''
  const [state, setState] = useState<MovieState>({
    id: '',
    data: null,
    error: null,
  })

  useEffect(() => {
    if (!normalizedId) return

    const controller = new AbortController()

    getMovieById(normalizedId, controller.signal)
      .then((data) => {
        if (controller.signal.aborted) return
        setState({ id: normalizedId, data, error: null })
      })
      .catch((err: unknown) => {
        if (controller.signal.aborted || isAbortError(err)) return
        const message = err instanceof Error ? err.message : 'Не удалось загрузить фильм'
        setState({ id: normalizedId, data: null, error: message })
      })

    return () => {
      controller.abort()
    }
  }, [normalizedId])

  if (!normalizedId) {
    return {
      movie: null,
      loading: false,
      error: 'ID фильма не указан',
    }
  }

  const isCurrent = state.id === normalizedId

  return {
    movie: isCurrent ? state.data : null,
    loading: !isCurrent,
    error: isCurrent ? state.error : null,
  }
}
