import { useEffect, useState } from 'react'
import { FaWhatsapp, FaInstagram, FaFacebookF, FaPhone, FaEnvelope } from 'react-icons/fa6'
import { useAuth } from './auth.js'
import AuthModal from './AuthModal.jsx'
import { company, services, steps, reasons } from './content.js'

const links = [['about', 'About'], ['services', 'Services'], ['process', 'How We Work'], ['why', 'Why Us'], ['contact', 'Contact']]
const waLink = (msg) => `https://wa.me/${company.whatsapp}?text=${encodeURIComponent(msg)}`
const hello = waLink(`Hello ${company.name}, I would like to know about your ad services.`)

function Header({ locked, user, onLogin, onLogout }) {
  const [open, setOpen] = useState(false)
  return (
    <header className="header">
      <div className="wrap bar">
        <a href="#home" className="logo" onClick={() => setOpen(false)}>
          <span className="mark">IM</span>
          <span>INFY <em>Meta Solutions</em></span>
        </a>
        {!locked && <button className="menu" aria-expanded={open} aria-label="Toggle menu" onClick={() => setOpen(!open)}>{open ? '✕' : '☰'}</button>}
        <nav className={open ? 'open' : ''}>
          {!locked && links.map(([id, label]) => <a key={id} href={`#${id}`} onClick={() => setOpen(false)}>{label}</a>)}
        </nav>
        {user
          ? <button type="button" className="btn auth" onClick={onLogout}>Logout</button>
          : <button type="button" className="btn auth" onClick={onLogin}>Login</button>}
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
      {socials.map(({ name, icon: Icon, url }) => {
        const inner = (<><span className="circle"><Icon aria-hidden="true" /></span><span>{name}</span></>)
        const web = url.startsWith('http')
        return (
          <li key={name}>
            {url
              ? <a href={url} target={web ? '_blank' : undefined} rel={web ? 'noopener noreferrer' : undefined}>{inner}</a>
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
  const [showAuth, setShowAuth] = useState(false)
  // Locked until signed in. The site stays open only while no Firebase keys are added.
  const locked = auth.status !== 'off' && !auth.user
  useReveal(!locked)
  return (
    <>
      <Header locked={locked} user={auth.user} onLogin={() => setShowAuth(true)} onLogout={() => auth.api.logout()} />
      {showAuth && <AuthModal auth={auth} onClose={() => setShowAuth(false)} />}
      <main>
        <section id="home" className="hero">
          <div className="wrap">
            <p className="label">Digital Marketing Agency · Chennai</p>
            <h1>Infinite Leads.<br /><span>Infinite Growth.</span></h1>
            <p className="lead">Facebook and Instagram ads for real estate, property and business lead generation.</p>
            {locked ? (
              <div className="actions">
                <button className="btn primary" onClick={() => setShowAuth(true)}>Login / Sign Up to view details</button>
              </div>
            ) : (
            <div className="actions">
              <a className="btn primary" href="#contact">Get Started</a>
              <a className="btn ghost" href={hello} target="_blank" rel="noopener noreferrer">Chat on WhatsApp</a>
            </div>
            )}
          </div>
        </section>

        {!locked && (
          <>
        <Section id="about" label="About Us" title="Your digital growth partner">
          <p className="intro">INFY Meta Solutions is a digital marketing business based in Redhills, Chennai, specialising in Facebook and Instagram advertising. We help real estate and other businesses reach potential customers and turn ad interest into enquiries.</p>
        </Section>

        <Section id="services" label="Services" title="Turning ads into business" className="alt"><Cards items={services} /></Section>
        <Section id="process" label="How We Work" title="A simple four-step process"><Cards items={steps} numbered /></Section>
        <Section id="why" label="Why Us" title="Reach more. Grow faster." className="alt"><Cards items={reasons} numbered={false} /></Section>

        <Section id="contact" label="Contact" title="Let's talk about your leads">
          <p className="intro">Tap an icon to connect with us.</p>
          <SocialIcons />
          <p className="location">{company.address}</p>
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
