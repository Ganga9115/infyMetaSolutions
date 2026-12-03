import { useEffect, useState } from 'react'
import { FaLock, FaWhatsapp, FaInstagram, FaFacebookF, FaPhone, FaEnvelope } from 'react-icons/fa6'
import { useAuth } from './auth.js'
import AuthPage from './AuthPage.jsx'
import { company, services, steps, reasons } from './content.js'

const links = [['about', 'About'], ['services', 'Services'], ['process', 'How We Work'], ['why', 'Why Us'], ['contact', 'Contact']]
const waLink = (msg) => `https://wa.me/${encodeURIComponent(company.whatsapp)}?text=${encodeURIComponent(msg)}`
const hello = waLink(`Hello ${company.name}, I would like to know about your ad services.`)

function useRoute() {
  const read = () => (location.hash === '#/login' ? 'login' : location.hash === '#/signup' ? 'signup' : 'home')
  const [route, setRoute] = useState(read)
  useEffect(() => {
    const onChange = () => setRoute(read())
    addEventListener('hashchange', onChange)
    return () => removeEventListener('hashchange', onChange)
  }, [])
  return route
}

function Header({ user, onLogout, page }) {
  const [open, setOpen] = useState(false)
  return (
    <header className="header">
      <div className="wrap bar">
        <a href="#/" className="logo" aria-label="INFY Digital Solutions – home" onClick={() => { setOpen(false); scrollTo(0, 0) }}>
          <img src="/logo.png" alt="INFY Digital Solutions" width="640" height="119" />
        </a>
        {!page && <button className="menu" aria-expanded={open} aria-label="Toggle menu" onClick={() => setOpen(!open)}>{open ? '✕' : '☰'}</button>}
        <nav className={open ? 'open' : ''}>
          {!page && links.map(([id, label]) => <a key={id} href={`#${id}`} onClick={() => setOpen(false)}>{label}</a>)}
        </nav>
        {user
          ? <button type="button" className="btn auth" onClick={onLogout}>Logout</button>
          : <a className="btn auth" href="#/login">Login</a>}
      </div>
    </header>
  )
}

function Section({ id, label, title, className = '', children }) {
  return (
    <section id={id} className={className}>
      <div className="wrap">
        <p className="label">{label}</p>
        <h2>{title}</h2>
        {children}
      </div>
    </section>
  )
}

const Cards = ({ items, numbered }) => (
  <div className={`grid ${numbered ? 'four' : ''}`}>
    {items.map((item, i) => (
      <article className="card" key={item.title}>
        {numbered && <span className="num">{i + 1}</span>}
        <h3>{item.title}</h3>
        <p>{item.text}</p>
      </article>
    ))}
  </div>
)

// Links are only rendered if they are https links to the expected site (or tel:/mailto:).
// Anything else, such as a typo or a javascript: link, is shown as "Coming soon" and is not clickable.
const allowedHosts = {
  WhatsApp: ['wa.me'],
  Instagram: ['instagram.com', 'www.instagram.com'],
  Facebook: ['facebook.com', 'www.facebook.com', 'm.facebook.com'],
}
function safeUrl(name, url) {
  try {
    const u = new URL(url)
    const ok = allowedHosts[name]
      ? u.protocol === 'https:' && allowedHosts[name].includes(u.hostname)
      : u.protocol === 'tel:' || u.protocol === 'mailto:'
    return ok ? u.href : ''
  } catch {
    return ''
  }
}

const socials = [
  { name: 'WhatsApp', icon: FaWhatsapp, url: hello },
  { name: 'Instagram', icon: FaInstagram, url: company.instagram },
  { name: 'Facebook', icon: FaFacebookF, url: company.facebook },
  { name: 'Call', icon: FaPhone, url: `tel:+91${company.phone}` },
  { name: 'Email', icon: FaEnvelope, url: `mailto:${company.email}` },
]

