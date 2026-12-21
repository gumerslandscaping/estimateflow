import type { Metadata } from 'next'
import LegalPage, { Section, LEGAL } from '../components/LegalPage'

export const metadata: Metadata = {
  title: 'Terms of Service | CotizaFlow',
  description: 'The terms for using CotizaFlow, CotizaFlow Studio and cotizaflow.com.',
  alternates: { canonical: '/terms' },
}

export default function TermsPage() {
  return (
    <LegalPage
      eyebrow="Legal"
      title="Terms of Service"
      intro={
        <p style={{ margin: 0 }}>
          These terms are an agreement between you and {LEGAL.company} (&quot;CotizaFlow,&quot; &quot;we&quot; or &quot;us&quot;) for using
          cotizaflow.com, the CotizaFlow app and CotizaFlow Studio (together, the &quot;Service&quot;). By using the Service, you agree to these terms.
        </p>
      }
    >
      <Section title="Who can use CotizaFlow">
        <p style={{ margin: 0 }}>
          You must be at least 18 and use CotizaFlow for your business. You are responsible for your account, for keeping your password safe,
          and for everything done under your account.
        </p>
      </Section>

      <Section title="Free trial and subscription">
        <ul>
          <li>New accounts start with a free 14-day trial. No card is needed to start.</li>
          <li>After the trial, continuing to use CotizaFlow Pro requires a paid subscription at the price shown when you subscribe. Payments are processed by Stripe.</li>
          <li>Your subscription renews automatically each month until you cancel. You can cancel at any time from the Billing tab, and canceling stops future charges.</li>
          <li>If we change our prices, we will let you know before the new price applies to you.</li>
        </ul>
      </Section>

      <Section title="Your content">
        <p style={{ margin: 0 }}>
          You own the information you put into CotizaFlow, including your business details, customer information, estimates, invoices and drawings.
          You give us permission to store, process and send that content only as needed to provide the Service to you.
        </p>
      </Section>

      <Section title="Storing and backing up your data">
        <p style={{ margin: 0 }}>
          Your estimates, invoices and customer information are saved online with our hosting provider, so you can reach them from any device
          after you sign in. We take reasonable steps to keep your data safe, but we can&apos;t promise that the Service will never be
          interrupted or that data can always be recovered if it is lost, deleted or damaged. You are responsible for keeping your own copies
          of anything important, for example by downloading or printing the PDF of each estimate and invoice you send. The Service may
          sometimes be unavailable for maintenance, updates or reasons outside our control.
        </p>
      </Section>

      <Section title="Contacting your customers">
        <p style={{ margin: 0 }}>
          When you send estimates, invoices or text messages through CotizaFlow, you are the sender. You agree to contact only people who have agreed to hear
          from you, and to follow the laws that apply to emails and text messages.
        </p>
      </Section>

      <Section title="Estimates, calculations and suggestions">
        <p style={{ margin: 0 }}>
          CotizaFlow helps you work faster, but you are responsible for your prices and quotes. Material quantities and totals from CotizaFlow Studio,
          AI price suggestions and other calculations are estimates based on what you enter. Always check measurements, quantities, prices,
          site conditions, permits and local requirements before you quote or build.
        </p>
      </Section>

      <Section title="Market information">
        <p style={{ margin: 0 }}>
          The market panel shows prices provided by TradingView. Some prices may be delayed or incomplete. It is for general information only
          and is not financial or investment advice.
        </p>
      </Section>

      <Section title="Using the Service responsibly">
        <p style={{ margin: 0 }}>You agree not to:</p>
        <ul>
          <li>Break the law or anyone else&apos;s rights while using CotizaFlow.</li>
          <li>Send spam or messages people did not agree to receive.</li>
          <li>Try to access another person&apos;s account or data, or interfere with how the Service works.</li>
          <li>Copy, resell or reverse-engineer the Service.</li>
        </ul>
      </Section>

      <Section title="Ending your account">
        <p style={{ margin: 0 }}>
          You can stop using CotizaFlow at any time. We may suspend or close accounts that break these terms or that put the Service or other users at risk.
        </p>
      </Section>

      <Section title="Disclaimers">
        <p style={{ margin: 0 }}>
          We work hard to keep CotizaFlow reliable, but the Service is provided &quot;as is&quot; and &quot;as available.&quot; We do not promise it will always
          be available, error-free or right for every job.
        </p>
      </Section>

      <Section title="Limitation of liability">
        <p style={{ margin: 0 }}>
          To the fullest extent the law allows, CotizaFlow is not responsible for indirect or consequential losses, such as lost profits, lost jobs or lost data.
          Our total responsibility for any claim related to the Service is limited to the amount you paid us in the 12 months before the claim.
        </p>
      </Section>

      <Section title="Changes to these terms">
        <p style={{ margin: 0 }}>
          We may update these terms. If we make important changes, we will update the date at the top of this page and, when appropriate, let you know.
          Continuing to use CotizaFlow after changes means you accept them.
        </p>
      </Section>

      <Section title="Governing law">
        <p style={{ margin: 0 }}>These terms are governed by the laws of the State of {LEGAL.state}, without regard to its conflict of law rules.</p>
      </Section>

      <Section title="Contact">
        <p style={{ margin: 0 }}>{LEGAL.company} · Palatine, {LEGAL.state} · <a href={`mailto:${LEGAL.email}`}>{LEGAL.email}</a></p>
      </Section>
    </LegalPage>
  )
}
