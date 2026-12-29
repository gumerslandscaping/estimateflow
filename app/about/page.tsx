import type { Metadata } from 'next'
import Image from 'next/image'

// Towns and counties Gumers Landscaping serves (Chicago's Northwest Suburbs).
const TOWNS = [
  'Palatine', 'Inverness', 'Barrington', 'South Barrington', 'Lake Barrington', 'Kildeer',
  'Lake Zurich', 'Hoffman Estates', 'Arlington Heights', 'Rolling Meadows', 'Schaumburg',
  'Cary', 'Crystal Lake', 'Algonquin',
]
const COUNTIES = ['Cook County', 'Lake County', 'McHenry County', 'Kane County']

export const metadata: Metadata = {
  title: 'Elvis Teran | Owner of Gumers Landscaping & Founder of CotizaFlow | Palatine, IL',
  description:
    "Elvis Teran is the owner of Gumers Landscaping and the founder of CotizaFlow. Based in Palatine, Illinois, serving Chicago's Northwest Suburbs, including Inverness, Barrington, Cary, Crystal Lake, and Cook, Lake, McHenry, and Kane Counties.",
  keywords: [
    'Elvis Teran', 'Gumers Landscaping', 'CotizaFlow', 'Palatine landscaping', 'Northwest Suburbs landscaper',
    ...TOWNS.map(t => `${t} landscaping`), ...COUNTIES,
  ],
  alternates: { canonical: '/about' },
  openGraph: {
    title: 'Elvis Teran | Owner of Gumers Landscaping & Founder of CotizaFlow',
    description: "Palatine, IL business owner serving Chicago's Northwest Suburbs. Owner of Gumers Landscaping and founder of CotizaFlow.",
    url: 'https://cotizaflow.com/about',
    type: 'profile',
    images: [{ url: '/icon-512.png', width: 512, height: 512, alt: 'CotizaFlow logo' }],
  },
}

const STORY = [
  "My parents grew up in Mexico with very little. They came from extremely humble beginnings, and everything they built, they built with their own hands. That's the foundation this business stands on.",
  "My father, Gumer, began his career in landscaping two decades ago, working alongside George at the Cutting Edge in Palatine. On weekends he took on side jobs, and I was right there beside him, starting at just 12 years old. My mother worked alongside us, and when my three sisters were young, they pitched in too. Gumers Landscaping wasn't built by one man. It was built by a family that refused to quit.",
  "When COVID hit in 2020, I made a decision to raise my discipline. I started boxing in freezing temperatures and going to the gym every single day to train my mind as much as my body, preparing myself mentally for what was ahead. I started working 16-hour days and 90-hour weeks, and I kept that pace all the way until 2025 without taking a single day off. I worked full time at the Cutting Edge, part time at The Home Depot, and side jobs every weekend, all while earning my Associate of Arts degree in 2021.",
  "Then in 2022, everything changed. My father was gravely injured and couldn't work for the year. It was one of the toughest moments of my life. I had a spot waiting for me at college, but walking away from my family is not something my character allows, so I stepped up and vowed never to give up. Knowing that God was with me, and knowing that there are people out there who have been through far worse, gave me a sense of duty. Out of respect for everyone who is suffering, I kept going, and the discipline I had built carried me through. My mother stepped back in to help me, just like she did when we were kids. Even from his wheelchair at the time, my father never stopped guiding me through the work. I admire his work ethic, and I see it as my duty to carry on what we built together.",
  "I have faith that God will continue to give us grace through our hard work and dedication, and I will never give up on my family, just as they never gave up on me. My father came from nothing and built a life for our family with his own two hands, and even when his body was broken, his spirit never was. He truly did it, and I admire him more than words can say. I established Gumers Landscaping in 2024, and carrying his name is the greatest honor of my life. Every day, that same work ethic goes into CotizaFlow.",
]

const PHOTOS = [
  { src: '/story/elvis-teran.jpg', alt: 'Elvis Teran, owner of Gumers Landscaping and founder of CotizaFlow', caption: 'Elvis Teran' },
  { src: '/story/elvis-and-father.jpg', alt: 'Elvis Teran with his father Gumer', caption: 'Elvis and his father, Gumer' },
  { src: '/story/mother-and-father-2022.jpg', alt: "Elvis's mother pushing his father in a wheelchair in 2022", caption: "2022: my mother by my father's side after his injury" },
  { src: '/story/father-at-work.jpg', alt: 'Gumer trimming hedges on a landscaping job', caption: 'My father, Gumer, at work' },
]

const GOLD = '#f5a623'
const BG = '#0d1f0d'
const CARD = '#152615'
const BORDER = '#2a4a2a'
const TEXT = '#e8f5e8'
const MUTED = '#8fb08f'

