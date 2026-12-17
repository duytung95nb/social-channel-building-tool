import { useEffect, useState } from 'react'
import type { MeResult } from '../../shared/operations'
import './App.css'

export function App() {
  const [productName, setProductName] = useState<MeResult['productName']>('')

  useEffect(() => {
    let cancelled = false
    void window.studio.me().then((me) => {
      if (cancelled) return
      document.title = me.productName
      setProductName(me.productName)
    })
    return () => {
      cancelled = true
    }
  }, [])

  return (
    <main>
      <h1>{productName}</h1>
    </main>
  )
}
