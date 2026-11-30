import type { MovieType } from '../types/movie'

export interface CollectionPreset {
  title: string
  emoji: string
  query: string
  type?: MovieType
  year?: string
}

export const COLLECTIONS: CollectionPreset[] = [
  { title: 'Звёздные войны', emoji: '🌌', query: 'star wars' },
  { title: 'Marvel', emoji: '🦸', query: 'avengers' },
  { title: 'Гарри Поттер', emoji: '⚡', query: 'harry potter' },
  { title: 'Пиксар', emoji: '🧸', query: 'toy story' },
  { title: 'Матрица', emoji: '🕶️', query: 'matrix', type: 'movie' },
  { title: 'Бэтмен', emoji: '🦇', query: 'batman', type: 'movie' },
  { title: 'Сериалы-хиты', emoji: '📺', query: 'game of thrones', type: 'series' },
  { title: 'Властелин колец', emoji: '💍', query: 'lord of the rings', type: 'movie' },
]

export const RANDOM_POOL: string[] = [
  'tt0111161',
  'tt0068646',
  'tt0468569',
  'tt0110912',
  'tt0137523',
  'tt0109830',
  'tt1375666',
  'tt0133093',
  'tt0816692',
  'tt0120737',
  'tt0167260',
  'tt0114369',
  'tt0102926',
  'tt0245429',
  'tt0317248',
  'tt0120815',
  'tt0172495',
  'tt0482571',
  'tt0407887',
  'tt0110413',
  'tt6751668',
  'tt0088763',
  'tt0076759',
  'tt0080684',
  'tt0209144',
  'tt0361748',
  'tt1853728',
  'tt0993846',
  'tt2582802',
  'tt0114814',
  'tt0047478',
  'tt0034583',
  'tt0081505',
  'tt0083658',
  'tt1856101',
  'tt0078748',
  'tt0103064',
  'tt1160419',
  'tt0434409',
  'tt0338013',
  'tt0211915',
  'tt0119698',
  'tt0910970',
  'tt0114709',
]

export function getRandomMovieId(): string {
  const index = Math.floor(Math.random() * RANDOM_POOL.length)
  return RANDOM_POOL[index]
}
