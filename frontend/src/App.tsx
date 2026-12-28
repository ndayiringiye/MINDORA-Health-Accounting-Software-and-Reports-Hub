import { useEffect, useState } from 'react'

export default function App() {
  const [api, setApi] = useState('checking...')

  useEffect(() => {
    fetch('/api/v1/health')
      .then((res) => setApi(res.ok ? 'connected' : 'not reachable'))
      .catch(() => setApi('not reachable'))
  }, [])

  return (
    <main className="min-h-screen bg-paper p-8 text-ink">
      <h1 className="text-2xl font-semibold text-brand">
        MINDORA Health Accounting Software &amp; Reports Hub
      </h1>
      <p className="mt-4 inline-block rounded bg-ink px-3 py-1 text-paper">Backend: {api}</p>
    </main>
  )
}
