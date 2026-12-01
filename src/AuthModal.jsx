import { useEffect, useRef, useState } from 'react'

const errors = {
  'auth/invalid-credential': 'Wrong email or password.',
  'auth/email-already-in-use': 'This email already has an account. Please log in.',
  'auth/weak-password': 'Please choose a stronger password (at least 6 characters).',
  'auth/password-does-not-meet-requirements': 'Please choose a stronger password.',
  'auth/invalid-email': 'Please enter a valid email address.',
  'auth/too-many-requests': 'Too many attempts. Please try again later.',
  'auth/network-request-failed': 'Network problem. Please check your connection.',
}

export default function AuthModal({ auth, onClose }) {
  const ref = useRef(null)
  const [signup, setSignup] = useState(false)
  const [email, setEmail] = useState('')
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)
  useEffect(() => { if (!ref.current.open) ref.current.showModal() }, [])

  const run = async (task, done) => {
    setBusy(true); setMessage('')
    try { await task(); done() }
    catch (err) { setMessage(errors[err.code] || 'Something went wrong. Please try again.') }
    finally { setBusy(false) }
  }
  const submit = (e) => {
    e.preventDefault()
    const password = new FormData(e.currentTarget).get('password')
    run(() => (signup ? auth.api.signup : auth.api.login)(email.trim(), password), onClose)
  }
  const forgot = () => {
    if (!email.trim()) return setMessage('Enter your email above, then tap "Forgot password?"')
    run(() => auth.api.reset(email.trim()), () => setMessage('If an account exists for this email, a reset link has been sent.'))
  }

  return (
    <dialog ref={ref} className="glass" onClose={onClose} aria-labelledby="auth-title">
      <button type="button" className="close" onClick={onClose} aria-label="Close">✕</button>
      <h2 id="auth-title">{signup ? 'Create account' : 'Welcome back'}</h2>
      {auth.status !== 'ready' ? (
        <p role="status">{auth.status === 'loading' ? 'Loading…' : auth.status === 'off' ? 'Login is not set up yet. Please check back soon.' : 'Login is unavailable. Please try again later.'}</p>
      ) : (
        <>
          <form onSubmit={submit}>
            <label>Email<input type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} /></label>
            <label>Password<input name="password" type="password" required minLength={signup ? 6 : undefined} autoComplete={signup ? 'new-password' : 'current-password'} key={signup ? 'new' : 'old'} /></label>
            <button className="btn" disabled={busy}>{busy ? 'Please wait…' : signup ? 'Sign Up' : 'Login'}</button>
          </form>
          {!signup && <button type="button" className="textbtn" onClick={forgot} disabled={busy}>Forgot password?</button>}
          <p role="status" className="msg">{message}</p>
          <p>{signup ? 'Already have an account?' : "Don't have an account?"}{' '}
            <button type="button" className="textbtn" disabled={busy} onClick={() => { setSignup(!signup); setMessage('') }}>{signup ? 'Login' : 'Sign Up'}</button>
          </p>
        </>
      )}
    </dialog>
  )
}
