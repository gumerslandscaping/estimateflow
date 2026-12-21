import type { Metadata } from 'next'
import LegalPage, { Section, LEGAL } from '../components/LegalPage'

export const metadata: Metadata = {
  title: 'Privacy Policy | CotizaFlow',
  description: 'How CotizaFlow collects, uses and protects your information.',
  alternates: { canonical: '/privacy' },
}

export default function PrivacyPage() {
  return (
    <LegalPage
      eyebrow="Legal"
      title="Privacy Policy"
      intro={
        <p style={{ margin: 0 }}>
          This policy explains what information {LEGAL.company} (&quot;CotizaFlow,&quot; &quot;we&quot; or &quot;us&quot;) collects when you use
          cotizaflow.com, the CotizaFlow app and CotizaFlow Studio, how we use it, and the choices you have.
        </p>
      }
    >
      <Section title="Information we collect">
        <ul>
          <li><strong>Account information.</strong> Your email address and a password when you sign up. Your password is handled by our sign-in provider, and we never see it.</li>
          <li><strong>Business information.</strong> What you add to your account, such as your business name, logo, contact details, services, prices and document wording.</li>
          <li><strong>Your customers&apos; information.</strong> Names, email addresses, phone numbers, addresses and job details you enter for your own customers, plus the estimates and invoices you create.</li>
          <li><strong>Billing information.</strong> Payments are processed by Stripe. Your card number goes straight to Stripe and is never stored by us. We keep your subscription status and billing history.</li>
          <li><strong>Technical information.</strong> Like most websites, our hosting provider records basic information such as your IP address, browser type and the pages you visit, to keep the site running and secure.</li>
        </ul>
      </Section>

      <Section title="CotizaFlow Studio">
        <p style={{ margin: 0 }}>
          Drawings, settings, prices and paver photos you use in CotizaFlow Studio are saved in your own web browser on your device.
          They are not sent to us. Clearing your browser data or switching devices will remove them.
        </p>
      </Section>

      <Section title="How we use your information">
        <ul>
          <li>To run your account and provide CotizaFlow&apos;s features, such as creating, saving and sending estimates and invoices.</li>
          <li>To send estimates, invoices and messages to your customers when you ask us to.</li>
          <li>To process payments and manage your subscription.</li>
          <li>To answer your questions and send you important notices about your account or the service.</li>
          <li>To keep CotizaFlow secure, fix problems and improve the service.</li>
        </ul>
        <p style={{ margin: 0 }}><strong>We do not sell your information or your customers&apos; information.</strong></p>
      </Section>

      <Section title="Services we work with">
        <p style={{ margin: 0 }}>We share information only with the companies that help us run CotizaFlow, and only what they need to do that job:</p>
        <ul>
          <li><strong>Supabase:</strong> secure database and sign-in</li>
          <li><strong>Vercel:</strong> website hosting</li>
          <li><strong>Stripe:</strong> payments and subscriptions</li>
          <li><strong>Resend:</strong> sending emails, such as estimates and invoices</li>
          <li><strong>Twilio:</strong> sending text messages to your customers when you choose to text a document</li>
          <li><strong>Anthropic:</strong> AI price suggestions. When you ask for a suggested price, the service description you typed is sent to generate it.</li>
          <li><strong>TradingView:</strong> the live market panel on our homepage and dashboard. It loads from TradingView, which may collect information under its own privacy policy.</li>
        </ul>
        <p style={{ margin: 0 }}>We may also share information if the law requires it, or to protect the rights and safety of our users or CotizaFlow.</p>
      </Section>

      <Section title="Your customers' information">
        <p style={{ margin: 0 }}>
          When you add your own customers to CotizaFlow, you are responsible for having their permission to contact them,
          including by email and text message. We use their information only to provide the service to you.
        </p>
      </Section>

      <Section title="How long we keep information">
        <p style={{ margin: 0 }}>
          We keep your information while your account is open. If you ask us to delete your account, we will delete your account information
          and documents, except for records we must keep for legal, tax or billing reasons.
        </p>
      </Section>

      <Section title="Your choices">
        <ul>
          <li>You can view and update your information inside the app.</li>
          <li>You can ask us for a copy of your information, or ask us to correct or delete it, by emailing <a href={`mailto:${LEGAL.email}`}>{LEGAL.email}</a>.</li>
          <li>You can cancel your subscription at any time from the Billing tab in the app.</li>
        </ul>
      </Section>

      <Section title="Security">
        <p style={{ margin: 0 }}>
          We use trusted providers and secure connections to protect your information, and each account can only see its own data.
          No system is completely secure, so please use a strong password and keep it private.
        </p>
      </Section>

      <Section title="Children">
        <p style={{ margin: 0 }}>CotizaFlow is a business tool for adults. It is not meant for anyone under 18, and we do not knowingly collect information from children.</p>
      </Section>

      <Section title="Changes to this policy">
        <p style={{ margin: 0 }}>If we make important changes, we will update the date at the top of this page and, when appropriate, let you know by email or in the app.</p>
      </Section>
    </LegalPage>
  )
}
