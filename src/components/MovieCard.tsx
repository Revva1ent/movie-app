import { useState, type CSSProperties, type MouseEvent, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { useLibrary } from '../hooks/useLibrary'
import { useToast } from '../hooks/useToast'
import { toggleList } from '../storage/library'
import type { Movie } from '../types/movie'
import {
  getPosterPlaceholderUrl,
  getPosterUrl,
  hasValue,
  typeLabel,
} from '../utils/format'
import { Heart, HeartFilled, Star } from './Icons'
import './MovieCard.css'

interface MovieCardProps {
  movie: Movie
  index?: number
  children?: ReactNode
}

export function MovieCard({ movie, index = 0, children }: MovieCardProps) {
  const { getItem } = useLibrary()
  const { showToast } = useToast()
  const [failedPoster, setFailedPoster] = useState<string | null>(null)
  const [popping, setPopping] = useState(false)

  const item = getItem(movie.imdbID)
  const isFav = item?.lists.favorite ?? false
  const userRating = item?.rating ?? null
  const posterUrl = getPosterUrl(movie.Poster)
  const displayPoster = failedPoster === posterUrl ? getPosterPlaceholderUrl() : posterUrl

  function handleToggleFav(e: MouseEvent<HTMLButtonElement>) {
    e.preventDefault()
    e.stopPropagation()
    const added = toggleList(movie, 'favorite')
    setPopping(true)
    showToast(
      added ? 'Добавлено в избранное' : 'Удалено из избранного',
      added ? 'success' : 'info'
    )
  }

  return (
    <article
      className="movie-card animate-card"
      style={{ '--i': index } as CSSProperties}
    >
      <div className="movie-card__poster-wrap">
        <Link
          to={`/movie/${movie.imdbID}`}
          className="movie-card__poster-link"
          aria-label={`Открыть страницу фильма ${movie.Title}`}
        >
          <img
            src={displayPoster}
            alt={movie.Title}
            loading="lazy"
            className="movie-card__poster"
            onError={() => setFailedPoster(posterUrl)}
          />
          <span className="movie-card__overlay" aria-hidden="true" />
        </Link>

        <button
          type="button"
          className={`movie-card__fav-btn${isFav ? ' is-active' : ''}${popping ? ' animate-pop' : ''}`}
          onClick={handleToggleFav}
          onAnimationEnd={() => setPopping(false)}
          aria-label={isFav ? 'Убрать из избранного' : 'Добавить в избранное'}
          aria-pressed={isFav}
          title={isFav ? 'Убрать из избранного' : 'В избранное'}
        >
          {isFav ? <HeartFilled size={18} /> : <Heart size={18} />}
        </button>

        {userRating !== null && (
          <span className="movie-card__user-rating" title="Ваша оценка">
            <Star size={12} filled />
            {userRating}
          </span>
        )}
      </div>

      <div className="movie-card__body">
        <Link to={`/movie/${movie.imdbID}`} className="movie-card__title">
          {movie.Title}
        </Link>

        <div className="movie-card__meta">
          <span className="movie-card__year">
            {hasValue(movie.Year) ? movie.Year : '—'}
          </span>
          <span className="badge">{typeLabel(movie.Type)}</span>
        </div>
      </div>

      {children && <div className="movie-card__extra">{children}</div>}
    </article>
  )
}
