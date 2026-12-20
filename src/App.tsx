import { useEffect } from 'react'
import { RouterProvider } from 'react-router-dom'
import { router } from '@/routes'
import { useThemeStore, applyTheme } from '@/store/useThemeStore'

export default function App() {
  const theme = useThemeStore((s) => s.theme)
  useEffect(() => { applyTheme(theme) }, [theme])
  return <RouterProvider router={router} />
}
