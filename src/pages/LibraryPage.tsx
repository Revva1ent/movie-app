import { useMemo, useState, type FormEvent } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { EmptyState } from '../components/EmptyState'
import {
  Bookmark,
  Close,
  Eye,
  Heart,
  Note,
  Search,
  Trash,
} from '../components/Icons'
import { MovieCard } from '../components/MovieCard'
import { MovieGrid } from '../components/MovieGrid'
import { RatingInput } from '../components/RatingInput'
import { useLibrary } from '../hooks/useLibrary'
import { useToast } from '../hooks/useToast'
import {
  removeFromList,
  setNote,
  setRating,
  type LibraryItem,
  type ListName,
} from '../storage/library'
import './LibraryPage.css'

type SortOption = 'newest' | 'oldest' | 'title' | 'year' | 'rating'

const TABS: {
  id: ListName
  label: string
  emptyTitle: string
  emptyText: string
}[] = [
  {
    id: 'favorite',
    label: 'Избранное',
    emptyTitle: 'В избранном пока пусто',
    emptyText: 'Нажмите на сердечко на карточке или на странице фильма, чтобы сохранить любимые картины.',
  },
  {
    id: 'watchlist',
    label: 'Хочу посмотреть',
    emptyTitle: 'Список «Хочу посмотреть» пуст',
    emptyText: 'Добавляйте сюда фильмы и сериалы, которые планируете посмотреть на выходных.',
  },
  {
    id: 'watched',
    label: 'Просмотрено',
    emptyTitle: 'Нет просмотренных фильмов',
    emptyText: 'Отмечайте просмотренные фильмы, ставьте им оценки и записывайте впечатления.',
  },
]

function parseTab(raw: string | null): ListName {
  if (raw === 'watchlist' || raw === 'watched' || raw === 'favorite') {
    return raw
  }
  return 'favorite'
}

function parseStartYear(yearStr: string): number {
  const match = /\d{4}/.exec(yearStr)
  return match ? Number.parseInt(match[0], 10) : 0
}

interface LibraryCardNoteProps {
  item: LibraryItem
}

function LibraryCardNote({ item }: LibraryCardNoteProps) {
  const { showToast } = useToast()
  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState(item.note)

  function handleOpenEdit() {
    setDraft(item.note)
    setEditing(true)
  }

  function handleSave(e: FormEvent) {
    e.preventDefault()
    setNote(item, draft)
    setEditing(false)
    showToast(draft.trim() ? 'Заметка сохранена' : 'Заметка удалена', 'success')
  }

  if (editing) {
    return (
      <form className="library-card__note-editor" onSubmit={handleSave}>
        <textarea
          className="textarea library-card__textarea"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          placeholder="Короткая заметка..."
          maxLength={600}
          aria-label="Текст заметки"
          autoFocus
        />
        <div className="library-card__note-actions">
          <button type="submit" className="btn btn--primary btn--sm">
            Сохранить
          </button>
          <button
            type="button"
            className="btn btn--ghost btn--sm"
            onClick={() => setEditing(false)}
          >
            Отмена
          </button>
        </div>
      </form>
    )
  }

  return (
    <div className="library-card__note-box">
      <div className="library-card__note-preview">
        <p className={`library-card__note-text${item.note ? '' : ' is-empty'}`}>
          {item.note || 'Без заметки'}
        </p>
        <button
          type="button"
          className="library-card__edit-btn"
          onClick={handleOpenEdit}
          aria-label="Редактировать заметку"
          title="Редактировать заметку"
        >
          <Note size={14} />
        </button>
      </div>
    </div>
  )
}