// Read by search engines only: who Elvis is, the two companies he owns, and where Gumers Landscaping works.
const areaServed = [
  { '@type': 'City', name: 'Chicago', containedInPlace: { '@type': 'State', name: 'Illinois' } },
  ...TOWNS.map(name => ({ '@type': 'City', name, containedInPlace: { '@type': 'State', name: 'Illinois' } })),
  ...COUNTIES.map(name => ({ '@type': 'AdministrativeArea', name: `${name}, Illinois` })),
]

const gumers = {
  '@type': 'HomeAndConstructionBusiness',
  '@id': 'https://cotizaflow.com/about#gumers-landscaping',
  name: 'Gumers Landscaping',
  url: 'https://gumerslandscape.com',
  telephone: '+1-224-440-6704',
  foundingDate: '2024',
  description: "Landscaping, hardscaping, lawn care, and snow removal serving Chicago's Northwest Suburbs.",
  address: { '@type': 'PostalAddress', addressLocality: 'Palatine', addressRegion: 'IL', postalCode: '60074', addressCountry: 'US' },
  areaServed,
  founder: { '@id': 'https://cotizaflow.com/about#elvis' },
  knowsAbout: ['Landscaping', 'Hardscaping', 'Lawn care', 'Snow removal'],
}

const personJsonLd = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'ProfilePage',
      url: 'https://cotizaflow.com/about',
      mainEntity: { '@id': 'https://cotizaflow.com/about#elvis' },
    },
    {
      '@type': 'Person',
      '@id': 'https://cotizaflow.com/about#elvis',
      name: 'Elvis Teran',
      alternateName: 'E',
      jobTitle: 'Owner of Gumers Landscaping and Founder of CotizaFlow',
      url: 'https://cotizaflow.com/about',
      image: 'https://cotizaflow.com/story/elvis-teran.jpg',
      homeLocation: { '@type': 'City', name: 'Palatine', containedInPlace: { '@type': 'State', name: 'Illinois' } },
      worksFor: [{ '@id': 'https://cotizaflow.com/about#gumers-landscaping' }, { '@id': 'https://cotizaflow.com/#org' }],
      owns: [{ '@id': 'https://cotizaflow.com/about#gumers-landscaping' }, { '@id': 'https://cotizaflow.com/#org' }],
      sameAs: ['https://www.linkedin.com/in/elvisteran1'],
      knowsAbout: ['Landscaping', 'Hardscaping', 'Snow removal', 'Estimating software', 'Invoicing software', 'Small business'],
    },
    gumers,
    {
      '@type': 'Organization',
      '@id': 'https://cotizaflow.com/#org',
      name: 'CotizaFlow',
      url: 'https://cotizaflow.com',
      founder: { '@id': 'https://cotizaflow.com/about#elvis' },
    },
  ],
}

