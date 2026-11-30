export type MovieType = 'movie' | 'series' | 'episode'

export interface Movie {
  imdbID: string
  Title: string
  Year: string
  Poster: string
  Type: MovieType | (string & {})
}

export interface SearchResponse {
  Search?: Movie[]
  totalResults?: string
  Response: 'True' | 'False' | string
  Error?: string
}

export interface Rating {
  Source: string
  Value: string
}

export interface MovieDetails {
  Title: string
  Year: string
  Rated: string
  Released: string
  Runtime: string
  Genre: string
  Director: string
  Writer: string
  Actors: string
  Plot: string
  Language: string
  Country: string
  Awards: string
  Poster: string
  Ratings: Rating[]
  Metascore: string
  imdbRating: string
  imdbVotes: string
  imdbID: string
  Type: MovieType | (string & {})
  BoxOffice?: string
  totalSeasons?: string
  Response: 'True' | 'False' | string
  Error?: string
}