export function LibraryPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const { items, counts } = useLibrary()
  const { showToast } = useToast()

  const activeTab = parseTab(searchParams.get('tab'))
  const [filterText, setFilterText] = useState('')
  const [sortBy, setSortBy] = useState<SortOption>('newest')

  const tabItems = useMemo(
    () => items.filter((item) => item.lists[activeTab]),
    [items, activeTab]
  )

  const visibleItems = useMemo(() => {
    const query = filterText.trim().toLowerCase()
    const filtered = query
      ? tabItems.filter((item) => item.Title.toLowerCase().includes(query))
      : tabItems

    const sorted = [...filtered]
    sorted.sort((a, b) => {
      switch (sortBy) {
        case 'oldest':
          return a.addedAt - b.addedAt
        case 'title':
          return a.Title.localeCompare(b.Title, 'ru')
        case 'year':
          return parseStartYear(b.Year) - parseStartYear(a.Year)
        case 'rating':
          return (b.rating ?? -1) - (a.rating ?? -1)
        case 'newest':
        default:
          return b.addedAt - a.addedAt
      }
    })
    return sorted
  }, [tabItems, filterText, sortBy])

  const currentTabInfo = TABS.find((t) => t.id === activeTab) ?? TABS[0]

  function handleTabChange(tab: ListName) {
    setSearchParams({ tab })
  }

  function handleRemove(item: LibraryItem) {
    removeFromList(item.imdbID, activeTab)
    showToast(`Удалено из «${currentTabInfo.label}»`, 'info')
  }

  function getTabIcon(tab: ListName) {
    switch (tab) {
      case 'favorite':
        return <Heart size={16} />
      case 'watchlist':
        return <Bookmark size={16} />
      case 'watched':
        return <Eye size={16} />
    }
  }

  return (
    <div className="library-page">
      <header className="library-header">
        <h1 className="library-header__title">Моя библиотека</h1>

        <div className="library-tabs" role="tablist" aria-label="Разделы библиотеки">
          {TABS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={activeTab === tab.id}
              className={`library-tab${activeTab === tab.id ? ' is-active' : ''}`}
              onClick={() => handleTabChange(tab.id)}
            >
              {getTabIcon(tab.id)}
              <span>{tab.label}</span>
              <span className="library-tab__count">{counts[tab.id]}</span>
            </button>
          ))}
        </div>

        {tabItems.length > 0 && (
          <div className="library-toolbar">
            <div className="library-toolbar__search">
              <Search size={16} className="library-toolbar__search-icon" />
              <input
                type="text"
                className="input library-toolbar__input"
                value={filterText}
                onChange={(e) => setFilterText(e.target.value)}
                placeholder="Поиск по коллекции..."
                aria-label="Поиск по коллекции"
              />
              {filterText && (
                <button
                  type="button"
                  className="library-toolbar__clear"
                  onClick={() => setFilterText('')}
                  aria-label="Очистить фильтр"
                >
                  <Close size={13} />
                </button>
              )}
            </div>

            <label className="library-toolbar__sort">
              <span className="library-toolbar__sort-label">Сортировка:</span>
              <select
                className="select library-toolbar__select"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortOption)}
              >
                <option value="newest">Недавно добавленные</option>
                <option value="oldest">Сначала старые</option>
                <option value="title">По названию А–Я</option>
                <option value="year">По году</option>
                <option value="rating">По моей оценке</option>
              </select>
            </label>
          </div>
        )}
      </header>

      {tabItems.length === 0 ? (
        <EmptyState
          icon={getTabIcon(activeTab)}
          title={currentTabInfo.emptyTitle}
          text={currentTabInfo.emptyText}
          action={
            <Link to="/" className="btn btn--primary">
              Найти фильмы
            </Link>
          }
        />
      ) : visibleItems.length === 0 ? (
        <EmptyState
          icon={<Search size={24} />}
          title="Ничего не найдено по фильтру"
          text={`В разделе «${currentTabInfo.label}» нет фильмов с названием «${filterText}».`}
          action={
            <button
              type="button"
              className="btn btn--primary"
              onClick={() => setFilterText('')}
            >
              Сбросить фильтр
            </button>
          }
        />
      ) : (
        <MovieGrid>
          {visibleItems.map((item, idx) => (
            <MovieCard key={item.imdbID} movie={item} index={idx}>
              <RatingInput
                compact
                value={item.rating}
                onChange={(nextRating) => {
                  setRating(item, nextRating)
                  showToast(
                    nextRating !== null
                      ? `Оценка ${nextRating}/10 сохранена`
                      : 'Оценка удалена',
                    'info'
                  )
                }}
              />

              <LibraryCardNote key={`${item.imdbID}:${item.note}`} item={item} />

              <button
                type="button"
                className="btn btn--danger btn--sm library-card__remove"
                onClick={() => handleRemove(item)}
              >
                <Trash size={14} />
                <span>Убрать из списка</span>
              </button>
            </MovieCard>
          ))}
        </MovieGrid>
      )}
    </div>
  )
}
