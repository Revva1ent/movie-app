import { useEffect } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import { Navbar } from './Navbar'
import './Layout.css'

function ScrollToTop() {
  const { pathname } = useLocation()

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])

  return null
}

export function Layout() {
  return (
    <div className="layout">
      <ScrollToTop />
      <Navbar />
      <main className="layout__main container">
        <Outlet />
      </main>
      <footer className="layout__footer">
        <div className="container layout__footer-inner">
          <span>CineScope</span>
          <span>Данные: OMDb API</span>
        </div>
      </footer>
    </div>
  )
}
