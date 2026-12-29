'use client'

import { useState, useEffect } from 'react'
import Image from 'next/image'
import { supabase } from '../lib/supabase'
import MarketPanel from './components/MarketPanel'

// Cleans up a typed or pasted email: drops spaces, hidden characters and stray symbols like * or quotes.
const cleanEmail = (v: string) => v.normalize('NFKC').replace(/[\s\u200B-\u200D\uFEFF*"'<>()\[\],;:]/g, '').replace(/^mailto:/i, '').toLowerCase()
const EMAIL_OK = /^[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}$/

export default function Landing() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPw, setConfirmPw] = useState('')
  const [showPw, setShowPw] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [scrolled, setScrolled] = useState(false)
  const [count, setCount] = useState(0)
  const [loggedIn, setLoggedIn] = useState(false)

  // Signed-in visitors get an "Open App" link instead of "Sign In".
  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setLoggedIn(!!data.session))
  }, [])

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 50)
    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  useEffect(() => {
    const target = 2847
    const duration = 2000
    const step = target / (duration / 16)
    let current = 0
    const timer = setInterval(() => {
      current += step
      if (current >= target) { setCount(target); clearInterval(timer) }
      else setCount(Math.floor(current))
    }, 16)
    return () => clearInterval(timer)
  }, [])

  const handleSignup = async () => {
    setError('')
    const e = cleanEmail(email)
    if (!EMAIL_OK.test(e)) { setError("That email doesn't look right. Type it like name@gmail.com, with no spaces or symbols around it."); return }
    if (password.length < 8) { setError('Your password needs at least 8 characters.'); return }
    if (password !== confirmPw) { setError("The passwords don't match. Type the same password in both boxes."); return }
    setLoading(true)
    const { data, error } = await supabase.auth.signUp({ email: e, password, options: { emailRedirectTo: `${window.location.origin}/login?confirmed=1` } })
    setLoading(false)
    if (error) { setError(error.message); return }
    if (data.user && Array.isArray(data.user.identities) && data.user.identities.length === 0) {
      setError('An account with this email already exists. Sign in instead.'); return
    }
    setEmail(e)
    setSubmitted(true)
  }

  const GOLD = "#f5a623"
  const GREEN = "#1a4a1a"
  const DARKGREEN = "#0d1f0d"
  const CARDGREEN = "#152615"
  const BORDER = "#2a4a2a"
  const TEXT = "#e8f5e8"
  const MUTED = "#6b8f6b"

  return (
    <div style={{ background: DARKGREEN, color: TEXT, fontFamily: "'Segoe UI', sans-serif", minHeight: "100vh", overflowX: "hidden" }}>

      <div style={{
        position: "fixed", top: 0, left: 0, right: 0, bottom: 0, zIndex: 0,
        backgroundImage: `linear-gradient(rgba(245,166,35,0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(245,166,35,0.03) 1px, transparent 1px)`,
        backgroundSize: "60px 60px",
        pointerEvents: "none"
      }} />

      <div style={{ position: "fixed", top: "-20%", left: "-10%", width: 600, height: 600, background: "radial-gradient(circle, rgba(26,74,26,0.4) 0%, transparent 70%)", pointerEvents: "none", zIndex: 0 }} />
      <div style={{ position: "fixed", bottom: "-20%", right: "-10%", width: 800, height: 800, background: "radial-gradient(circle, rgba(245,166,35,0.06) 0%, transparent 70%)", pointerEvents: "none", zIndex: 0 }} />

      <nav style={{
        padding: "20px 48px", display: "flex", justifyContent: "space-between", alignItems: "center",
        position: "fixed", top: 0, left: 0, right: 0, zIndex: 100,
        background: scrolled ? `rgba(13,31,13,0.97)` : "transparent",
        borderBottom: scrolled ? `1px solid ${BORDER}` : "none",
        backdropFilter: scrolled ? "blur(20px)" : "none",
        transition: "all 0.3s ease"
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <Image src="/cotizaflow-mark.png" alt="CotizaFlow" width={40} height={40} style={{ borderRadius: 8, objectFit: "contain" }} />
          <div>
            <div style={{ fontSize: 20, fontWeight: 900, background: `linear-gradient(135deg, ${TEXT} 0%, ${GOLD} 100%)`, WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>CotizaFlow</div>
            <div style={{ fontSize: 9, color: GOLD, fontWeight: 600, letterSpacing: "0.15em", textTransform: "uppercase" }}>Built by Gumers Landscaping</div>
          </div>
        </div>
        <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
          <a href="/studio" style={{ color: GOLD, fontSize: 14, textDecoration: "none", fontWeight: 700 }}>Studio</a>
          {loggedIn
            ? <a href="/dashboard" style={{ color: TEXT, fontSize: 14, textDecoration: "none", fontWeight: 700 }}>Open App →</a>
            : <a href="/login" style={{ color: MUTED, fontSize: 14, textDecoration: "none", fontWeight: 500 }}>Sign In</a>}
          <a href="#signup" style={{
            background: `linear-gradient(135deg, ${GOLD}, #ffd166)`,
            color: "#000", padding: "9px 22px", borderRadius: 8,
            fontWeight: 800, fontSize: 13, textDecoration: "none",
            boxShadow: `0 0 20px rgba(245,166,35,0.3)`
          }}>Start Free →</a>
        </div>
      </nav>

      <style>{`
        .cf-hero { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1.05fr); gap: 56px; align-items: center; max-width: 1240px; width: 100%; text-align: left; }
        .cf-hero .cf-row { justify-content: flex-start; }
        .cf-h1 { font-size: 64px; }
        @media (max-width: 960px) {
          .cf-hero { grid-template-columns: minmax(0, 1fr); text-align: center; gap: 40px; }
          .cf-hero .cf-row { justify-content: center; }
          .cf-hero .cf-lead { margin-left: auto !important; margin-right: auto !important; }
          .cf-h1 { font-size: 46px; }
        }
        .cf-shot:hover { transform: translateY(-4px); }
      `}</style>

      <section style={{ position: "relative", zIndex: 1, minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", padding: "130px 24px 70px" }}>
        <div className="cf-hero">
          <div>
            <div style={{
              display: "inline-flex", alignItems: "center", gap: 8,
              background: "rgba(245,166,35,0.08)", border: `1px solid rgba(245,166,35,0.25)`,
              borderRadius: 100, padding: "6px 18px", marginBottom: 28
            }}>
              <div style={{ width: 6, height: 6, borderRadius: "50%", background: GOLD, boxShadow: `0 0 8px ${GOLD}` }} />
              <span style={{ fontSize: 12, color: GOLD, fontWeight: 600, letterSpacing: "0.1em", textTransform: "uppercase" }}>Built by a real business owner</span>
            </div>

            <h1 className="cf-h1" style={{ fontWeight: 900, lineHeight: 1.03, marginBottom: 8, letterSpacing: "-0.04em", color: TEXT }}>
              The World Is
            </h1>
            <h1 className="cf-h1" style={{
              fontWeight: 900, lineHeight: 1.03, marginBottom: 24, letterSpacing: "-0.04em",
              background: `linear-gradient(135deg, ${GOLD} 0%, #ffd166 50%, ${GOLD} 100%)`,
              WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent",
            }}>
              Yours to Take.
            </h1>

            <p className="cf-lead" style={{ fontSize: 19, color: MUTED, maxWidth: 560, margin: "0 0 14px", lineHeight: 1.7 }}>
              Estimating and invoicing software built for landscapers and the trades. Send professional estimates and invoices in minutes, from your phone, anywhere, anytime.
            </p>
            <p className="cf-lead" style={{ fontSize: 15, color: MUTED, maxWidth: 540, margin: "0 0 18px", lineHeight: 1.7 }}>
              AI-powered pricing. PDF invoices by email or text. Know who&apos;s paid and who hasn&apos;t. Built by <span style={{ color: GOLD, fontWeight: 600 }}>Elvis @ Gumers Landscaping</span> — for people who work hard and want to look the part.
            </p>
            <a href="/studio" className="cf-lead" style={{ display: "flex", alignItems: "center", gap: 12, maxWidth: 540, margin: "0 0 32px", padding: "12px 16px",
              borderRadius: 12, border: `1px solid rgba(245,166,35,0.3)`, background: "rgba(245,166,35,0.06)", textDecoration: "none", textAlign: "left" }}>
              <span style={{ flex: "none", fontSize: 11, fontWeight: 800, letterSpacing: "0.1em", color: "#000", background: GOLD, borderRadius: 999, padding: "3px 9px" }}>NEW</span>
              <span style={{ fontSize: 14, color: TEXT, lineHeight: 1.5 }}><b style={{ color: GOLD }}>CotizaFlow Studio</b> · draw the patio, concrete and walls, and the estimate builds from your drawing. With a 3D view for your client.</span>
            </a>

            <div className="cf-row" style={{ display: "flex", gap: 12, flexWrap: "wrap", marginBottom: 44 }}>
              <a href="#signup" style={{
                background: `linear-gradient(135deg, ${GOLD}, #ffd166)`,
                color: "#000", padding: "16px 34px", borderRadius: 10,
                fontWeight: 900, fontSize: 16, textDecoration: "none",
                boxShadow: `0 0 40px rgba(245,166,35,0.35), 0 4px 20px rgba(0,0,0,0.5)`,
                letterSpacing: "0.02em"
              }}>Start Free Trial →</a>
              <a href="/studio" style={{
                background: "rgba(245,166,35,0.08)", color: GOLD,
                padding: "16px 30px", borderRadius: 10,
                fontWeight: 800, fontSize: 16, textDecoration: "none",
                border: `1px solid rgba(245,166,35,0.45)`
              }}>Try Studio</a>
              <a href="#how" style={{
                background: "transparent", color: MUTED,
                padding: "16px 26px", borderRadius: 10,
                fontWeight: 600, fontSize: 16, textDecoration: "none",
                border: `1px solid ${BORDER}`
              }}>See How It Works</a>
            </div>

            <div className="cf-row" style={{ display: "flex", gap: 40, flexWrap: "wrap" }}>
              {[
                { value: `$${count.toLocaleString()}`, label: "Estimated in beta" },
                { value: "< 3min", label: "To send an estimate" },
                { value: "100%", label: "Built by real owners" },
              ].map((s, i) => (
                <div key={i}>
                  <div style={{ fontSize: 30, fontWeight: 900, color: GOLD, letterSpacing: "-0.02em" }}>{s.value}</div>
                  <div style={{ fontSize: 12, color: MUTED, marginTop: 4, letterSpacing: "0.06em", textTransform: "uppercase" }}>{s.label}</div>
                </div>
              ))}
            </div>
          </div>

          <a href="/studio" className="cf-shot" aria-label="Open CotizaFlow Studio" style={{ position: "relative", display: "block", textDecoration: "none", transition: "transform .3s" }}>
            <div aria-hidden style={{ position: "absolute", inset: "-30px", background: "radial-gradient(closest-side, rgba(245,166,35,0.18), transparent)", pointerEvents: "none" }} />
            <div style={{ position: "relative", borderRadius: 18, padding: 1, background: `linear-gradient(135deg, ${GOLD}, ${BORDER} 40%, ${BORDER} 70%, ${GOLD}88)`, boxShadow: "0 40px 90px rgba(0,0,0,0.55)" }}>
              <div style={{ borderRadius: 17, overflow: "hidden", background: "#0b170b" }}>
                <div style={{ display: "flex", alignItems: "center", gap: 6, padding: "10px 14px", borderBottom: `1px solid ${BORDER}` }}>
                  <span style={{ width: 10, height: 10, borderRadius: "50%", background: "#ff5f57" }} />
                  <span style={{ width: 10, height: 10, borderRadius: "50%", background: "#febc2e" }} />
                  <span style={{ width: 10, height: 10, borderRadius: "50%", background: "#28c840" }} />
                  <span style={{ marginLeft: 10, fontSize: 12, color: MUTED }}>cotizaflow.com/studio</span>
                </div>
                <Image src="/studio-preview.jpg" alt="CotizaFlow Studio: a backyard drawing with a herringbone paver patio, plant beds and a retaining wall, next to a live estimate" width={1860} height={1290} priority style={{ width: "100%", height: "auto", display: "block" }} />
              </div>
            </div>
            <div style={{ position: "absolute", left: -18, bottom: "16%", background: "rgba(13,31,13,0.95)", border: `1px solid rgba(245,166,35,0.4)`, borderRadius: 12, padding: "10px 14px", boxShadow: "0 12px 30px rgba(0,0,0,0.5)", textAlign: "left" }}>
              <div style={{ fontSize: 18, fontWeight: 900, color: GOLD }}>320 sq ft</div>
              <div style={{ fontSize: 12, color: MUTED }}>herringbone patio, sample</div>
            </div>
            <div style={{ position: "absolute", right: -14, top: "18%", background: "rgba(13,31,13,0.95)", border: `1px solid rgba(61,255,138,0.35)`, borderRadius: 12, padding: "10px 14px", boxShadow: "0 12px 30px rgba(0,0,0,0.5)", textAlign: "left" }}>
              <div style={{ fontSize: 13, fontWeight: 800, color: "#3dff8a" }}>Materials counted</div>
              <div style={{ fontSize: 12, color: MUTED }}>base · sand · pavers · labor</div>
            </div>
          </a>
        </div>
      </section>

      <section aria-label="Markets" style={{ position: "relative", zIndex: 1, padding: "0 24px 60px" }}>
        <div style={{ maxWidth: 1040, margin: "0 auto" }}>
          <MarketPanel />
        </div>
      </section>

      <div style={{ position: "relative", zIndex: 1, height: 1, background: `linear-gradient(90deg, transparent, ${BORDER}, transparent)`, margin: "0 48px" }} />

      <section style={{ position: "relative", zIndex: 1, padding: "100px 24px" }}>
        <div style={{ maxWidth: 800, margin: "0 auto" }}>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 64, alignItems: "center" }}>
            <div>
              <div style={{ fontSize: 11, color: GOLD, fontWeight: 700, letterSpacing: "0.15em", textTransform: "uppercase", marginBottom: 16 }}>Meet the Founder</div>
              <h2 style={{ fontSize: 42, fontWeight: 900, lineHeight: 1.15, marginBottom: 24, letterSpacing: "-0.03em", color: TEXT }}>
                Hi, I&apos;m <span style={{ color: GOLD }}>Elvis.</span>
              </h2>
              <p style={{ fontSize: 16, color: MUTED, lineHeight: 1.8, marginBottom: 16 }}>
                I&apos;m the owner of <strong style={{ color: TEXT }}>Gumers Landscaping</strong> in Chicago. Like many contractors, I was writing estimates by hand, building invoices one at a time, and spending too much time keeping track of who had paid.
              </p>
              <p style={{ fontSize: 16, color: MUTED, lineHeight: 1.8, marginBottom: 16 }}>
                I knew there had to be a better way, so I built one. CotizaFlow lets me send professional estimates and invoices in minutes, right from my phone, and keeps every job and every payment organized in one place.
              </p>
              <p style={{ fontSize: 16, color: GOLD, lineHeight: 1.8, fontWeight: 600 }}>
                It has changed the way I run my business, and now I&apos;m sharing it with contractors everywhere.
              </p>
              <a href="/about" style={{ display: "inline-block", marginTop: 16, color: TEXT, fontSize: 14, fontWeight: 700, textDecoration: "none", borderBottom: `1px solid ${GOLD}` }}>More about Elvis Teran →</a>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
              <div style={{ background: CARDGREEN, border: `1px solid ${BORDER}`, borderRadius: 16, padding: 28 }}>
                <Image src="/logo.png" alt="Gumers Landscaping" width={72} height={72} style={{ borderRadius: "50%", objectFit: "contain", border: `2px solid ${GOLD}`, marginBottom: 16 }} />
                <div style={{ fontSize: 18, fontWeight: 800, color: TEXT }}>Elvis Teran</div>
                <div style={{ fontSize: 13, color: GOLD, fontWeight: 600, marginBottom: 12 }}>Owner, Gumers Landscaping</div>
                <div style={{ fontSize: 14, color: MUTED, lineHeight: 1.7, fontStyle: "italic" }}>"I built the tool I always wished existed. Now you can use it too."</div>
              </div>
              {[
                { icon: "🌿", text: "10+ years in landscaping" },
                { icon: "📍", text: "Based in Chicago, IL" },
                { icon: "💻", text: "Built CotizaFlow from scratch" },
              ].map((i, idx) => (
                <div key={idx} style={{ display: "flex", alignItems: "center", gap: 12, padding: "12px 16px", background: CARDGREEN, border: `1px solid ${BORDER}`, borderRadius: 10 }}>
                  <span style={{ fontSize: 18 }}>{i.icon}</span>
                  <span style={{ fontSize: 14, color: MUTED }}>{i.text}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section id="how" style={{ position: "relative", zIndex: 1, padding: "100px 24px", background: `rgba(21,38,21,0.5)` }}>
        <div style={{ maxWidth: 960, margin: "0 auto" }}>
          <div style={{ textAlign: "center", marginBottom: 64 }}>
            <div style={{ fontSize: 11, color: GOLD, fontWeight: 700, letterSpacing: "0.15em", textTransform: "uppercase", marginBottom: 16 }}>The Weapon</div>
            <h2 style={{ fontSize: 48, fontWeight: 900, letterSpacing: "-0.03em", marginBottom: 16, color: TEXT }}>Everything You Need<br />to <span style={{ color: GOLD }}>Win Jobs & Get Paid</span></h2>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 2 }}>
            {[
              { icon: "⚡", title: "Build Estimates Fast", desc: "Add services, quantities, and rates. Totals auto-calculate. Done in under 3 minutes.", num: "01" },
              { icon: "📲", title: "Send by Text or Email", desc: "Hit one button. Your client gets a professional estimate or invoice on their phone instantly.", num: "02" },
              { icon: "✨", title: "AI Pricing Engine", desc: "Type 'lawn mowing' — AI suggests the right price for your market. No more guessing.", num: "03" },
              { icon: "🧾", title: "Professional Invoices", desc: "Turn an estimate into an invoice in one tap. Your logo, numbered in order, sent as a PDF or printed.", num: "04" },
              { icon: "💰", title: "Know Who's Paid", desc: "Paid, Unpaid, and Overdue at a glance, with one tap to mark paid. Monthly reports show what's coming in.", num: "05" },
              { icon: "🌐", title: "Works Everywhere", desc: "Phone, tablet, laptop. Install it on your iPhone like an app, on the job site or at your kitchen table.", num: "06" },
            ].map((f, i) => (
              <div key={i} style={{
                padding: 32, background: CARDGREEN,
                border: `1px solid ${BORDER}`,
                position: "relative", overflow: "hidden",
                transition: "background 0.2s"
              }}
                onMouseEnter={e => (e.currentTarget as HTMLElement).style.background = GREEN}
                onMouseLeave={e => (e.currentTarget as HTMLElement).style.background = CARDGREEN}
              >
                <div style={{ position: "absolute", top: 16, right: 20, fontSize: 11, color: BORDER, fontWeight: 900, fontFamily: "monospace" }}>{f.num}</div>
                <div style={{ fontSize: 28, marginBottom: 16 }}>{f.icon}</div>
                <div style={{ fontWeight: 800, fontSize: 16, marginBottom: 10, color: TEXT }}>{f.title}</div>
                <div style={{ fontSize: 14, color: MUTED, lineHeight: 1.7 }}>{f.desc}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="studio" style={{ position: "relative", zIndex: 1, padding: "100px 24px" }}>
        <div style={{ maxWidth: 1040, margin: "0 auto" }}>
          <div style={{ textAlign: "center", marginBottom: 40 }}>
            <div style={{ fontSize: 11, color: GOLD, fontWeight: 700, letterSpacing: "0.15em", textTransform: "uppercase", marginBottom: 16 }}>New · CotizaFlow Studio</div>
            <h2 style={{ fontSize: 44, fontWeight: 900, letterSpacing: "-0.03em", marginBottom: 16, color: TEXT }}>Draw the Yard.<br /><span style={{ color: GOLD }}>Get the Estimate.</span></h2>
            <p style={{ fontSize: 17, color: MUTED, maxWidth: 640, margin: "0 auto", lineHeight: 1.7 }}>Sketch paver patios, concrete, retaining walls and plantings. Studio counts the pavers, base, sand, block and labor at your prices, then shows your client the finished yard in 3D.</p>
          </div>
          <a href="/studio" style={{ display: "block", borderRadius: 16, overflow: "hidden", border: `1px solid ${BORDER}`, boxShadow: "0 30px 80px rgba(0,0,0,0.45)" }}>
            <Image src="/studio-preview.jpg" alt="CotizaFlow Studio: a backyard drawing with a herringbone paver patio, plant beds and a retaining wall, next to a live estimate" width={1860} height={1290} style={{ width: "100%", height: "auto", display: "block" }} />
          </a>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 2, marginTop: 32 }}>
            {[
              { title: "Pavers and walls", desc: "Any size, pattern and color. Base, setting bed, joint sand and wall block counted for you." },
              { title: "Concrete", desc: "Broom, stamped or exposed aggregate. Colors, borders, curbing and steps, priced by the yard." },
              { title: "Your numbers", desc: "Your prices, your markup, your own formulas. Every estimate uses them." },
            ].map((f, i) => (
              <div key={i} style={{ padding: 24, background: CARDGREEN, border: `1px solid ${BORDER}` }}>
                <div style={{ fontWeight: 800, fontSize: 16, marginBottom: 8, color: TEXT }}>{f.title}</div>
                <div style={{ fontSize: 14, color: MUTED, lineHeight: 1.7 }}>{f.desc}</div>
              </div>
            ))}
          </div>
          <div style={{ textAlign: "center", marginTop: 36 }}>
            <a href="/studio" style={{ background: `linear-gradient(135deg, ${GOLD}, #ffd166)`, color: "#000", padding: "14px 32px", borderRadius: 8, fontWeight: 800, fontSize: 15, textDecoration: "none", display: "inline-block" }}>Try Studio →</a>
          </div>
        </div>
      </section>

      <section style={{ position: "relative", zIndex: 1, padding: "100px 24px" }}>
        <div style={{ maxWidth: 760, margin: "0 auto", textAlign: "center" }}>
          <div style={{ fontSize: 11, color: GOLD, fontWeight: 700, letterSpacing: "0.15em", textTransform: "uppercase", marginBottom: 16 }}>Who It's Built For</div>
          <h2 style={{ fontSize: 48, fontWeight: 900, marginBottom: 48, letterSpacing: "-0.03em", color: TEXT }}>
            For the <span style={{ color: GOLD }}>Hustlers</span><br />Who Build Things
          </h2>
          <div style={{ display: "flex", gap: 12, justifyContent: "center", flexWrap: "wrap" }}>
            {["🌿 Landscapers", "🔨 Contractors", "🧹 Cleaners", "🪟 Window Washers", "🌳 Tree Services", "🏗️ Handymen", "🎨 Painters", "⚡ Electricians"].map((b, i) => (
              <div key={i} style={{
                background: CARDGREEN, border: `1px solid ${BORDER}`,
                borderRadius: 100, padding: "10px 20px",
                fontSize: 14, fontWeight: 600, color: MUTED,
                transition: "all 0.2s", cursor: "default"
              }}
                onMouseEnter={e => { (e.currentTarget as HTMLElement).style.borderColor = GOLD; (e.currentTarget as HTMLElement).style.color = GOLD }}
                onMouseLeave={e => { (e.currentTarget as HTMLElement).style.borderColor = BORDER; (e.currentTarget as HTMLElement).style.color = MUTED }}
              >{b}</div>
            ))}
          </div>
        </div>
      </section>

      <section style={{ position: "relative", zIndex: 1, padding: "100px 24px", background: `rgba(21,38,21,0.5)` }}>
        <div style={{ maxWidth: 760, margin: "0 auto", textAlign: "center" }}>
          <div style={{ fontSize: 11, color: GOLD, fontWeight: 700, letterSpacing: "0.15em", textTransform: "uppercase", marginBottom: 16 }}>Pricing</div>
          <h2 style={{ fontSize: 48, fontWeight: 900, marginBottom: 16, letterSpacing: "-0.03em", color: TEXT }}>No Excuses.<br /><span style={{ color: GOLD }}>Just Results.</span></h2>
          <p style={{ color: MUTED, fontSize: 16, marginBottom: 56 }}>14 days free. No credit card. Cancel anytime.</p>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 2 }}>
            {[
              { name: "Starter", price: "Free", period: "14-day trial", features: ["Unlimited estimates & invoices", "PDF, print, email & text", "AI price suggestions", "Full dashboard & reports"], cta: "Start Free Trial", accent: false, href: "#signup" },
              { name: "Pro", price: "$19", period: "per month", features: ["Everything in Starter", "Your logo, colors & wording", "Priority support", "Early access to new features"], cta: "Go Pro", accent: true, href: "/dashboard?tab=billing" },
            ].map((p, i) => (
              <div key={i} style={{
                background: p.accent ? `rgba(245,166,35,0.05)` : CARDGREEN,
                border: `1px solid ${p.accent ? `rgba(245,166,35,0.3)` : BORDER}`,
                padding: 40, textAlign: "left",
                position: "relative", overflow: "hidden"
              }}>
                {p.accent && <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 2, background: `linear-gradient(90deg, ${GOLD}, #ffd166)` }} />}
                <div style={{ fontSize: 12, color: p.accent ? GOLD : MUTED, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: 12 }}>{p.name}</div>
                <div style={{ fontSize: 52, fontWeight: 900, color: TEXT, letterSpacing: "-0.03em", marginBottom: 4 }}>{p.price}</div>
                <div style={{ fontSize: 13, color: MUTED, marginBottom: 32 }}>{p.period}</div>
                {p.features.map((f, j) => (
                  <div key={j} style={{ fontSize: 14, color: MUTED, marginBottom: 12, display: "flex", alignItems: "center", gap: 10 }}>
                    <span style={{ color: GOLD, fontSize: 16 }}>→</span> {f}
                  </div>
                ))}
                <a href={p.href} style={{
                  display: "block", marginTop: 32,
                  background: p.accent ? `linear-gradient(135deg, ${GOLD}, #ffd166)` : GREEN,
                  color: p.accent ? "#000" : MUTED,
                  border: p.accent ? "none" : `1px solid ${BORDER}`,
                  padding: "14px", borderRadius: 8,
                  fontWeight: 800, fontSize: 14, textDecoration: "none", textAlign: "center",
                  boxShadow: p.accent ? `0 0 30px rgba(245,166,35,0.2)` : "none"
                }}>{p.cta}</a>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="signup" style={{ position: "relative", zIndex: 1, padding: "120px 24px" }}>
        <div style={{ maxWidth: 560, margin: "0 auto", textAlign: "center" }}>
          <div style={{ fontSize: 11, color: GOLD, fontWeight: 700, letterSpacing: "0.15em", textTransform: "uppercase", marginBottom: 16 }}>Get Access</div>
          <h2 style={{ fontSize: 52, fontWeight: 900, marginBottom: 16, letterSpacing: "-0.03em", lineHeight: 1.1, color: TEXT }}>
            The Only Move<br />Is <span style={{ color: GOLD }}>Forward.</span>
          </h2>
          <p style={{ color: MUTED, fontSize: 16, marginBottom: 48, lineHeight: 1.7 }}>
            Join small business owners already using CotizaFlow to win more jobs and look more professional.
          </p>
          {submitted ? (
            <div style={{ background: CARDGREEN, border: `1px solid ${BORDER}`, borderRadius: 16, padding: 40 }}>
              <div style={{ fontSize: 48, marginBottom: 16 }}>📬</div>
              <div style={{ fontWeight: 900, fontSize: 24, color: TEXT, marginBottom: 8 }}>Check your email</div>
              <div style={{ color: MUTED, fontSize: 15, lineHeight: 1.6 }}>We sent a confirmation link to <strong style={{ color: GOLD }}>{email}</strong>. Tap <strong style={{ color: TEXT }}>Confirm your email</strong> in that message to activate your account and start your 14-day free trial. Don&apos;t see it? Check your spam folder.</div>
              <a href="/login" style={{ display: "inline-block", marginTop: 18, color: GOLD, fontWeight: 700, fontSize: 14 }}>Need a new link? Go to sign in →</a>
            </div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: 10, maxWidth: 460, margin: "0 auto" }}>
              <input type="email" placeholder="your@email.com" autoComplete="email" value={email} onChange={e => setEmail(e.target.value)}
                style={{ background: CARDGREEN, border: `1px solid ${BORDER}`, borderRadius: 8, color: TEXT, padding: "16px 20px", fontSize: 15, fontFamily: "inherit", outline: "none" }} />
              {[
                { v: password, set: setPassword, ph: "Create a password (8+ characters)" },
                { v: confirmPw, set: setConfirmPw, ph: "Confirm password" },
              ].map((f, i) => (
                <div key={i} style={{ position: "relative" }}>
                  <input type={showPw ? "text" : "password"} placeholder={f.ph} autoComplete="new-password" value={f.v} onChange={e => f.set(e.target.value)}
                    onKeyDown={e => e.key === 'Enter' && handleSignup()}
                    style={{ background: CARDGREEN, border: `1px solid ${BORDER}`, borderRadius: 8, color: TEXT, padding: "16px 20px", fontSize: 15, fontFamily: "inherit", outline: "none", width: "100%", boxSizing: "border-box", paddingRight: 52 }} />
                  <button type="button" onClick={() => setShowPw(s => !s)} aria-label={showPw ? "Hide password" : "Show password"}
                    style={{ position: "absolute", right: 8, top: "50%", transform: "translateY(-50%)", background: "none", border: "none", cursor: "pointer", color: showPw ? GOLD : MUTED, padding: 8, lineHeight: 0 }}>
                    {showPw
                      ? <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94"/><path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19"/><path d="M14.12 14.12a3 3 0 1 1-4.24-4.24"/><line x1="1" y1="1" x2="23" y2="23"/></svg>
                      : <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>}
                  </button>
                </div>
              ))}
              {confirmPw.length > 0 && (
                <div style={{ fontSize: 12, fontWeight: 600, textAlign: "left", color: confirmPw === password ? "#34d399" : "#f87171" }}>
                  {confirmPw === password ? "✓ Passwords match" : "✕ Passwords don't match yet"}
                </div>
              )}
              {error && <div style={{ color: "#f87171", fontSize: 13 }}>{error}</div>}
              <button onClick={handleSignup} disabled={loading} style={{
                background: `linear-gradient(135deg, ${GOLD}, #ffd166)`,
                color: "#000", border: "none",
                padding: "16px 28px", fontWeight: 900, fontSize: 14, borderRadius: 8,
                cursor: "pointer", fontFamily: "inherit", whiteSpace: "nowrap"
              }}>
                {loading ? "Creating account..." : "Get Access →"}
              </button>
              <div style={{ fontSize: 13, color: MUTED }}>Already have an account? <a href="/login" style={{ color: GOLD, fontWeight: 700 }}>Sign in</a></div>
            </div>
          )}
          <p style={{ fontSize: 12, color: MUTED, marginTop: 14 }}>
            By signing up, you agree to our <a href="/terms" style={{ color: MUTED }}>Terms of Service</a> and <a href="/privacy" style={{ color: MUTED }}>Privacy Policy</a>.
          </p>
        </div>
      </section>

      <footer style={{ position: "relative", zIndex: 1, borderTop: `1px solid ${BORDER}`, padding: "32px 48px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <Image src="/cotizaflow-mark.png" alt="CotizaFlow" width={28} height={28} style={{ borderRadius: 6, objectFit: "contain" }} />
          <span style={{ fontWeight: 800, color: TEXT }}>CotizaFlow</span>
          <span style={{ color: MUTED, fontSize: 13 }}>Built by Gumers Landscaping</span>
        </div>
        <div style={{ color: MUTED, fontSize: 13, display: "flex", gap: 16, flexWrap: "wrap" }}>
          <a href="/studio" style={{ color: MUTED, textDecoration: "none" }}>CotizaFlow Studio</a>
          <a href="/about" style={{ color: MUTED, textDecoration: "none" }}>About the Founder</a>
          <a href="/privacy" style={{ color: MUTED, textDecoration: "none" }}>Privacy</a>
          <a href="/terms" style={{ color: MUTED, textDecoration: "none" }}>Terms</a>
          <span>© 2026 CotizaFlow. All rights reserved.</span>
        </div>
      </footer>

    </div>
  )
}