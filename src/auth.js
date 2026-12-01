import { useEffect, useState } from 'react'

// Firebase keys are read from auth-config.json, so they can be added without rebuilding.
// status: loading | off (no keys yet, site stays open) | ready | error (site stays locked)
export function useAuth() {
  const [state, setState] = useState({ status: 'loading', user: null, api: null })
  useEffect(() => {
    let stop = () => {}
    let gone = false
    ;(async () => {
      try {
        const res = await fetch('/auth-config.json', { cache: 'no-store' })
        if (!res.ok) throw new Error('config missing')
        const config = await res.json()
        const values = ['apiKey', 'authDomain', 'projectId', 'appId'].map((k) => config[k])
        if (values.every((v) => v === '')) return setState({ status: 'off', user: null, api: null })
        if (!values.every(Boolean)) throw new Error('config incomplete')
        const [{ initializeApp }, fb] = await Promise.all([import('firebase/app'), import('firebase/auth')])
        const auth = fb.getAuth(initializeApp(config))
        if (gone) return
        const api = {
          login: (email, password) => fb.signInWithEmailAndPassword(auth, email, password),
          signup: (email, password) => fb.createUserWithEmailAndPassword(auth, email, password),
          reset: (email) => fb.sendPasswordResetEmail(auth, email),
          logout: () => fb.signOut(auth),
        }
        stop = fb.onAuthStateChanged(auth, (user) => setState({ status: 'ready', user, api }))
      } catch {
        if (!gone) setState({ status: 'error', user: null, api: null })
      }
    })()
    return () => { gone = true; stop() }
  }, [])
  return state
}
