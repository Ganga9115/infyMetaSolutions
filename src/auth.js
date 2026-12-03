import { useEffect, useState } from 'react'
import { company } from './content.js'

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
          signup: async (email, password, lead) => {
            const cred = await fb.createUserWithEmailAndPassword(auth, email, password)
            try { await fb.updateProfile(cred.user, { displayName: lead.name }) } catch { /* name is also saved in the sheet */ }
            if (company.leadsUrl) {
              try {
                // The server checks this token, so only real signups reach your sheet.
                const idToken = await cred.user.getIdToken()
                await fetch(company.leadsUrl, {
                  method: 'POST', mode: 'no-cors', keepalive: true,
                  headers: { 'Content-Type': 'text/plain;charset=utf-8' },
                  body: JSON.stringify({ idToken, name: lead.name, phone: lead.phone, business: lead.business }),
                })
              } catch { /* the account is created even if the sheet could not be reached */ }
            }
            return cred
          },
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
