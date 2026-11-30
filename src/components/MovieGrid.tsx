import type { ReactNode } from 'react'
import './MovieGrid.css'

interface MovieGridProps {
  children: ReactNode
}

export function MovieGrid({ children }: MovieGridProps) {
  return <div className="movies-grid">{children}</div>
}
