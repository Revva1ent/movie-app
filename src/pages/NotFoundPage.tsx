import { Link } from 'react-router-dom'
import { EmptyState } from '../components/EmptyState'
import { Film } from '../components/Icons'

export function NotFoundPage() {
  return (
    <EmptyState
      icon={<Film size={28} />}
      title="Страница не найдена"
      text="Похоже, такой страницы нет. Вернитесь к поиску фильмов или откройте вашу библиотеку."
      action={
        <Link to="/" className="btn btn--primary">
          На главную
        </Link>
      }
    />
  )
}
