import { useEffect, useState } from 'react'
import type { MeResult } from '../../shared/operations'
import './App.css'

export function App() {
  const [title, setTitle] = useState<MeResult['title']>('')

  useEffect(() => {
    let cancelled = false
    void window.studio.me().then((me) => {
      if (cancelled) return
      document.title = me.title
      setTitle(me.title)
    })
    return () => {
      cancelled = true
    }
  }, [])

  return (
    <main>
      <h1>{title}</h1>
    </main>
  )
}