function SocialIcons() {
  return (
    <ul className="socials">
      {socials.map(({ name, icon: Icon, url: rawUrl }) => {
        const url = safeUrl(name, rawUrl || '')
        const inner = (<><span className="circle"><Icon aria-hidden="true" /></span><span>{name}</span></>)
        const web = url.startsWith('https:')
        return (
          <li key={name}>
            {url
              ? <a href={url} target={web ? '_blank' : undefined} rel={web ? 'noopener noreferrer' : undefined} aria-label={web ? `${name} (opens in a new tab)` : name}>{inner}</a>
              : <span className="soon" title="Coming soon">{inner}<small>Coming soon</small></span>}
          </li>
        )
      })}
    </ul>
  )
}

function useReveal(visible) {
  useEffect(() => {
    const items = document.querySelectorAll('section:not(.hero) > .wrap')
    if (!('IntersectionObserver' in window)) return
    const observer = new IntersectionObserver((entries) => entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('shown')
        observer.unobserve(entry.target)
      }
    }), { threshold: 0.05 })
    items.forEach((el) => { el.classList.add('reveal'); observer.observe(el) })
    return () => observer.disconnect()
  }, [visible])
}

export default function App() {
  const auth = useAuth()
  const route = useRoute()
  const page = route !== 'home' && !auth.user ? route : null
  // The site is public. Only the contact details wait for signup (they stay open while no Firebase keys are added).
  const contactLocked = auth.status !== 'off' && !auth.user
  useReveal(!page)
  useEffect(() => { if (auth.user && route !== 'home') location.hash = '#/' }, [auth.user, route])
  useEffect(() => { scrollTo(0, 0) }, [route])
  return (
    <>
      <Header page={page} user={auth.user} onLogout={() => auth.api.logout()} />
      <main>
        {page ? <AuthPage mode={page} auth={auth} /> : (
          <>
        <section id="home" className="hero">
          <div className="wrap">
            <p className="label">Digital Marketing Agency · Chennai</p>
            <h1>Infinite Leads.<br /><span>Infinite Growth.</span></h1>
            <p className="lead">Facebook and Instagram ads for real estate, property and business lead generation.</p>
            <div className="actions">
              <a className="btn primary" href={contactLocked ? '#/login' : '#contact'}>Get Started</a>
            </div>
          </div>
        </section>

        <Section id="about" label="About Us" title="Your digital growth partner">
          <p className="intro">INFY Digital Solutions is a digital marketing business based in Redhills, Chennai, specialising in Facebook and Instagram advertising. We help real estate and other businesses reach potential customers and turn ad interest into enquiries.</p>
        </Section>

        <Section id="services" label="Services" title="Turning ads into business" className="alt"><Cards items={services} /></Section>
        <Section id="process" label="How We Work" title="A simple four-step process"><Cards items={steps} numbered /></Section>
        <Section id="why" label="Why Us" title="Reach more. Grow faster." className="alt"><Cards items={reasons} numbered={false} /></Section>

        <Section id="contact" label="Contact" title="Let's talk about your leads">
          {contactLocked ? (
            <div className="lockbox">
              <FaLock className="lockicon" aria-hidden="true" />
              {auth.status === 'loading' ? <p>Loading…</p> : (
                <>
                  <p>Sign up for free to view our WhatsApp, phone, email and social profiles.</p>
                  <div className="actions">
                    <a className="btn primary" href="#/signup">Sign Up</a>
                    <a className="btn ghost" href="#/login">Login</a>
                  </div>
                </>
              )}
            </div>
          ) : (
            <>
              <p className="intro">Tap an icon to connect with us.</p>
              <SocialIcons />
              <p className="location">{company.address}</p>
            </>
          )}
        </Section>
          </>
        )}
      </main>
      <footer>
        <div className="wrap">
          <p>© {new Date().getFullYear()} {company.name}. All rights reserved.</p>
        </div>
      </footer>
    </>
  )
}
