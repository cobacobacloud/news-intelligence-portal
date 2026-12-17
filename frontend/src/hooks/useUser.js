import { useSyncExternalStore } from 'react'
import { getUser } from '../services/auth.js'

const subscribe = (fn) => {
  window.addEventListener('nip-auth', fn)
  window.addEventListener('storage', fn)
  return () => { window.removeEventListener('nip-auth', fn); window.removeEventListener('storage', fn) }
}
export default () => useSyncExternalStore(subscribe, getUser)
