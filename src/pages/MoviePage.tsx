import { useRef, useState, type FocusEvent, type FormEvent } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { EmptyState } from '../components/EmptyState'
import {
  ArrowLeft,
  Award,
  Bookmark,
  BookmarkFilled,
  Eye,
  EyeFilled,
  Film,
  Heart,
  HeartFilled,
  Play,
  Share,
  Star,
} from '../components/Icons'
import { MovieDetailsSkeleton } from '../components/Loader'
import { RatingInput } from '../components/RatingInput'
import { useLibrary } from '../hooks/useLibrary'
import { useMovie } from '../hooks/useMovie'
import { useToast } from '../hooks/useToast'
import { setNote, setRating, toggleList, type ListName } from '../storage/library'
import type { Movie, MovieDetails } from '../types/movie'
import {
  getPosterPlaceholderUrl,
  getPosterUrl,
  getTrailerUrl,
  hasValue,
  pluralizeSeasons,
  typeLabel,
} from '../utils/format'
import './MoviePage.css'

interface ReviewBoxProps {
  movie: Movie
  rating: number | null
  savedNote: string
}

function MovieReviewBox({ movie, rating, savedNote }: ReviewBoxProps) {
  const { showToast } = useToast()
  const [noteDraft, setNoteDraft] = useState(savedNote)
  const submitBtnRef = useRef<HTMLButtonElement | null>(null)

  function handleRatingChange(next: number | null) {
    setRating(movie, next)
    showToast(next !== null ? `Оценка ${next}/10 сохранена` : 'Оценка удалена', 'info')
  }

  function saveNote(showSuccessAlways: boolean) {
    const trimmed = noteDraft.trim()
    if (!showSuccessAlways && trimmed === savedNote) return
    setNote(movie, trimmed)
    showToast(trimmed ? 'Заметка сохранена' : 'Заметка очищена', 'success')
  }

  function handleBlur(e: FocusEvent<HTMLTextAreaElement>) {
    if (e.relatedTarget === submitBtnRef.current) return
    saveNote(false)
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault()
    saveNote(true)
  }

  return (
    <section className="movie-section" aria-labelledby="review-heading">
      <h2 id="review-heading" className="movie-section__title">
        Мой отзыв
      </h2>

      <div className="movie-review__form">
        <span className="movie-review__label">Личная оценка:</span>
        <RatingInput value={rating} onChange={handleRatingChange} />
      </div>

      <form className="movie-review__form" onSubmit={handleSubmit}>
        <label htmlFor="movie-note-input" className="movie-review__label">
          Короткая заметка:
        </label>
        <textarea
          id="movie-note-input"
          className="textarea"
          value={noteDraft}
          onChange={(e) => setNoteDraft(e.target.value)}
          onBlur={handleBlur}
          placeholder="Ваши впечатления, с кем смотрели, любимые моменты..."
          maxLength={600}
        />
        <div className="movie-review__footer">
          <span className="movie-review__hint">
            Сохраняется автоматически при уходе из поля
          </span>
          <button ref={submitBtnRef} type="submit" className="btn btn--primary btn--sm">
            Сохранить
          </button>
        </div>
      </form>
    </section>
  )
}

function getRatingCards(movie: MovieDetails) {
  const cards: { id: string; source: string; value: string; sub?: string; isImdb?: boolean }[] = []

  if (hasValue(movie.imdbRating)) {
    cards.push({
      id: 'imdb',
      source: 'IMDb',
      value: `${movie.imdbRating}/10`,
      sub: hasValue(movie.imdbVotes) ? `${movie.imdbVotes} голосов` : undefined,
      isImdb: true,
    })
  }

  const rt = movie.Ratings?.find((r) => r.Source === 'Rotten Tomatoes')
  if (rt && hasValue(rt.Value)) {
    cards.push({
      id: 'rt',
      source: 'Rotten Tomatoes',
      value: rt.Value,
    })
  }

  const mc = movie.Ratings?.find((r) => r.Source === 'Metacritic')
  if (mc && hasValue(mc.Value)) {
    cards.push({
      id: 'mc',
      source: 'Metacritic',
      value: mc.Value,
    })
  } else if (hasValue(movie.Metascore)) {
    cards.push({
      id: 'mc',
      source: 'Metacritic',
      value: `${movie.Metascore}/100`,
    })
  }

  return cards
}

