import { useState } from 'react'

const errors = {
  'auth/invalid-credential': 'Wrong email or password.',
  'auth/email-already-in-use': 'This email already has an account. Please log in.',
  'auth/weak-password': 'Please choose a stronger password (at least 6 characters).',
  'auth/password-does-not-meet-requirements': 'Please choose a stronger password.',
  'auth/invalid-email': 'Please enter a valid email address.',
  'auth/too-many-requests': 'Too many attempts. Please try again later.',
  'auth/network-request-failed': 'Network problem. Please check your connection.',
  'auth/operation-not-allowed': 'Email/password sign-in is not switched on in Firebase yet.',
  'auth/unauthorized-domain': 'This website address is not authorised in Firebase.',
  'auth/invalid-api-key': 'The Firebase key in the website settings is wrong.',
  'auth/api-key-not-valid.-please-pass-a-valid-api-key.': 'The Firebase key in the website settings is wrong.',
  'auth/configuration-not-found': 'Firebase Authentication is not set up for this project yet.',
}

export default function AuthPage({ mode, auth }) {
  const signup = mode === 'signup'
  const [email, setEmail] = useState('')
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)

  const run = async (task, done) => {
    setBusy(true); setMessage('')
    try { await task(); done?.() }
    catch (err) { setMessage(errors[err.code] || 'Something went wrong. Please try again.') }
    finally { setBusy(false) }
  }
  const submit = (e) => {
    e.preventDefault()
    const data = new FormData(e.currentTarget)
    const password = data.get('password')
    if (signup && password !== data.get('confirm')) return setMessage('Passwords do not match.')
    if (signup) {
      const lead = { name: data.get('name').trim(), phone: data.get('phone').trim(), business: (data.get('business') || '').trim() }
      return run(() => auth.api.signup(email.trim(), password, lead))
    }
    run(() => auth.api.login(email.trim(), password))
  }
  const forgot = () => {
    if (!email.trim()) return setMessage('Enter your email above, then tap "Forgot password?"')
    run(() => auth.api.reset(email.trim()), () => setMessage('If an account exists for this email, a reset link has been sent.'))
  }

  return (
    <section className="authpage">
      <div className="glass">
        <h1 className="authtitle">{signup ? 'Create account' : 'Welcome back'}</h1>
        <p className="authsub">{signup ? 'Sign up to view our contact details.' : 'Login to view our contact details.'}</p>
        {auth.status !== 'ready' ? (
          <p role="status">{auth.status === 'loading' ? 'Loading…' : auth.status === 'off' ? 'Login is not set up yet. Please check back soon.' : 'Login is unavailable. Please try again later.'}</p>
        ) : (
          <>
            <form onSubmit={submit} key={mode}>
              {signup && <label>Full name<input name="name" required maxLength={100} autoComplete="name" /></label>}
              {signup && <label>Phone / WhatsApp<input name="phone" type="tel" required autoComplete="tel" pattern="[0-9+ \-]{10,15}" title="Enter a valid phone number, 10 to 15 digits" /></label>}
              <label>Email<input type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} /></label>
              {signup && <label>Business / property interest (optional)<input name="business" maxLength={300} placeholder="e.g. plots in Chennai" /></label>}
              <label>Password<input name="password" type="password" required minLength={signup ? 6 : undefined} autoComplete={signup ? 'new-password' : 'current-password'} /></label>
              {signup && <label>Confirm password<input name="confirm" type="password" required minLength={6} autoComplete="new-password" /></label>}
              {signup && <label className="check"><input type="checkbox" name="consent" required /><span>I agree that INFY Digital Solutions may contact me by phone, WhatsApp or email about their services.</span></label>}
              <button className="btn" disabled={busy}>{busy ? 'Please wait…' : signup ? 'Sign Up' : 'Login'}</button>
            </form>
            {!signup && <button type="button" className="textbtn" onClick={forgot} disabled={busy}>Forgot password?</button>}
            <p role="status" className="msg">{message}</p>
            <p>{signup ? 'Already have an account?' : "Don't have an account?"}{' '}
              <a className="textbtn" href={signup ? '#/login' : '#/signup'}>{signup ? 'Login' : 'Sign Up'}</a>
            </p>
          </>
        )}
        <p><a className="textbtn" href="#/">← Back to home</a></p>
      </div>
    </section>
  )
}
