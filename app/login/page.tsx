'use client'

import { useState } from 'react'
import { supabase } from '../../lib/supabase'
import Image from 'next/image'

export default function Login() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [isSignup, setIsSignup] = useState(false)
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState('')

  const handleSubmit = async () => {
    setLoading(true)
    setMessage('')

    if (isSignup) {
      const { data, error } = await supabase.auth.signUp({ email, password })
      if (error) {
        setMessage(error.message)
      } else if (data.session) {
        // Signed in right away: start the free trial in the app.
        window.location.href = '/dashboard'
        return
      } else {
        setMessage('✅ Account created! Check your email for a confirmation link, then sign in to start your 14-day free trial.')
      }
    } else {
      const { data, error } = await supabase.auth.signInWithPassword({ email, password })
      if (error) {
        setMessage(error.message)
      } else {
        const { data: profile } = await supabase
          .from('profiles')
          .select('approved')
          .eq('id', data.user.id)
          .single()

        if (!profile?.approved) {
          await supabase.auth.signOut()
          setMessage('This account has been paused. Email gumerslandscaping@gmail.com for help.')
        } else {
          // Came from "Go Pro" on the homepage? Land on the Billing tab.
          const next = new URLSearchParams(window.location.search).get('next')
          window.location.href = next === 'billing' ? '/dashboard?tab=billing' : '/dashboard'
        }
      }
    }
    setLoading(false)
  }

  const BG = "#0d1f0d"
  const CARD = "#152615"
  const BORDER = "#2a4a2a"
  const TEXT = "#e8f5e8"
  const MUTED = "#6b8f6b"
  const ACCENT = "#f5a623"

  return (
    <div style={{ background: BG, minHeight: "100vh", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 20, padding: "24px 16px", fontFamily: "'Segoe UI', sans-serif" }}>
      {/* Switch between the public homepage and the app */}
      <div style={{ display: "flex", background: CARD, border: `1px solid ${BORDER}`, borderRadius: 10, padding: 4 }}>
        <a href="/" style={{ padding: "8px 18px", fontSize: 13, fontWeight: 600, color: MUTED, textDecoration: "none", borderRadius: 7 }}>🏠 Home</a>
        <span style={{ padding: "8px 18px", fontSize: 13, fontWeight: 700, color: "#000", background: ACCENT, borderRadius: 7 }}>Sign In</span>
      </div>
      <div style={{ background: CARD, border: `1px solid ${BORDER}`, borderRadius: 16, padding: 40, width: "100%", maxWidth: 420, boxSizing: "border-box" }}>
        
        <div style={{ textAlign: "center", marginBottom: 32 }}>
          <Image src="/logo.png" alt="Gumers Landscaping" width={64} height={64} style={{ borderRadius: 12, objectFit: "contain", marginBottom: 12 }} />
          <div style={{ fontSize: 22, fontWeight: 800, color: TEXT }}>CotizaFlow</div>
          <div style={{ fontSize: 12, color: ACCENT, fontWeight: 600, letterSpacing: "0.08em", textTransform: "uppercase" }}>by Gumers Landscaping</div>
        </div>

        <div style={{ marginBottom: 16 }}>
          <label style={{ display: "block", fontSize: 11, color: MUTED, fontWeight: 600, marginBottom: 6, textTransform: "uppercase", letterSpacing: "0.06em" }}>Email</label>
          <input
            type="email"
            value={email}
            onChange={e => setEmail(e.target.value)}
            placeholder="your@email.com"
            style={{ width: "100%", background: BG, border: `1px solid ${BORDER}`, borderRadius: 8, color: TEXT, padding: "10px 14px", fontSize: 14, fontFamily: "inherit", outline: "none", boxSizing: "border-box" }}
          />
        </div>

        <div style={{ marginBottom: 24 }}>
          <label style={{ display: "block", fontSize: 11, color: MUTED, fontWeight: 600, marginBottom: 6, textTransform: "uppercase", letterSpacing: "0.06em" }}>Password</label>
          <input
            type="password"
            value={password}
            onChange={e => setPassword(e.target.value)}
            placeholder="••••••••"
            onKeyDown={e => e.key === 'Enter' && handleSubmit()}
            style={{ width: "100%", background: BG, border: `1px solid ${BORDER}`, borderRadius: 8, color: TEXT, padding: "10px 14px", fontSize: 14, fontFamily: "inherit", outline: "none", boxSizing: "border-box" }}
          />
        </div>

        {message && (
          <div style={{ marginBottom: 16, padding: "10px 14px", background: message.startsWith('✅') ? "#064e3b" : message.startsWith('⏳') ? "#1e3a5f" : "#450a0a", borderRadius: 8, fontSize: 13, color: TEXT }}>
            {message}
          </div>
        )}

        <button
          onClick={handleSubmit}
          disabled={loading}
          style={{ width: "100%", background: ACCENT, color: "#000", border: "none", borderRadius: 8, padding: "12px", fontWeight: 800, fontSize: 15, cursor: "pointer", fontFamily: "inherit" }}
        >
          {loading ? "Please wait..." : isSignup ? "Create Account" : "Sign In"}
        </button>

        <div style={{ textAlign: "center", marginTop: 20 }}>
          <button
            onClick={() => { setIsSignup(!isSignup); setMessage('') }}
            style={{ background: "none", border: "none", color: MUTED, cursor: "pointer", fontSize: 13, fontFamily: "inherit" }}
          >
            {isSignup ? "Already have an account? Sign in" : "Don't have an account? Sign up"}
          </button>
          {isSignup && (
            <p style={{ fontSize: 12, color: MUTED, margin: "10px 0 0" }}>
              By signing up, you agree to our <a href="/terms" style={{ color: MUTED }}>Terms</a> and <a href="/privacy" style={{ color: MUTED }}>Privacy Policy</a>.
            </p>
          )}
        </div>
      </div>
    </div>
  )
}