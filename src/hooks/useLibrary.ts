import { useCallback, useMemo, useSyncExternalStore } from 'react'
import { getSnapshot, subscribe, type LibraryItem, type ListName } from '../storage/library'

export type LibraryCounts = Record<ListName, number>

export function useLibrary() {
  const items = useSyncExternalStore(subscribe, getSnapshot, getSnapshot)

  const itemMap = useMemo(
    () => new Map<string, LibraryItem>(items.map((item) => [item.imdbID, item])),
    [items]
  )

  const counts = useMemo<LibraryCounts>(() => {
    const result: LibraryCounts = {
      favorite: 0,
      watchlist: 0,
      watched: 0,
    }
    for (const item of items) {
      if (item.lists.favorite) result.favorite += 1
      if (item.lists.watchlist) result.watchlist += 1
      if (item.lists.watched) result.watched += 1
    }
    return result
  }, [items])

  const totalInLists = useMemo(
    () =>
      items.filter(
        (item) => item.lists.favorite || item.lists.watchlist || item.lists.watched
      ).length,
    [items]
  )

  const getItem = useCallback(
    (id: string): LibraryItem | undefined => itemMap.get(id),
    [itemMap]
  )

  return {
    items,
    getItem,
    counts,
    totalInLists,
  }
}
