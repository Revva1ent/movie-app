import { useMemo } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { EmptyState } from '../components/EmptyState'
import { Search, Shuffle } from '../components/Icons'
import { SkeletonGrid, Spinner } from '../components/Loader'
import { MovieCard } from '../components/MovieCard'
import { MovieGrid } from '../components/MovieGrid'
import { SearchBar, type SearchSubmitParams } from '../components/SearchBar'
import { COLLECTIONS, getRandomMovieId, type CollectionPreset } from '../data/curated'
import { useLibrary } from '../hooks/useLibrary'
import { useMovieSearch } from '../hooks/useMovieSearch'
import type { MovieType } from '../types/movie'
import { typeLabel } from '../utils/format'
import './HomePage.css'

function parseTypeParam(raw: string | null): MovieType | '' {
  if (raw === 'movie' || raw === 'series') return raw
  return ''
}

export function HomePage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const navigate = useNavigate()
  const { items: libraryItems } = useLibrary()

  const q = searchParams.get('q') ?? ''
  const type = parseTypeParam(searchParams.get('type'))
  const year = searchParams.get('y') ?? ''
  const hasQuery = q.trim().length > 0

  const {
    items,
    total,
    loading,
    loadingMore,
    error,
    loadMoreError,
    hasMore,
    loadMore,
  } = useMovieSearch(q, type, year)

  const recentLibrary = useMemo(() => {
    return [...libraryItems]
      .sort((a, b) => b.addedAt - a.addedAt)
      .slice(0, 6)
  }, [libraryItems])

  function applySearch({ q: nextQ, type: nextType, year: nextYear }: SearchSubmitParams) {
    const nextParams = new URLSearchParams()
    if (nextQ.trim()) nextParams.set('q', nextQ.trim())
    if (nextType) nextParams.set('type', nextType)
    if (nextYear.trim()) nextParams.set('y', nextYear.trim())
    setSearchParams(nextParams)
  }

  function handleReset() {
    setSearchParams({})
  }

  function handleCollectionClick(collection: CollectionPreset) {
    applySearch({
      q: collection.query,
      type: collection.type ?? '',
      year: collection.year ?? '',
    })
  }

  function handleRandomMovie() {
    const id = getRandomMovieId()
    navigate(`/movie/${id}`)
  }

  const searchKey = `${q}|${type}|${year}`

  if (!hasQuery) {
    return (
      <div className="home-page">
        <section className="home-hero">
          <span className="home-hero__eyebrow">🎬 Каталог OMDb + ваш кинодневник</span>
          <h1 className="home-hero__title">Найдите фильм на вечер</h1>
          <p className="home-hero__subtitle">
            Ищите фильмы и сериалы по названию, году или формату, оценивайте
            просмотренное и собирайте личную коллекцию.
          </p>

          <div className="home-hero__search">
            <SearchBar
              key={searchKey}
              initialQuery={q}
              initialType={type}
              initialYear={year}
              onSubmit={applySearch}
              onClear={handleReset}
            />
          </div>

          <div className="home-hero__random">
            <button
              type="button"
              className="btn btn--primary btn--lg"
              onClick={handleRandomMovie}
            >
              <Shuffle size={18} />
              <span>🎲 Случайный фильм на вечер</span>
            </button>
            <p className="home-hero__random-hint">
              Не знаете, что посмотреть? Откроем проверенную классику или хит.
            </p>
          </div>
        </section>

        <section className="home-section" aria-labelledby="collections-heading">
          <div className="home-section__header">
            <h2 id="collections-heading" className="home-section__title">
              Подборки для вдохновения
            </h2>
          </div>

          <div className="collections-grid">
            {COLLECTIONS.map((col) => (
              <button
                key={col.title}
                type="button"
                className="collection-card"
                onClick={() => handleCollectionClick(col)}
              >
                <span className="collection-card__emoji" aria-hidden="true">
                  {col.emoji}
                </span>
                <span className="collection-card__info">
                  <span className="collection-card__title">{col.title}</span>
                  <span className="collection-card__meta">
                    {col.type ? typeLabel(col.type) : 'Фильмы и сериалы'}
                  </span>
                </span>
              </button>
            ))}
          </div>
        </section>

        {recentLibrary.length > 0 && (
          <section className="home-section" aria-labelledby="recent-library-heading">
            <div className="home-section__header">
              <h2 id="recent-library-heading" className="home-section__title">
                Недавно добавлено в библиотеку
              </h2>
              <Link to="/library" className="home-section__link">
                Открыть всю библиотеку →
              </Link>
            </div>

            <MovieGrid>
              {recentLibrary.map((movie, idx) => (
                <MovieCard key={movie.imdbID} movie={movie} index={idx} />
              ))}
            </MovieGrid>
          </section>
        )}
      </div>
    )
  }

  return (
    <div className="home-page">
      <section className="home-results-header">
        <SearchBar
          key={searchKey}
          initialQuery={q}
          initialType={type}
          initialYear={year}
          onSubmit={applySearch}
          onClear={handleReset}
        />

        <div className="home-results-bar">
          <p className="home-results-bar__count">
            {loading ? (
              <>Ищем «<strong>{q}</strong>»...</>
            ) : error ? (
              <>Запрос: «<strong>{q}</strong>»</>
            ) : (
              <>
                Найдено: <strong>{total}</strong> по запросу «<strong>{q}</strong>»
              </>
            )}
          </p>

          <button type="button" className="btn btn--ghost btn--sm" onClick={handleReset}>
            На стартовый экран
          </button>
        </div>
      </section>

      {loading && <SkeletonGrid count={10} />}

      {!loading && error && (
        <EmptyState
          icon={<Search size={26} />}
          title={error}
          text="Попробуйте изменить запрос, убрать фильтр по году или переключить тип контента."
          action={
            <button type="button" className="btn btn--primary" onClick={handleReset}>
              Сбросить поиск
            </button>
          }
        />
      )}

      {!loading && !error && items.length > 0 && (
        <>
          <MovieGrid>
            {items.map((movie, idx) => (
              <MovieCard key={movie.imdbID} movie={movie} index={idx} />
            ))}
          </MovieGrid>

          <div className="home-pagination">
            {loadMoreError && (
              <p className="home-pagination__error" role="alert">
                {loadMoreError}
              </p>
            )}

            {hasMore && (
              <button
                type="button"
                className="btn btn--lg"
                onClick={loadMore}
                disabled={loadingMore}
              >
                {loadingMore ? (
                  <>
                    <Spinner size={18} />
                    <span>Загружаем ещё...</span>
                  </>
                ) : (
                  <span>Показать ещё</span>
                )}
              </button>
            )}

            <p className="home-pagination__info">
              Показано {items.length} из {total}
            </p>
          </div>
        </>
      )}
    </div>
  )
}
