'use client'

import { useEffect, useState } from 'react'
import { supabase } from '../../lib/supabase'
import Image from 'next/image'

type Mode = 'signin' | 'signup' | 'check-email' | 'forgot' | 'reset'
type Note = { kind: 'ok' | 'info' | 'error'; text: string } | null

const BG = "#0d1f0d"
const CARD = "#152615"
const BORDER = "#2a4a2a"
const TEXT = "#e8f5e8"
const MUTED = "#6b8f6b"
const ACCENT = "#f5a623"

const inputStyle: React.CSSProperties = { width: "100%", background: BG, border: `1px solid ${BORDER}`, borderRadius: 8, color: TEXT, padding: "11px 14px", fontSize: 15, fontFamily: "inherit", outline: "none", boxSizing: "border-box" }
const labelStyle: React.CSSProperties = { display: "block", fontSize: 11, color: MUTED, fontWeight: 600, marginBottom: 6, textTransform: "uppercase", letterSpacing: "0.06em" }

// Cleans up a typed or pasted email: drops spaces, hidden characters and stray symbols like * or quotes.
const cleanEmail = (v: string) => v.normalize('NFKC').replace(/[\s\u200B-\u200D\uFEFF*"'<>()\[\],;:]/g, '').replace(/^mailto:/i, '').toLowerCase()
const EMAIL_OK = /^[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}$/

// Where the confirmation and reset links in our emails send people
const backHere = () => `${window.location.origin}/login`

// Password box with an eye button to show or hide what was typed
function PasswordInput({ label, value, onChange, show, onToggle, onEnter, autoComplete }: {
  label: string; value: string; onChange: (v: string) => void; show: boolean; onToggle: () => void; onEnter?: () => void; autoComplete: string
}) {
  return (
    <div style={{ marginBottom: 16 }}>
      <label style={labelStyle}>{label}</label>
      <div style={{ position: "relative" }}>
        <input
          type={show ? "text" : "password"}
          value={value}
          onChange={e => onChange(e.target.value)}
          placeholder="••••••••"
          autoComplete={autoComplete}
          onKeyDown={e => e.key === 'Enter' && onEnter?.()}
          style={{ ...inputStyle, paddingRight: 48 }}
        />
        <button type="button" onClick={onToggle} aria-label={show ? "Hide password" : "Show password"} title={show ? "Hide password" : "Show password"}
          style={{ position: "absolute", right: 6, top: "50%", transform: "translateY(-50%)", background: "none", border: "none", cursor: "pointer", color: show ? ACCENT : MUTED, padding: 8, lineHeight: 0 }}>
          {show ? (
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94"/><path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19"/><path d="M14.12 14.12a3 3 0 1 1-4.24-4.24"/><line x1="1" y1="1" x2="23" y2="23"/></svg>
          ) : (
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
          )}
        </button>
      </div>
    </div>
  )
}

export default function Login() {
  const [mode, setMode] = useState<Mode>('signin')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [show, setShow] = useState(false)
  const [loading, setLoading] = useState(false)
  const [note, setNote] = useState<Note>(null)
  const [resendWait, setResendWait] = useState(0)

  // Arriving from an email link: confirm-email signs them in; reset-password opens the new-password form.
  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    const hash = window.location.hash
    if (hash.includes('error_description')) {
      const msg = decodeURIComponent((hash.match(/error_description=([^&]+)/) || [])[1] || '').replace(/\+/g, ' ')
      setNote({ kind: 'error', text: `That link didn't work${msg ? ` (${msg})` : ''}. Links expire after a while. Sign in, or ask for a new one.` })
    }
    if (params.get('mode') === 'signup') setMode('signup')
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event) => {
      if (event === 'PASSWORD_RECOVERY') { setMode('reset'); setNote({ kind: 'info', text: 'Choose a new password for your account.' }); return }
      if (event === 'SIGNED_IN' && (hash.includes('type=signup') || hash.includes('type=email') || params.get('confirmed') === '1')) {
        setNote({ kind: 'ok', text: '✅ Email confirmed! Opening your dashboard…' })
        setTimeout(() => { window.location.href = '/dashboard' }, 900)
      }
    })
    return () => subscription.unsubscribe()
  }, [])

  // Count down before another confirmation email can be sent
  useEffect(() => {
    if (resendWait <= 0) return
    const t = setTimeout(() => setResendWait(w => w - 1), 1000)
    return () => clearTimeout(t)
  }, [resendWait])

  const switchTo = (m: Mode) => { setMode(m); setNote(null); setPassword(''); setConfirm(''); setShow(false) }

  const resend = async () => {
    if (!email) { setNote({ kind: 'error', text: 'Type your email first.' }); return }
    const { error } = await supabase.auth.resend({ type: 'signup', email: cleanEmail(email), options: { emailRedirectTo: `${backHere()}?confirmed=1` } })
    if (error) setNote({ kind: 'error', text: error.message })
    else { setNote({ kind: 'ok', text: `✅ We sent a new confirmation link to ${email}.` }); setResendWait(60) }
  }

  const signUp = async () => {
    const e = cleanEmail(email)
    if (!EMAIL_OK.test(e)) { setNote({ kind: 'error', text: 'That email doesn\'t look right. Type it like name@gmail.com, with no spaces or symbols around it.' }); return }
    if (password.length < 8) { setNote({ kind: 'error', text: 'Your password needs at least 8 characters.' }); return }
    if (password !== confirm) { setNote({ kind: 'error', text: "The passwords don't match. Type the same password in both boxes." }); return }
    setLoading(true)
    const { data, error } = await supabase.auth.signUp({ email: e, password, options: { emailRedirectTo: `${backHere()}?confirmed=1` } })
    setLoading(false)
    if (error) { setNote({ kind: 'error', text: error.message }); return }
    // Supabase hides whether an email is already registered: an existing account comes back with no identities.
    if (data.user && Array.isArray(data.user.identities) && data.user.identities.length === 0) {
      setNote({ kind: 'error', text: 'An account with this email already exists. Sign in instead, or reset your password.' })
      return
    }
    setEmail(e); setPassword(''); setConfirm(''); setShow(false)
    setMode('check-email'); setNote(null); setResendWait(60)
  }

  const signIn = async () => {
    setLoading(true)
    const { data, error } = await supabase.auth.signInWithPassword({ email: cleanEmail(email), password })
    if (error) {
      setLoading(false)
      if (/confirm/i.test(error.message)) {
        setNote({ kind: 'info', text: `⏳ Please confirm your email first. We sent a link to ${email.trim()} when you signed up.` })
      } else if (/invalid login/i.test(error.message)) {
        setNote({ kind: 'error', text: "That email and password don't match. Check them, or reset your password." })
      } else setNote({ kind: 'error', text: error.message })
      return
    }
    const { data: profile } = await supabase.from('profiles').select('approved').eq('id', data.user.id).single()
    if (!profile?.approved) {
      await supabase.auth.signOut()
      setLoading(false)
      setNote({ kind: 'error', text: 'This account has been paused. Email gumerslandscaping@gmail.com for help.' })
      return
    }
    // Came from "Go Pro" on the homepage? Land on the Billing tab.
    const next = new URLSearchParams(window.location.search).get('next')
    window.location.href = next === 'billing' ? '/dashboard?tab=billing' : '/dashboard'
  }

  const forgot = async () => {
    if (!EMAIL_OK.test(cleanEmail(email))) { setNote({ kind: 'error', text: 'Enter the email you signed up with.' }); return }
    setLoading(true)
    const { error } = await supabase.auth.resetPasswordForEmail(cleanEmail(email), { redirectTo: backHere() })
    setLoading(false)
    if (error) setNote({ kind: 'error', text: error.message })
    else setNote({ kind: 'ok', text: `✅ If ${email.trim()} has an account, a reset link is on its way. Check your inbox.` })
  }

  const saveNewPassword = async () => {
    if (password.length < 8) { setNote({ kind: 'error', text: 'Your password needs at least 8 characters.' }); return }
    if (password !== confirm) { setNote({ kind: 'error', text: "The passwords don't match." }); return }
    setLoading(true)
    const { error } = await supabase.auth.updateUser({ password })
    setLoading(false)
    if (error) { setNote({ kind: 'error', text: error.message }); return }
    setNote({ kind: 'ok', text: '✅ Password updated! Opening your dashboard…' })
    setTimeout(() => { window.location.href = '/dashboard' }, 900)
  }

  const submit = () => {
    if (loading) return
    setNote(null)
    if (mode === 'signup') signUp()
    else if (mode === 'signin') signIn()
    else if (mode === 'forgot') forgot()
    else if (mode === 'reset') saveNewPassword()
  }

  const noteBg = note?.kind === 'ok' ? "#064e3b" : note?.kind === 'info' ? "#1e3a5f" : "#450a0a"
  const title = { signin: 'Welcome back', signup: 'Create your account', 'check-email': 'Check your email', forgot: 'Reset your password', reset: 'Choose a new password' }[mode]
  const subtitle = {
    signin: 'Sign in to your CotizaFlow account.',
    signup: 'Start your 14-day free trial. No card needed.',
    'check-email': '',
    forgot: "Enter your email and we'll send you a link to set a new password.",
    reset: 'Pick something at least 8 characters long.',
  }[mode]
  const link: React.CSSProperties = { background: "none", border: "none", color: ACCENT, cursor: "pointer", fontSize: 13, fontFamily: "inherit", padding: 0, fontWeight: 600 }

  return (
    <div style={{ background: BG, minHeight: "100vh", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 20, padding: "24px 16px", fontFamily: "'Segoe UI', sans-serif" }}>
      <div style={{ display: "flex", background: CARD, border: `1px solid ${BORDER}`, borderRadius: 10, padding: 4 }}>
        <a href="/" style={{ padding: "8px 18px", fontSize: 13, fontWeight: 600, color: MUTED, textDecoration: "none", borderRadius: 7 }}>🏠 Home</a>
        <span style={{ padding: "8px 18px", fontSize: 13, fontWeight: 700, color: "#000", background: ACCENT, borderRadius: 7 }}>{mode === 'signup' ? 'Sign Up' : 'Sign In'}</span>
      </div>

      <div style={{ background: CARD, border: `1px solid ${BORDER}`, borderRadius: 16, padding: "36px 32px", width: "100%", maxWidth: 420, boxSizing: "border-box" }}>
        <div style={{ textAlign: "center", marginBottom: 26 }}>
          <Image src="/cotizaflow-mark.png" alt="CotizaFlow" width={60} height={60} style={{ borderRadius: 14, objectFit: "contain", display: "block", margin: "0 auto 8px" }} />
          <div style={{ fontSize: 15, fontWeight: 900, color: TEXT, letterSpacing: "-0.01em" }}>Cotiza<span style={{ color: ACCENT }}>Flow</span></div>
          <div style={{ fontSize: 10, color: MUTED, fontWeight: 600, letterSpacing: "0.12em", textTransform: "uppercase", marginBottom: 16 }}>Built by Gumers Landscaping</div>
          <div style={{ fontSize: 22, fontWeight: 800, color: TEXT }}>{title}</div>
          {subtitle && <div style={{ fontSize: 13, color: MUTED, marginTop: 6, lineHeight: 1.5 }}>{subtitle}</div>}
        </div>

        {mode === 'check-email' ? (
          <div style={{ textAlign: "center" }}>
            <div style={{ fontSize: 44, marginBottom: 10 }}>📬</div>
            <div style={{ fontSize: 15, color: TEXT, lineHeight: 1.6 }}>
              We sent a confirmation link to<br /><strong style={{ color: ACCENT }}>{email}</strong>
            </div>
            <div style={{ fontSize: 13, color: MUTED, lineHeight: 1.6, margin: "12px 0 20px" }}>
              Open the email from <strong style={{ color: TEXT }}>CotizaFlow</strong> and tap <strong style={{ color: TEXT }}>Confirm your email</strong>. Then you&apos;re in. Don&apos;t see it? Check your spam or promotions folder.
            </div>
            {note && <div style={{ marginBottom: 16, padding: "10px 14px", background: noteBg, borderRadius: 8, fontSize: 13, color: TEXT, textAlign: "left" }}>{note.text}</div>}
            <button onClick={resend} disabled={resendWait > 0}
              style={{ width: "100%", background: resendWait > 0 ? BORDER : ACCENT, color: resendWait > 0 ? MUTED : "#000", border: "none", borderRadius: 8, padding: "12px", fontWeight: 800, fontSize: 15, cursor: resendWait > 0 ? "default" : "pointer", fontFamily: "inherit" }}>
              {resendWait > 0 ? `Resend email in ${resendWait}s` : 'Resend confirmation email'}
            </button>
            <div style={{ marginTop: 18, display: "flex", justifyContent: "space-between" }}>
              <button onClick={() => switchTo('signup')} style={link}>Use a different email</button>
              <button onClick={() => switchTo('signin')} style={link}>Go to sign in</button>
            </div>
          </div>
        ) : (
          <>
            {mode !== 'reset' && (
              <div style={{ marginBottom: 16 }}>
                <label style={labelStyle}>Email</label>
                <input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="your@email.com" autoComplete="email"
                  onKeyDown={e => e.key === 'Enter' && submit()} style={inputStyle} />
              </div>
            )}

            {mode !== 'forgot' && (
              <PasswordInput label={mode === 'reset' ? 'New password' : 'Password'} value={password} onChange={setPassword} show={show} onToggle={() => setShow(s => !s)}
                onEnter={mode === 'signin' ? submit : undefined} autoComplete={mode === 'signin' ? 'current-password' : 'new-password'} />
            )}

            {(mode === 'signup' || mode === 'reset') && (
              <>
                <PasswordInput label="Confirm password" value={confirm} onChange={setConfirm} show={show} onToggle={() => setShow(s => !s)} onEnter={submit} autoComplete="new-password" />
                {confirm.length > 0 && (
                  <div style={{ marginTop: -8, marginBottom: 14, fontSize: 12, fontWeight: 600, color: confirm === password ? "#34d399" : "#f87171" }}>
                    {confirm === password ? '✓ Passwords match' : "✕ Passwords don't match yet"}
                  </div>
                )}
                {password.length > 0 && password.length < 8 && (
                  <div style={{ marginTop: -6, marginBottom: 14, fontSize: 12, color: MUTED }}>Use at least 8 characters ({password.length}/8).</div>
                )}
              </>
            )}

            {mode === 'signin' && (
              <div style={{ textAlign: "right", marginTop: -6, marginBottom: 18 }}>
                <button onClick={() => switchTo('forgot')} style={{ ...link, fontWeight: 500, color: MUTED }}>Forgot password?</button>
              </div>
            )}

            {note && (
              <div style={{ marginBottom: 16, padding: "10px 14px", background: noteBg, borderRadius: 8, fontSize: 13, color: TEXT, lineHeight: 1.5 }}>
                {note.text}
                {mode === 'signin' && /confirm your email/i.test(note.text) && (
                  <div style={{ marginTop: 8 }}>
                    <button onClick={resend} disabled={resendWait > 0} style={{ ...link, fontSize: 13 }}>{resendWait > 0 ? `Resend in ${resendWait}s` : 'Resend confirmation email'}</button>
                  </div>
                )}
              </div>
            )}

            <button onClick={submit} disabled={loading}
              style={{ width: "100%", background: ACCENT, color: "#000", border: "none", borderRadius: 8, padding: "13px", fontWeight: 800, fontSize: 15, cursor: "pointer", fontFamily: "inherit", opacity: loading ? 0.7 : 1 }}>
              {loading ? "Please wait…" : { signin: 'Sign In', signup: 'Create Account', forgot: 'Send reset link', reset: 'Save new password', 'check-email': '' }[mode]}
            </button>

            <div style={{ textAlign: "center", marginTop: 20, fontSize: 13, color: MUTED }}>
              {mode === 'signin' && <>Don&apos;t have an account? <button onClick={() => switchTo('signup')} style={link}>Sign up free</button></>}
              {mode === 'signup' && <>Already have an account? <button onClick={() => switchTo('signin')} style={link}>Sign in</button></>}
              {mode === 'forgot' && <button onClick={() => switchTo('signin')} style={link}>← Back to sign in</button>}
              {mode === 'signup' && (
                <p style={{ fontSize: 12, color: MUTED, margin: "12px 0 0" }}>
                  By signing up, you agree to our <a href="/terms" style={{ color: MUTED }}>Terms</a> and <a href="/privacy" style={{ color: MUTED }}>Privacy Policy</a>.
                </p>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  )
}
