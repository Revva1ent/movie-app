import type { MovieDetails, MovieType, SearchResponse } from '../types/movie'

const BASE_URL = 'https://www.omdbapi.com/'

export interface SearchMoviesParams {
  query: string
  type?: MovieType | ''
  year?: string
  page?: number
}

const ERROR_TRANSLATIONS: Record<string, string> = {
  'Movie not found!': 'Ничего не найдено',
  'Too many results.': 'Слишком много результатов — уточните запрос',
  'Invalid API key!': 'Неверный API-ключ OMDb (проверьте .env.local)',
  'No API key provided.': 'API-ключ OMDb не задан (проверьте .env.local)',
  'Request limit reached!': 'Превышен дневной лимит запросов OMDb',
  'Incorrect IMDb ID.': 'Фильм с таким ID не найден',
}

function translateError(message?: string): string {
  if (!message) return 'Ошибка ответа от OMDb'
  return ERROR_TRANSLATIONS[message] ?? message
}

function getApiKey(): string {
  const key = import.meta.env.VITE_OMDB_APIKEY
  if (!key || typeof key !== 'string' || key.trim() === '') {
    throw new Error('API-ключ OMDb не задан (добавьте VITE_OMDB_APIKEY в .env.local)')
  }
  return key.trim()
}

export function isAbortError(err: unknown): boolean {
  return err instanceof DOMException && err.name === 'AbortError'
}

async function requestOmdb<T extends { Response: string; Error?: string }>(
  params: Record<string, string>,
  signal?: AbortSignal
): Promise<T> {
  const apiKey = getApiKey()
  const searchParams = new URLSearchParams({
    apikey: apiKey,
    ...params,
  })

  let response: Response
  try {
    response = await fetch(`${BASE_URL}?${searchParams.toString()}`, { signal })
  } catch (err) {
    if (isAbortError(err)) throw err
    throw new Error('Ошибка сети. Проверьте подключение')
  }

  let data: T
  try {
    data = (await response.json()) as T
  } catch (err) {
    if (isAbortError(err)) throw err
    if (!response.ok) {
      throw new Error(`Ошибка сервера OMDb (${response.status})`)
    }
    throw new Error('Не удалось обработать ответ сервера')
  }

  if (data.Response === 'False') {
    throw new Error(translateError(data.Error))
  }

  if (!response.ok) {
    throw new Error(`Ошибка сервера OMDb (${response.status})`)
  }

  return data
}

export async function searchMovies(
  { query, type, year, page = 1 }: SearchMoviesParams,
  signal?: AbortSignal
): Promise<SearchResponse> {
  const trimmedQuery = query.trim()
  const params: Record<string, string> = {
    s: trimmedQuery,
    page: String(page),
  }

  if (type) {
    params.type = type
  }
  if (year && year.trim() !== '') {
    params.y = year.trim()
  }

  return requestOmdb<SearchResponse>(params, signal)
}

export async function getMovieById(id: string, signal?: AbortSignal): Promise<MovieDetails> {
  return requestOmdb<MovieDetails>(
    {
      i: id.trim(),
      plot: 'full',
    },
    signal
  )
}
