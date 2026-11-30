import './MovieGrid.css'
import './Loader.css'

interface SkeletonGridProps {
  count?: number
}

export function SkeletonGrid({ count = 10 }: SkeletonGridProps) {
  return (
    <div className="movies-grid" aria-label="Загрузка фильмов">
      {Array.from({ length: count }, (_, idx) => (
        <div key={idx} className="skeleton-card" aria-hidden="true">
          <div className="skeleton-card__poster shimmer" />
          <div className="skeleton-card__body">
            <div className="skeleton-line skeleton-line--title shimmer" />
            <div className="skeleton-line skeleton-line--meta shimmer" />
          </div>
        </div>
      ))}
    </div>
  )
}

interface SpinnerProps {
  size?: number
  className?: string
  label?: string
}

export function Spinner({ size = 18, className = '', label = 'Загрузка' }: SpinnerProps) {
  return (
    <span
      className={`spinner spin ${className}`.trim()}
      style={{ width: size, height: size }}
      role="status"
      aria-label={label}
    />
  )
}

export function MovieDetailsSkeleton() {
  return (
    <div className="movie-skeleton" aria-label="Загрузка информации о фильме">
      <div className="movie-skeleton__poster shimmer" />
      <div className="movie-skeleton__info">
        <div className="movie-skeleton__title shimmer" />
        <div className="movie-skeleton__badges shimmer" />
        <div className="movie-skeleton__ratings">
          <div className="movie-skeleton__rating-box shimmer" />
          <div className="movie-skeleton__rating-box shimmer" />
        </div>
        <div className="movie-skeleton__plot shimmer" />
      </div>
    </div>
  )
}
