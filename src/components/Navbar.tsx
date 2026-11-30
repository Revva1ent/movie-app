import { Link, NavLink } from 'react-router-dom'
import { useLibrary } from '../hooks/useLibrary'
import { useTheme } from '../hooks/useTheme'
import { Bookmark, Film, Moon, Search, Sun } from './Icons'
import './Navbar.css'

export function Navbar() {
  const { totalInLists } = useLibrary()
  const { theme, toggleTheme } = useTheme()

  return (
    <header className="navbar">
      <div className="container navbar__inner">
        <Link to="/" className="navbar__brand">
          <span className="navbar__logo">
            <Film size={20} />
          </span>
          <span className="navbar__brand-text">CineScope</span>
        </Link>

        <div className="navbar__actions">
          <nav className="navbar__nav" aria-label="Основная навигация">
            <NavLink
              to="/"
              end
              aria-label="Поиск"
              className={({ isActive }) =>
                `navbar__link${isActive ? ' is-active' : ''}`
              }
            >
              <Search size={18} />
              <span className="navbar__link-text">Поиск</span>
            </NavLink>

            <NavLink
              to="/library"
              aria-label={`Библиотека (${totalInLists})`}
              className={({ isActive }) =>
                `navbar__link${isActive ? ' is-active' : ''}`
              }
            >
              <Bookmark size={18} />
              <span className="navbar__link-text">Библиотека</span>
              <span
                className={`navbar__badge${totalInLists > 0 ? ' has-items' : ''}`}
              >
                {totalInLists}
              </span>
            </NavLink>
          </nav>

          <button
            type="button"
            className="btn btn--ghost btn--icon"
            onClick={toggleTheme}
            aria-label={
              theme === 'dark' ? 'Включить светлую тему' : 'Включить тёмную тему'
            }
            title={theme === 'dark' ? 'Светлая тема' : 'Тёмная тема'}
          >
            {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
          </button>
        </div>
      </div>
    </header>
  )
}
