'use client'
import { createContext, useContext, useEffect, useState } from 'react'
import { usePathname } from 'next/navigation'

const ThemeContext = createContext()

export function ThemeProvider({ children }) {
  const [currentTheme, setCurrentTheme] = useState('dark')
  const pathname = usePathname()

  useEffect(() => {
    const savedTheme = localStorage.getItem('app_theme') || 'dark'
    setCurrentTheme(savedTheme)
    
    // Only apply saved theme if NOT on the landing page
    if (pathname === '/') {
      applyTheme('dark')
    } else {
      applyTheme(savedTheme)
    }
  }, [pathname])

  // Mouse tracking for background spotlight effect
  useEffect(() => {
    const handleMouseMove = (e) => {
      document.documentElement.style.setProperty('--mouse-x', `${e.clientX}px`)
      document.documentElement.style.setProperty('--mouse-y', `${e.clientY}px`)
    }
    window.addEventListener('mousemove', handleMouseMove)
    return () => window.removeEventListener('mousemove', handleMouseMove)
  }, [])

  const applyTheme = (theme) => {
    // Remove existing theme classes
    document.body.classList.forEach(className => {
      if (className.startsWith('theme-')) {
        document.body.classList.remove(className)
      }
    })
    // Add new theme class
    document.body.classList.add('theme-' + theme)
    document.body.classList.add('theme-transition')
    setTimeout(() => document.body.classList.remove('theme-transition'), 500)
  }

  const changeTheme = (theme) => {
    setCurrentTheme(theme)
    // Only apply if not on landing page
    if (pathname !== '/') {
      applyTheme(theme)
    }
    localStorage.setItem('app_theme', theme)
  }

  return (
    <ThemeContext.Provider value={{ currentTheme, changeTheme }}>
      <div className="neural-bg" />
      <div className="neural-glow" />
      {children}
    </ThemeContext.Provider>
  )
}

export const useTheme = () => useContext(ThemeContext)