export function MoviePage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { movie, loading, error } = useMovie(id)
  const { getItem } = useLibrary()
  const { showToast } = useToast()
  const [failedPoster, setFailedPoster] = useState<string | null>(null)

  function handleBack() {
    const historyState = window.history.state as { idx?: number } | null
    if (historyState?.idx && historyState.idx > 0) {
      navigate(-1)
    } else {
      navigate('/')
    }
  }

  const topBar = (
    <div className="movie-page__top-bar">
      <button type="button" className="btn btn--ghost" onClick={handleBack}>
        <ArrowLeft size={18} />
        <span>Назад</span>
      </button>
    </div>
  )

  if (loading) {
    return (
      <div className="movie-page">
        {topBar}
        <MovieDetailsSkeleton />
      </div>
    )
  }

  if (error || !movie) {
    return (
      <div className="movie-page">
        {topBar}
        <EmptyState
          icon={<Film size={28} />}
          title={error ?? 'Фильм не найден'}
          text="Проверьте ссылку или попробуйте найти другой фильм на главной странице."
          action={
            <Link to="/" className="btn btn--primary">
              На главную
            </Link>
          }
        />
      </div>
    )
  }

  const libItem = getItem(movie.imdbID)
  const isFav = libItem?.lists.favorite ?? false
  const isWatchlist = libItem?.lists.watchlist ?? false
  const isWatched = libItem?.lists.watched ?? false

  const posterUrl = getPosterUrl(movie.Poster)
  const displayPoster = failedPoster === posterUrl ? getPosterPlaceholderUrl() : posterUrl
  const genres = hasValue(movie.Genre)
    ? movie.Genre.split(',').map((g) => g.trim()).filter(Boolean)
    : []
  const seasonsLabel = pluralizeSeasons(movie.totalSeasons)
  const ratingCards = getRatingCards(movie)

  const summaryMovie: Movie = {
    imdbID: movie.imdbID,
    Title: movie.Title,
    Year: movie.Year,
    Poster: movie.Poster,
    Type: movie.Type,
  }

  function handleListToggle(list: ListName, addedMsg: string, removedMsg: string) {
    const added = toggleList(summaryMovie, list)
    showToast(added ? addedMsg : removedMsg, added ? 'success' : 'info')
  }

  async function handleShare() {
    if (!movie) return
    const url = window.location.href

    if (typeof navigator.share === 'function') {
      try {
        await navigator.share({
          title: movie.Title,
          text: `${movie.Title} (${movie.Year}) — CineScope`,
          url,
        })
        return
      } catch (err) {
        if (err instanceof DOMException && err.name === 'AbortError') {
          return
        }
      }
    }

    try {
      await navigator.clipboard.writeText(url)
      showToast('Ссылка скопирована', 'success')
    } catch {
      showToast('Не удалось скопировать ссылку', 'error')
    }
  }

  const factItems: { label: string; value: string }[] = [
    { label: 'Режиссёр', value: movie.Director },
    { label: 'Сценаристы', value: movie.Writer },
    { label: 'Актёры', value: movie.Actors },
    { label: 'Премьера', value: movie.Released },
    { label: 'Страна', value: movie.Country },
    { label: 'Язык', value: movie.Language },
    { label: 'Сборы', value: movie.BoxOffice ?? '' },
  ].filter((fact) => hasValue(fact.value))

  return (
    <div className="movie-page">
      {hasValue(movie.Poster) && (
        <div
          className="movie-page__backdrop"
          style={{ backgroundImage: `url(${movie.Poster})` }}
          aria-hidden="true"
        />
      )}

      {topBar}

      <div className="movie-details">
        <div className="movie-details__poster-col">
          <div className="movie-details__poster-frame">
            <img
              src={displayPoster}
              alt={movie.Title}
              className="movie-details__poster"
              onError={() => setFailedPoster(posterUrl)}
            />
          </div>
        </div>

        <div className="movie-details__content">
          <header className="movie-details__header">
            <h1 className="movie-details__title">{movie.Title}</h1>

            <div className="movie-details__meta-badges">
              {hasValue(movie.Year) && <span className="badge">{movie.Year}</span>}
              <span className="badge badge--accent">{typeLabel(movie.Type)}</span>
              {hasValue(movie.Rated) && <span className="badge">{movie.Rated}</span>}
              {hasValue(movie.Runtime) && <span className="badge">{movie.Runtime}</span>}
              {seasonsLabel && <span className="badge">{seasonsLabel}</span>}
            </div>

            {genres.length > 0 && (
              <div className="movie-details__genres" aria-label="Жанры">
                {genres.map((genre) => (
                  <span key={genre} className="movie-details__genre-pill">
                    {genre}
                  </span>
                ))}
              </div>
            )}
          </header>

          {ratingCards.length > 0 && (
            <div className="movie-ratings" aria-label="Рейтинги">
              {ratingCards.map((card) => (
                <div
                  key={card.id}
                  className={`rating-card${card.isImdb ? ' rating-card--imdb' : ''}`}
                >
                  <span className="rating-card__source">{card.source}</span>
                  <span className="rating-card__value">
                    {card.isImdb && <Star size={18} filled />}
                    {card.value}
                  </span>
                  {card.sub && <span className="rating-card__sub">{card.sub}</span>}
                </div>
              ))}
            </div>
          )}

          <div className="movie-actions">
            <div className="movie-actions__group">
              <button
                type="button"
                className={`btn${isFav ? ' is-active' : ''}`}
                aria-pressed={isFav}
                onClick={() =>
                  handleListToggle('favorite', 'Добавлено в избранное', 'Удалено из избранного')
                }
              >
                {isFav ? <HeartFilled size={18} /> : <Heart size={18} />}
                <span>{isFav ? 'В избранном' : 'В избранное'}</span>
              </button>

              <button
                type="button"
                className={`btn${isWatchlist ? ' is-active' : ''}`}
                aria-pressed={isWatchlist}
                onClick={() =>
                  handleListToggle(
                    'watchlist',
                    'Добавлено в «Хочу посмотреть»',
                    'Удалено из «Хочу посмотреть»'
                  )
                }
              >
                {isWatchlist ? <BookmarkFilled size={18} /> : <Bookmark size={18} />}
                <span>Хочу посмотреть</span>
              </button>

              <button
                type="button"
                className={`btn${isWatched ? ' is-active' : ''}`}
                aria-pressed={isWatched}
                onClick={() =>
                  handleListToggle(
                    'watched',
                    'Отмечено как просмотренное',
                    'Убрано из просмотренного'
                  )
                }
              >
                {isWatched ? <EyeFilled size={18} /> : <Eye size={18} />}
                <span>Просмотрено</span>
              </button>
            </div>

            <div className="movie-actions__group">
              <a
                href={getTrailerUrl(movie.Title, movie.Year)}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn--primary"
              >
                <Play size={16} />
                <span>Смотреть трейлер</span>
              </a>

              <button type="button" className="btn" onClick={handleShare}>
                <Share size={17} />
                <span>Поделиться</span>
              </button>
            </div>
          </div>

          {hasValue(movie.Plot) && (
            <section className="movie-section" aria-labelledby="plot-heading">
              <h2 id="plot-heading" className="movie-section__title">
                Сюжет
              </h2>
              <p className="movie-plot">{movie.Plot}</p>
            </section>
          )}

          {(factItems.length > 0 || hasValue(movie.Awards)) && (
            <section className="movie-section" aria-labelledby="facts-heading">
              <h2 id="facts-heading" className="movie-section__title">
                О фильме
              </h2>

              {hasValue(movie.Awards) && (
                <div className="movie-awards">
                  <Award size={19} className="movie-awards__icon" />
                  <span>{movie.Awards}</span>
                </div>
              )}

              {factItems.length > 0 && (
                <dl className="movie-facts">
                  {factItems.map((fact) => (
                    <div key={fact.label} className="movie-fact">
                      <dt>{fact.label}</dt>
                      <dd>{fact.value}</dd>
                    </div>
                  ))}
                </dl>
              )}
            </section>
          )}

          <MovieReviewBox
            key={movie.imdbID}
            movie={summaryMovie}
            rating={libItem?.rating ?? null}
            savedNote={libItem?.note ?? ''}
          />
        </div>
      </div>
    </div>
  )
}
