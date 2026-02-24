import { useCallback, useEffect, useMemo, useState } from 'react'
import type { Db } from './types'
import { ensureSeeded, loadDb, saveDb } from './db'
import { STORAGE_KEY } from './dbStorageKey'

export function useLocalDb() {
  const [db, setDb] = useState<Db>(() => ensureSeeded())

  useEffect(() => {
    // Sync in case another tab updates localStorage
    const onStorage = (e: StorageEvent) => {
      if (e.key === STORAGE_KEY) setDb(loadDb())
    }
    window.addEventListener('storage', onStorage)
    return () => window.removeEventListener('storage', onStorage)
  }, [])

  const commit = useCallback((next: Db) => {
    setDb(next)
    saveDb(next)
  }, [])

  const api = useMemo(() => ({ db, commit }), [db, commit])
  return api
}

