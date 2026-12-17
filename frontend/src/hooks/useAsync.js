import { useCallback, useEffect, useState } from 'react'

// load harus fungsi yang stabil (didefinisikan di luar komponen).
export default function useAsync(load) {
  const [state, setState] = useState({ data: null, error: null, loading: true })
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    let active = true
    setState({ data: null, error: null, loading: true })
    load().then(
      (data) => active && setState({ data, error: null, loading: false }),
      (error) => active && setState({ data: null, error, loading: false }),
    )
    return () => { active = false }
  }, [load, attempt])

  const retry = useCallback(() => setAttempt((n) => n + 1), [])
  return { ...state, retry }
}
