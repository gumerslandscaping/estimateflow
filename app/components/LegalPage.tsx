import Image from 'next/image'
import type { ReactNode } from 'react'

// Shared layout for the Privacy Policy and Terms of Service pages.

export const LEGAL = {
  company: 'CotizaFlow LLC',
  email: 'gumerslandscaping@gmail.com',
  state: 'Illinois',
  updated: 'December 21, 2026',
}

const GOLD = '#f5a623'
const BG = '#0d1f0d'
const BORDER = '#2a4a2a'
const TEXT = '#e8f5e8'
const MUTED = '#9dbb9d'

export function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section style={{ marginTop: 40 }}>
      <h2 style={{ fontSize: 22, fontWeight: 800, color: TEXT, margin: '0 0 12px', letterSpacing: '-0.01em' }}>{title}</h2>
      <div style={{ display: 'grid', gap: 12 }}>{children}</div>
    </section>
  )
}

export default function LegalPage({ eyebrow, title, intro, children }: { eyebrow: string; title: string; intro: ReactNode; children: ReactNode }) {
  return (
    <div style={{ background: BG, color: MUTED, minHeight: '100vh', fontFamily: "'Segoe UI', sans-serif", fontSize: 16, lineHeight: 1.75 }}>
      <style>{`
        .legal a { color: ${GOLD}; }
        .legal ul { margin: 0; padding-left: 22px; display: grid; gap: 6px; }
        .legal strong { color: ${TEXT}; }
      `}</style>
      <nav style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '20px 24px', borderBottom: `1px solid ${BORDER}`, gap: 12, flexWrap: 'wrap' }}>
        <a href="/" style={{ display: 'flex', alignItems: 'center', gap: 10, textDecoration: 'none', color: TEXT }}>
          <Image src="/cotizaflow-mark.png" alt="CotizaFlow" width={36} height={36} style={{ borderRadius: 8, objectFit: 'contain' }} />
          <span style={{ lineHeight: 1.1 }}><span style={{ display: 'block', fontWeight: 900, fontSize: 18 }}>CotizaFlow</span><span style={{ display: 'block', fontSize: 10, color: MUTED, letterSpacing: '0.08em', textTransform: 'uppercase' }}>Built by Gumers Landscaping</span></span>
        </a>
        <div style={{ display: 'flex', gap: 16, alignItems: 'center', fontSize: 14 }}>
          <a href="/privacy" style={{ color: MUTED, textDecoration: 'none' }}>Privacy</a>
          <a href="/terms" style={{ color: MUTED, textDecoration: 'none' }}>Terms</a>
          <a href="/" style={{ color: MUTED, textDecoration: 'none' }}>Home</a>
        </div>
      </nav>

      <main className="legal" style={{ maxWidth: 760, margin: '0 auto', padding: '64px 24px 96px' }}>
        <div style={{ fontSize: 11, color: GOLD, fontWeight: 700, letterSpacing: '0.15em', textTransform: 'uppercase', marginBottom: 16 }}>{eyebrow}</div>
        <h1 style={{ fontSize: 44, fontWeight: 900, letterSpacing: '-0.03em', lineHeight: 1.1, margin: '0 0 12px', color: TEXT }}>{title}</h1>
        <p style={{ margin: '0 0 24px', fontSize: 14 }}>Last updated {LEGAL.updated}</p>
        <div style={{ fontSize: 17 }}>{intro}</div>
        {children}
        <p style={{ marginTop: 48, paddingTop: 24, borderTop: `1px solid ${BORDER}`, fontSize: 14 }}>
          Questions? Email <a href={`mailto:${LEGAL.email}`}>{LEGAL.email}</a>.
        </p>
      </main>
    </div>
  )
}