export default function AboutPage() {
  return (
    <div style={{ background: BG, color: TEXT, minHeight: '100vh', fontFamily: "'Segoe UI', sans-serif" }}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(personJsonLd) }} />

      <nav style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '20px 24px', borderBottom: `1px solid ${BORDER}`, gap: 12, flexWrap: 'wrap' }}>
        <a href="/" style={{ display: 'flex', alignItems: 'center', gap: 10, textDecoration: 'none', color: TEXT }}>
          <Image src="/cotizaflow-mark.png" alt="CotizaFlow" width={36} height={36} style={{ borderRadius: 8, objectFit: 'contain' }} />
          <span style={{ lineHeight: 1.1 }}><span style={{ display: 'block', fontWeight: 900, fontSize: 18 }}>CotizaFlow</span><span style={{ display: 'block', fontSize: 10, color: MUTED, letterSpacing: '0.08em', textTransform: 'uppercase' }}>Built by Gumers Landscaping</span></span>
        </a>
        <div style={{ display: 'flex', gap: 16, alignItems: 'center' }}>
          <a href="/" style={{ color: MUTED, textDecoration: 'none', fontSize: 14 }}>Home</a>
          <a href="/login" style={{ color: '#000', background: GOLD, padding: '8px 16px', borderRadius: 8, fontWeight: 800, fontSize: 13, textDecoration: 'none' }}>Sign In</a>
        </div>
      </nav>

      <main style={{ maxWidth: 760, margin: '0 auto', padding: '64px 24px 80px' }}>
        <div style={{ fontSize: 11, color: GOLD, fontWeight: 700, letterSpacing: '0.15em', textTransform: 'uppercase', marginBottom: 16 }}>About the Founder</div>
        <h1 style={{ fontSize: 44, fontWeight: 900, letterSpacing: '-0.03em', lineHeight: 1.1, margin: '0 0 24px' }}>
          Elvis Teran
        </h1>
        <p style={{ fontSize: 18, color: GOLD, fontWeight: 600, margin: '0 0 32px' }}>
          Owner of Gumers Landscaping · Founder of CotizaFlow · Chicago, IL
        </p>

        <div style={{ display: 'grid', gap: 18, fontSize: 17, lineHeight: 1.8, color: MUTED }}>
          <p style={{ margin: 0 }}>
            Elvis Teran is the owner of <strong style={{ color: TEXT }}>Gumers Landscaping</strong>, a landscaping company based in Palatine, Illinois, serving Chicago&apos;s Northwest Suburbs since 2024. The company provides landscaping, hardscaping, lawn care, and snow removal for homeowners and properties throughout the area.
          </p>
          <p style={{ margin: 0 }}>
            Running the business day to day showed him how much time contractors lose to paperwork. Estimates were written by hand, invoices were built one at a time, and keeping track of payments took far too long. So Elvis built his own solution: <strong style={{ color: TEXT }}>CotizaFlow</strong>, estimating and invoicing software designed for landscapers and the trades.
          </p>
          <p style={{ margin: 0 }}>
            With CotizaFlow, contractors can send professional estimates and invoices in minutes from their phone, turn an estimate into an invoice with one tap, and see who has paid at a glance. Elvis uses it every day at Gumers Landscaping, and he built it to help other hardworking business owners do the same.
          </p>
        </div>

        <section style={{ marginTop: 48 }}>
          <div style={{ fontSize: 11, color: GOLD, fontWeight: 700, letterSpacing: '0.15em', textTransform: 'uppercase', marginBottom: 12 }}>My Story</div>
          <h2 style={{ fontSize: 32, fontWeight: 900, letterSpacing: '-0.02em', lineHeight: 1.15, margin: '0 0 24px' }}>Built on my father&apos;s name</h2>
          <div style={{ display: 'grid', gap: 18, fontSize: 17, lineHeight: 1.8, color: MUTED }}>
            {STORY.map((p, i) => <p key={i} style={{ margin: 0 }}>{p}</p>)}
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: 14, marginTop: 32 }}>
            {PHOTOS.map(ph => (
              <figure key={ph.src} style={{ margin: 0 }}>
                <img src={ph.src} alt={ph.alt} loading="lazy" style={{ width: '100%', aspectRatio: '3 / 4', objectFit: 'cover', objectPosition: 'top', borderRadius: 12, border: `1px solid ${BORDER}`, display: 'block' }} />
                <figcaption style={{ fontSize: 13, color: MUTED, marginTop: 8, lineHeight: 1.4 }}>{ph.caption}</figcaption>
              </figure>
            ))}
          </div>
          <p style={{ margin: '28px 0 0', fontWeight: 700, color: TEXT }}>
            — <span style={{ color: GOLD }}>Elvis Teran</span>, Owner of Gumers Landscaping · Founder of CotizaFlow
          </p>
        </section>

        <section style={{ marginTop: 40, background: CARD, border: `1px solid ${BORDER}`, borderRadius: 14, padding: 24 }}>
          <h2 style={{ fontSize: 13, color: GOLD, fontWeight: 700, letterSpacing: '0.12em', textTransform: 'uppercase', margin: '0 0 12px' }}>
            Gumers Landscaping Service Area
          </h2>
          <p style={{ fontSize: 15, lineHeight: 1.8, color: MUTED, margin: '0 0 14px' }}>
            Based in Palatine, Illinois, Gumers Landscaping serves homeowners and properties across Chicago&apos;s Northwest Suburbs,
            including {TOWNS.slice(0, -1).join(', ')}, and {TOWNS[TOWNS.length - 1]}, throughout {COUNTIES.slice(0, -1).join(', ')}, and {COUNTIES[COUNTIES.length - 1]}.
          </p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            {TOWNS.map(t => (
              <span key={t} style={{ fontSize: 13, color: TEXT, border: `1px solid ${BORDER}`, borderRadius: 100, padding: '5px 12px' }}>{t}, IL</span>
            ))}
          </div>
        </section>

        <div style={{ marginTop: 40, display: 'flex', gap: 12, flexWrap: 'wrap' }}>
          <a href="/#signup" style={{ background: GOLD, color: '#000', padding: '14px 26px', borderRadius: 10, fontWeight: 900, textDecoration: 'none' }}>Try CotizaFlow Free →</a>
          <a href="https://gumerslandscape.com" style={{ border: `1px solid ${BORDER}`, background: CARD, color: TEXT, padding: '14px 26px', borderRadius: 10, fontWeight: 700, textDecoration: 'none' }}>Visit Gumers Landscaping</a>
          <a href="https://www.linkedin.com/in/elvisteran1" rel="me" style={{ border: `1px solid ${BORDER}`, background: CARD, color: TEXT, padding: '14px 26px', borderRadius: 10, fontWeight: 700, textDecoration: 'none' }}>Elvis Teran on LinkedIn</a>
        </div>
      </main>

      <footer style={{ borderTop: `1px solid ${BORDER}`, padding: '24px', textAlign: 'center', color: MUTED, fontSize: 13 }}>
        © 2026 CotizaFlow · Built by Elvis Teran in Chicago
      </footer>
    </div>
  )
}
