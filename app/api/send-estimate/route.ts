import { NextRequest, NextResponse } from 'next/server'
import { Resend } from 'resend'
import { createClient } from '@supabase/supabase-js'

const resend = new Resend(process.env.RESEND_API_KEY)

// Emails an estimate as text. Only signed-in users can use it.
export async function POST(request: NextRequest) {
  const token = (request.headers.get('authorization') || '').replace(/^Bearer\s+/i, '')
  if (!token) return NextResponse.json({ error: 'Please sign in again.' }, { status: 401 })
  const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!)
  const { data: { user }, error: authError } = await supabase.auth.getUser(token)
  if (authError || !user) return NextResponse.json({ error: 'Please sign in again.' }, { status: 401 })

  const { estimate } = await request.json()
  if (!estimate?.clientEmail) return NextResponse.json({ error: 'Missing client email.' }, { status: 400 })
  // The business name the contractor saved in their invoice/estimate settings
  const meta = (user.user_metadata || {}) as { business?: { name?: string; email?: string } }
  const biz = String(meta.business?.name || '').trim()

  const lines = estimate.lines.map((l: any) => 
    `• ${l.description} — ${l.qty} ${l.unit} x $${l.rate} = $${(l.qty * l.rate).toFixed(2)}`
  ).join('\n')

  const subtotal = estimate.lines.reduce((s: number, l: any) => s + (l.qty * l.rate), 0)
  const tax = estimate.taxEnabled ? subtotal * 0.08 : 0
  const total = subtotal + tax

  try {
    const { error } = await resend.emails.send({
      from: process.env.RESEND_FROM || 'onboarding@resend.dev',
      to: estimate.clientEmail,
      replyTo: meta.business?.email || user.email || undefined,
      subject: biz ? `Estimate ${estimate.number} from ${biz}` : `Estimate ${estimate.number}`,
      text: `
Hi ${estimate.clientName},

Please find your estimate below:

Estimate #: ${estimate.number}
Date: ${estimate.issueDate}
Valid Until: ${estimate.expiryDate}

SERVICES:
${lines}

Subtotal: $${subtotal.toFixed(2)}
${estimate.taxEnabled ? `Tax (8%): $${tax.toFixed(2)}` : ''}
Total: $${total.toFixed(2)}

${estimate.notes ? `Notes: ${estimate.notes}` : ''}

Thank you for your business!
${biz}
      `.trim()
    })
    if (error) {
      console.error(error)
      return NextResponse.json({ error: error.message || 'Email service rejected the message.' }, { status: 502 })
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error(error)
    return NextResponse.json({ error: 'Failed to send email' }, { status: 500 })
  }
}