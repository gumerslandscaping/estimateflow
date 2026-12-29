'use client'

import { supabase } from '../../lib/supabase'
import { useState, useEffect } from "react";
import Image from "next/image";

const OWNER_EMAIL = "gumerslandscaping@gmail.com";

const TAX_RATE = 0.08;
const PRIMARY = "#1a4a1a";
const ACCENT = "#f5a623";
const BG = "#0d1f0d";
const CARD = "#152615";
const BORDER = "#2a4a2a";
const TEXT = "#e8f5e8";
const MUTED = "#6b8f6b";

function generateId(): string {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
    const r = Math.random() * 16 | 0;
    const v = c === 'x' ? r : (r & 0x3 | 0x8);
    return v.toString(16);
  });
}

function formatCurrency(n: number): string {
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(n || 0);
}

function formatDate(d: string): string {
  // Plain "YYYY-MM-DD" dates are read as UTC by JS, which shows the day before in US time zones.
  const date = /^\d{4}-\d{2}-\d{2}$/.test(d) ? new Date(`${d}T00:00:00`) : new Date(d);
  return date.toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" });
}

const STATUS_META: Record<string, { label: string; color: string; bg: string }> = {
  draft:    { label: "Draft",    color: "#94a3b8", bg: "#1e293b" },
  sent:     { label: "Sent",     color: "#60a5fa", bg: "#1e3a5f" },
  viewed:   { label: "Viewed",   color: "#a78bfa", bg: "#2d1b69" },
  accepted: { label: "Accepted", color: "#34d399", bg: "#064e3b" },
  declined: { label: "Declined", color: "#f87171", bg: "#450a0a" },
  unpaid:   { label: "Unpaid",   color: "#fb923c", bg: "#431407" },
  paid:     { label: "Paid",     color: "#34d399", bg: "#064e3b" },
  overdue:  { label: "Overdue",  color: "#f87171", bg: "#450a0a" },
};

const emptyLine = () => ({ id: generateId(), description: "", qty: 1, unit: "hr", rate: 0 });

const defaultEstimate = () => ({
  id: generateId(),
  number: "",
  status: "draft",
  clientName: "",
  clientEmail: "",
  clientPhone: "",
  issueDate: new Date().toISOString().split("T")[0],
  expiryDate: new Date(Date.now() + 30 * 86400000).toISOString().split("T")[0],
  lines: [emptyLine()],
  notes: "",
  taxEnabled: true,
  createdAt: new Date().toISOString(),
});

const defaultInvoice = () => ({
  id: generateId(),
  number: "",
  status: "unpaid",
  clientName: "",
  clientEmail: "",
  clientPhone: "",
  issueDate: new Date().toISOString().split("T")[0],
  dueDate: new Date(Date.now() + 30 * 86400000).toISOString().split("T")[0],
  lines: [emptyLine()],
  notes: "",
  taxEnabled: true,
  createdAt: new Date().toISOString(),
});

// ---------- Document numbers: INV-1, INV-2… / EST-1, EST-2… ----------
// The last number used is kept on the user's account, so each account counts on its own.

type DocKind = "invoice" | "estimate";
const NUMBER_KEY: Record<DocKind, string> = { invoice: "lastInvoiceNumber", estimate: "lastEstimateNumber" };
const NUMBER_PREFIX: Record<DocKind, string> = { invoice: "INV", estimate: "EST" };

function numberValue(number: string): number {
  const m = (number || "").match(/(\d+)\s*$/);
  return m ? parseInt(m[1], 10) : 0;
}

async function nextNumber(kind: DocKind): Promise<string> {
  const { data: { user } } = await supabase.auth.getUser();
  const last = Number(user?.user_metadata?.[NUMBER_KEY[kind]]) || 0;
  return `${NUMBER_PREFIX[kind]}-${last + 1}`;
}

// New documents set the counter to their number (so typing 100 makes the next one 101).
// Edits to existing documents only ever move the counter up.
async function recordNumber(kind: DocKind, number: string, isNew: boolean) {
  const n = numberValue(number);
  if (!n) return;
  const { data: { user } } = await supabase.auth.getUser();
  const last = Number(user?.user_metadata?.[NUMBER_KEY[kind]]) || 0;
  if (isNew ? n !== last : n > last) await supabase.auth.updateUser({ data: { [NUMBER_KEY[kind]]: n } });
}

async function numberTaken(kind: DocKind, number: string, id: string): Promise<boolean> {
  const { data } = await supabase.from(kind === "invoice" ? "invoices" : "estimates").select("id").eq("number", number).neq("id", id).limit(1);
  return !!data && data.length > 0;
}

function NumberInput({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  return (
    <input value={value} onChange={e => onChange(e.target.value)} title="Tap to change the number"
      style={{ background: "transparent", border: `1px dashed ${BORDER}`, borderRadius: 6, color: TEXT, fontSize: 18, fontWeight: 700, fontFamily: "inherit", padding: "2px 8px", width: 130, outline: "none" }} />
  );
}

function Badge({ status }: { status: string }) {
  const m = STATUS_META[status] || STATUS_META.draft;
  return (
    <span style={{
      background: m.bg, color: m.color,
      border: `1px solid ${m.color}33`,
      borderRadius: 6, padding: "2px 10px",
      fontSize: 11, fontWeight: 700, letterSpacing: "0.08em",
      textTransform: "uppercase",
    }}>{m.label}</span>
  );
}

function iS({ center }: { center?: boolean } = {}): React.CSSProperties {
  return {
    background: BG, border: `1px solid ${BORDER}`, borderRadius: 8,
    color: TEXT, padding: "8px 10px", fontSize: 13,
    fontFamily: "inherit", outline: "none",
    textAlign: center ? "center" : "left", width: "100%", boxSizing: "border-box",
  };
}

function btn(variant: string): React.CSSProperties {
  const base: React.CSSProperties = { border: "none", borderRadius: 8, padding: "8px 16px", fontWeight: 600, fontSize: 13, cursor: "pointer", display: "inline-flex", alignItems: "center", gap: 6, fontFamily: "inherit" } as React.CSSProperties;
  if (variant === "primary")   return { ...base, background: ACCENT, color: "#000" };
  if (variant === "secondary") return { ...base, background: CARD, color: MUTED, border: `1px solid ${BORDER}` };
  if (variant === "ghost")     return { ...base, background: "transparent", color: MUTED, border: `1px solid ${BORDER}` };
  if (variant === "green")     return { ...base, background: PRIMARY, color: TEXT, border: `1px solid ${BORDER}` };
  if (variant === "danger")    return { ...base, background: "#450a0a", color: "#f87171", border: "1px solid #f8717133" };
  return base;
}

// The main call-to-action button (Email to Client)
function bigBtn(): React.CSSProperties {
  return { ...btn("primary"), padding: "12px 22px", fontSize: 15, fontWeight: 800, boxShadow: "0 0 0 3px rgba(245,166,35,0.25)" };
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div style={{ background: CARD, border: `1px solid ${BORDER}`, borderRadius: 12, padding: 20, marginBottom: 16 }}>
      <div style={{ fontSize: 11, fontWeight: 700, color: ACCENT, textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: 14 }}>{title}</div>
      {children}
    </div>
  );
}

function LabeledInput({ label, value, onChange, placeholder, type = "text" }: { label: string; value: string; onChange: (v: string) => void; placeholder?: string; type?: string }) {
  return (
    <div>
      <label style={{ display: "block", fontSize: 11, color: MUTED, fontWeight: 600, marginBottom: 5, textTransform: "uppercase", letterSpacing: "0.06em" }}>{label}</label>
      <input type={type} value={value} placeholder={placeholder} onChange={e => onChange(e.target.value)} style={{ ...iS(), width: "100%", boxSizing: "border-box" }} />
    </div>
  );
}

// ---------- Layout rules that inline styles can't do (phone vs. computer) ----------

function CfStyles() {
  return (
    <style>{`
      .cf-edgrid{display:grid;grid-template-columns:minmax(0,1fr) 300px;gap:24px;max-width:1040px;margin:0 auto;padding:28px 20px 48px}
      .cf-3{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px}
      .cf-2{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}
      .cf-line{display:grid;grid-template-columns:minmax(0,1fr) 70px 84px 110px 100px 32px;grid-template-areas:"desc qty unit rate total del";gap:8px;align-items:center}
      .cf-ml{display:none;font-size:10px;color:${MUTED};font-weight:700;text-transform:uppercase;letter-spacing:.06em;margin-bottom:3px}
      .cf-mobile,.cf-mobile-flex{display:none}
      .cf-stats{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px}
      .cf-row:hover{background:${BG}}
      .cf-card-tap:active{transform:scale(.985)}
      .cf-sticky{position:sticky;top:84px}
      @media (max-width:860px){
        .cf-edgrid{grid-template-columns:minmax(0,1fr);padding:16px 12px 120px;gap:12px}
        .cf-3{grid-template-columns:minmax(0,1fr)}
        .cf-line{grid-template-columns:62px 78px minmax(0,1fr) minmax(0,1fr);grid-template-areas:"desc desc desc del" "qty unit rate total";background:${BG};border:1px solid ${BORDER};border-radius:10px;padding:10px}
        .cf-ml{display:block}
        .cf-line-head,.cf-desktop{display:none !important}
        .cf-mobile{display:block}
        .cf-mobile-flex{display:flex}
        .cf-stats{grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}
        .cf-sticky{position:static}
        .cf-app-main{padding-bottom:100px !important}
      }
    `}</style>
  );
}

// The contractor's saved customers, for quick picking in the editor.
function useClients() {
  const [list, setList] = useState<any[]>([]);
  useEffect(() => {
    (async () => {
      const { data } = await supabase.from('clients').select('id, name, email, phone').order('name');
      setList(data || []);
    })();
  }, []);
  return list;
}

// New customer names typed on an invoice or estimate are saved to the customer list automatically.
async function rememberClient(doc: any, clients: any[]) {
  const name = (doc.clientName || "").trim();
  if (!name) return;
  if (clients.some(c => (c.name || "").trim().toLowerCase() === name.toLowerCase())) return;
  const { data } = await supabase.from('clients').insert({ name, email: doc.clientEmail || "", phone: doc.clientPhone || "" }).select('id, name, email, phone').single();
  if (data) clients.push(data);
}

function LineRow({ line, onChange, onRemove, canRemove }: { line: any; onChange: (l: any) => void; onRemove: () => void; canRemove: boolean }) {
  const total = (line.qty || 0) * (line.rate || 0);
  const update = (k: string, v: any) => onChange({ ...line, [k]: v });
  const [suggesting, setSuggesting] = useState(false);

  const suggestPrice = async () => {
    if (!line.description) { alert('Type what the work is first, then tap AI Suggest Price.'); return; }
    setSuggesting(true);
    try {
      const res = await fetch('/api/suggest-price', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ service: line.description })
      });
      const data = await res.json();
      onChange({ ...line, rate: data.price, unit: data.unit });
    } catch (err) { console.error(err); }
    setSuggesting(false);
  };

  return (
    <div style={{ marginBottom: 10 }}>
      <div className="cf-line">
        <div style={{ gridArea: "desc" }}>
          <input placeholder="What's the work? e.g. Paver patio install" value={line.description} onChange={e => update("description", e.target.value)} style={iS()} />
        </div>
        <div style={{ gridArea: "qty" }}>
          <div className="cf-ml">Qty</div>
          <input type="number" inputMode="decimal" min="0" value={line.qty} onChange={e => update("qty", parseFloat(e.target.value) || 0)} style={iS({ center: true })} />
        </div>
        <div style={{ gridArea: "unit" }}>
          <div className="cf-ml">Unit</div>
          <select value={line.unit} onChange={e => update("unit", e.target.value)} style={iS({ center: true })}>
            {["hr","day","unit","item","flat","mo","sqft","lnft","yd","ton"].map(u => <option key={u}>{u}</option>)}
          </select>
        </div>
        <div style={{ gridArea: "rate" }}>
          <div className="cf-ml">Rate $</div>
          <input type="number" inputMode="decimal" min="0" step="0.01" value={line.rate} onChange={e => update("rate", parseFloat(e.target.value) || 0)} style={iS({ center: true })} placeholder="0.00" />
        </div>
        <div style={{ gridArea: "total", textAlign: "right" }}>
          <div className="cf-ml">Total</div>
          <div style={{ fontWeight: 700, color: TEXT, fontSize: 14, fontFamily: "monospace", padding: "8px 0" }}>{formatCurrency(total)}</div>
        </div>
        <button onClick={onRemove} disabled={!canRemove} aria-label="Remove line" style={{ gridArea: "del", justifySelf: "end", background: "none", border: "none", cursor: canRemove ? "pointer" : "default", color: canRemove ? "#f87171" : BORDER, fontSize: 22, padding: 0, lineHeight: 1 }}>×</button>
      </div>
      <button onClick={suggestPrice} disabled={suggesting}
        style={{ marginTop: 5, background: "transparent", border: `1px solid ${ACCENT}33`, borderRadius: 6, color: ACCENT, fontSize: 11, padding: "3px 10px", cursor: "pointer", fontFamily: "inherit" }}>
        {suggesting ? "✨ Thinking..." : "✨ AI Suggest Price"}
      </button>
    </div>
  );
}

// ---------- Text a document from the contractor's own phone ----------

// The contractor's business details (name, terms) saved on their account, used to write the text.
function useBusiness() {
  const [biz, setBiz] = useState<{ name?: string; terms?: string }>({});
  useEffect(() => { (async () => {
    const { data: { user } } = await supabase.auth.getUser();
    setBiz((user?.user_metadata?.business as any) || {});
  })(); }, []);
  return biz;
}

function smsLink(opts: { kind: DocKind; number: string; clientName: string; phone: string; total: number; due?: string; biz: { name?: string; terms?: string } }) {
  const first = (opts.clientName || "").trim().split(/\s+/)[0];
  const from = opts.biz.name ? `this is ${opts.biz.name}` : "";
  const hi = `Hi${first ? ` ${first}` : ""}${from ? `, ${from}` : ""}.`;
  const num = String(opts.number || "").replace(/^(INV|EST)-/i, "#");
  const body = opts.kind === "invoice"
    ? `${hi} Your invoice ${num} for ${formatCurrency(opts.total)} is ready${opts.due ? ` (due ${formatDate(opts.due)})` : ""}.${opts.biz.terms ? ` ${opts.biz.terms}` : " Thank you!"}`
    : `${hi} Your estimate ${num} for ${formatCurrency(opts.total)} is ready. Reply here with any questions or to get on the schedule. Thank you!`;
  const digits = (opts.phone || "").replace(/[^\d+]/g, "");
  const to = digits ? (digits.startsWith("+") ? digits : digits.length === 10 ? `+1${digits}` : digits) : "";
  // iPhones and Macs use "&body=", Android uses "?body="
  const apple = typeof navigator !== "undefined" && /iPhone|iPad|iPod|Macintosh/.test(navigator.userAgent);
  return `sms:${to}${apple ? "&" : "?"}body=${encodeURIComponent(body)}`;
}

function openText(link: string) {
  const phoneLike = /Android|iPhone|iPad|iPod|Macintosh/.test(navigator.userAgent);
  if (!phoneLike && !confirm("Texting opens your phone's Messages app. On a Windows computer it may not open anything. Open it anyway?")) return;
  window.location.href = link;
}

// ---------- One editor for invoices and estimates ----------

function DocEditor({ kind, initial, onClose, onOpenInvoice }: { kind: DocKind; initial: any; onClose: () => void; onOpenInvoice?: (inv: any) => void }) {
  const isInv = kind === "invoice";
  const word = isInv ? "Invoice" : "Estimate";
  const table = isInv ? "invoices" : "estimates";
  const lineTable = isInv ? "invoice_lines" : "estimate_lines";
  const fk = isInv ? "invoice_id" : "estimate_id";

  const [doc, setDoc] = useState<any>(initial);
  const [savedJson, setSavedJson] = useState(() => JSON.stringify(initial));
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState("");
  const clients = useClients();

  const upd = (k: string, v: any) => setDoc((p: any) => ({ ...p, [k]: v }));
  const dirty = JSON.stringify(doc) !== savedJson;

  const subtotal = doc.lines.reduce((s: number, l: any) => s + (l.qty * l.rate || 0), 0);
  const tax = doc.taxEnabled ? subtotal * TAX_RATE : 0;
  const total = subtotal + tax;
  const isPaid = doc.status === "paid";

  const flash = (m: string) => { setToast(m); setTimeout(() => setToast(""), 2500); };

  const addLine = () => upd("lines", [...doc.lines, emptyLine()]);
  const removeLine = (id: string) => upd("lines", doc.lines.filter((l: any) => l.id !== id));
  const updateLine = (id: string, updated: any) => upd("lines", doc.lines.map((l: any) => l.id === id ? updated : l));

  // Picking a saved customer fills in their email and phone.
  const setClientName = (v: string) => {
    const m = clients.find(c => (c.name || "").trim().toLowerCase() === v.trim().toLowerCase());
    setDoc((p: any) => ({
      ...p, clientName: v,
      ...(m ? { clientEmail: p.clientEmail || m.email || "", clientPhone: p.clientPhone || m.phone || "" } : {}),
    }));
  };

  const save = async (status: string = doc.status, close = false): Promise<boolean> => {
    const number = (doc.number || "").trim();
    if (!number) { alert(`Give this ${word.toLowerCase()} a number.`); return false; }
    setSaving(true);
    let ok = false;
    try {
      if (await numberTaken(kind, number, doc.id)) { alert(`${number} is already used by another ${word.toLowerCase()}. Pick a different number.`); setSaving(false); return false; }
      const row: any = {
        id: doc.id, number, status,
        client_name: doc.clientName, client_email: doc.clientEmail, client_phone: doc.clientPhone,
        issue_date: doc.issueDate, notes: doc.notes, tax_enabled: doc.taxEnabled,
        ...(isInv ? { due_date: doc.dueDate } : { expiry_date: doc.expiryDate }),
      };
      const { error } = await supabase.from(table).upsert(row);
      if (error) throw error;
      await supabase.from(lineTable).delete().eq(fk, doc.id);
      const { error: linesError } = await supabase.from(lineTable).insert(
        doc.lines.map((l: any, i: number) => ({ [fk]: doc.id, description: l.description, qty: l.qty, unit: l.unit, rate: l.rate, sort_order: i }))
      );
      if (linesError) throw linesError;
      await recordNumber(kind, number, !!doc.isNew);
      await rememberClient(doc, clients);
      const next = { ...doc, number, status, isNew: false };
      setDoc(next);
      setSavedJson(JSON.stringify(next));
      ok = true;
      if (close) onClose(); else flash("Saved ✓");
    } catch (err) { alert('Could not save. Check your connection and try again.'); console.error(err); }
    setSaving(false);
    return ok;
  };

  const back = () => {
    if (dirty && !confirm("You have changes that aren't saved. Leave without saving?")) return;
    onClose();
  };

  const openPdf = async () => {
    if (await save(doc.status)) window.location.href = `/doc?kind=${kind}&id=${doc.id}`;
  };

  const emailPdf = async () => {
    const status = !isInv && doc.status === "draft" ? "sent" : doc.status;
    if (await save(status)) window.location.href = `/doc?kind=${kind}&id=${doc.id}&email=1`;
  };

  const togglePaid = () => save(isPaid ? "unpaid" : "paid");

  const biz = useBusiness();
  const textClient = async () => {
    const status = !isInv && doc.status === "draft" ? "sent" : doc.status;
    if (!(await save(status))) return;
    openText(smsLink({ kind, number: doc.number, clientName: doc.clientName, phone: doc.clientPhone, total, due: isInv ? doc.dueDate : undefined, biz }));
  };

  const convertToInvoice = async () => {
    if (!(await save(doc.status))) return;
    const inv = {
      ...defaultInvoice(),
      number: await nextNumber("invoice"),
      clientName: doc.clientName, clientEmail: doc.clientEmail, clientPhone: doc.clientPhone,
      lines: doc.lines.map((l: any) => ({ ...l, id: generateId() })), notes: doc.notes, taxEnabled: doc.taxEnabled,
    };
    const { error } = await supabase.from('invoices').insert({
      id: inv.id, number: inv.number, estimate_id: doc.id, status: 'unpaid',
      client_name: inv.clientName, client_email: inv.clientEmail, client_phone: inv.clientPhone,
      issue_date: inv.issueDate, due_date: inv.dueDate, notes: inv.notes, tax_enabled: inv.taxEnabled,
    });
    if (error) { alert('Could not create the invoice.'); console.error(error); return; }
    await supabase.from('invoice_lines').insert(
      inv.lines.map((l: any, i: number) => ({ invoice_id: inv.id, description: l.description, qty: l.qty, unit: l.unit, rate: l.rate, sort_order: i }))
    );
    await recordNumber("invoice", inv.number, true);
    if (doc.status !== "accepted") await supabase.from('estimates').update({ status: "accepted" }).eq('id', doc.id);
    if (onOpenInvoice) onOpenInvoice({ ...inv, status: "unpaid", isNew: false });
    else onClose();
  };

  const dateKey = isInv ? "dueDate" : "expiryDate";
  const fullBtn: React.CSSProperties = { width: "100%", justifyContent: "center", padding: "11px 16px" };

  return (
    <div style={{ background: BG, minHeight: "100vh", fontFamily: "'Segoe UI', sans-serif", color: TEXT }}>
      <CfStyles />
      <datalist id="cf-clients">{clients.map(c => <option key={c.id} value={c.name} />)}</datalist>

      {/* Top bar */}
      <div style={{ position: "sticky", top: 0, zIndex: 20, background: CARD, borderBottom: `1px solid ${BORDER}`, padding: "12px 20px", display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12, minWidth: 0 }}>
          <button onClick={back} style={{ ...btn("ghost"), padding: "8px 12px" }}>← <span className="cf-desktop">Documents</span></button>
          <div style={{ minWidth: 0 }}>
            <div style={{ fontSize: 11, color: MUTED, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.08em" }}>{doc.isNew ? `New ${word.toLowerCase()}` : word}</div>
            <NumberInput value={doc.number} onChange={v => upd("number", v)} />
          </div>
          {isInv
            ? <Badge status={isPaid ? "paid" : (doc.dueDate && doc.dueDate < todayStr() ? "overdue" : "unpaid")} />
            : <select value={doc.status} onChange={e => upd("status", e.target.value)} style={{ ...iS(), width: "auto", padding: "6px 8px", fontSize: 12 }}>
                {["draft", "sent", "accepted", "declined"].map(s => <option key={s} value={s}>{STATUS_META[s].label}</option>)}
              </select>}
        </div>
        <div className="cf-desktop" style={{ display: "flex", gap: 8, alignItems: "center" }}>
          {dirty && <span style={{ fontSize: 12, color: MUTED }}>Unsaved changes</span>}
          <button onClick={() => save()} disabled={saving} style={btn("secondary")}>{saving ? "Saving..." : "💾 Save"}</button>
          <button onClick={openPdf} disabled={saving} style={btn("green")}>📄 PDF / Print</button>
          <button onClick={emailPdf} disabled={saving} style={bigBtn()}>📧 Email to Client</button>
        </div>
      </div>

      <div className="cf-edgrid">
        <div style={{ minWidth: 0 }}>
          <Section title="Customer">
            <div className="cf-3">
              <div>
                <label style={{ display: "block", fontSize: 11, color: MUTED, fontWeight: 600, marginBottom: 5, textTransform: "uppercase", letterSpacing: "0.06em" }}>Name</label>
                <input list="cf-clients" value={doc.clientName} onChange={e => setClientName(e.target.value)} placeholder={clients.length ? "Type or pick a customer" : "John Smith"} autoComplete="off" style={iS()} />
              </div>
              <LabeledInput label="Email" value={doc.clientEmail} onChange={(v: string) => upd("clientEmail", v)} placeholder="john@email.com" type="email" />
              <LabeledInput label="Phone" value={doc.clientPhone || ""} onChange={(v: string) => upd("clientPhone", v)} placeholder="(555) 000-0000" type="tel" />
            </div>
            {clients.length > 0 && <div style={{ fontSize: 12, color: MUTED, marginTop: 8 }}>Start typing to pick one of your {clients.length} saved customers. New names are saved for next time.</div>}
          </Section>

          <Section title="Dates">
            <div className="cf-2">
              <LabeledInput label={isInv ? "Invoice date" : "Estimate date"} value={doc.issueDate} onChange={(v: string) => upd("issueDate", v)} type="date" />
              <LabeledInput label={isInv ? "Due date" : "Valid until"} value={doc[dateKey]} onChange={(v: string) => upd(dateKey, v)} type="date" />
            </div>
          </Section>

          <Section title="Work & Materials">
            <div className="cf-line cf-line-head" style={{ marginBottom: 8 }}>
              {[["desc","Description"],["qty","Qty"],["unit","Unit"],["rate","Rate"],["total","Total"]].map(([a, h]) => (
                <div key={a} style={{ gridArea: a, fontSize: 11, color: MUTED, fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.06em", textAlign: a === "desc" ? "left" : a === "total" ? "right" : "center" }}>{h}</div>
              ))}
            </div>
            {doc.lines.map((l: any) => (
              <LineRow key={l.id} line={l} onChange={(updated: any) => updateLine(l.id, updated)} onRemove={() => removeLine(l.id)} canRemove={doc.lines.length > 1} />
            ))}
            <button onClick={addLine} style={{ width: "100%", marginTop: 6, padding: "12px", background: "transparent", border: `1px dashed ${ACCENT}77`, borderRadius: 10, color: ACCENT, fontWeight: 700, fontSize: 14, cursor: "pointer", fontFamily: "inherit" }}>+ Add a line</button>
          </Section>

          <Section title="Notes & Terms">
            <textarea value={doc.notes} onChange={e => upd("notes", e.target.value)} placeholder={isInv ? "Payment due within 30 days. Thank you for your business!" : "This estimate is valid for 30 days."} rows={3} style={{ ...iS(), width: "100%", resize: "vertical", lineHeight: 1.6 }} />
          </Section>
        </div>

        {/* Summary and actions */}
        <div>
          <div className="cf-sticky" style={{ background: CARD, border: `1px solid ${BORDER}`, borderRadius: 12, padding: 20 }}>
            <div style={{ fontSize: 12, fontWeight: 700, color: MUTED, textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 16 }}>Summary</div>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8 }}>
              <span style={{ fontSize: 13, color: MUTED }}>Subtotal</span>
              <span style={{ fontSize: 13, color: MUTED, fontFamily: "monospace" }}>{formatCurrency(subtotal)}</span>
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
              <label style={{ fontSize: 13, color: MUTED, display: "flex", alignItems: "center", gap: 6, cursor: "pointer" }}>
                <input type="checkbox" checked={doc.taxEnabled} onChange={e => upd("taxEnabled", e.target.checked)} style={{ accentColor: ACCENT }} />
                Tax ({Math.round(TAX_RATE * 100)}%)
              </label>
              <span style={{ fontSize: 13, color: MUTED, fontFamily: "monospace" }}>{formatCurrency(tax)}</span>
            </div>
            <div style={{ borderTop: `1px solid ${BORDER}`, marginTop: 12, paddingTop: 12, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <span style={{ fontWeight: 700, color: TEXT }}>Total</span>
              <span style={{ fontWeight: 800, fontSize: 24, color: ACCENT, fontFamily: "monospace" }}>{formatCurrency(total)}</span>
            </div>

            <div style={{ marginTop: 18, display: "flex", flexDirection: "column", gap: 8 }}>
              <button onClick={emailPdf} disabled={saving} style={{ ...bigBtn(), ...fullBtn }}>📧 Email to Client</button>
              <button onClick={openPdf} disabled={saving} style={{ ...btn("green"), ...fullBtn }}>📄 PDF / Print</button>
              <button onClick={textClient} disabled={saving} style={{ ...btn("secondary"), ...fullBtn }}>💬 Text to Client</button>
              {isInv ? (
                <button onClick={togglePaid} disabled={saving} style={{ ...btn(isPaid ? "ghost" : "green"), ...fullBtn }}>{isPaid ? "↩ Mark as Unpaid" : "✓ Mark as Paid"}</button>
              ) : (
                <button onClick={convertToInvoice} disabled={saving} style={{ ...btn("green"), ...fullBtn }}>🧾 Turn into Invoice</button>
              )}
              <button onClick={() => save()} disabled={saving} style={{ ...btn("secondary"), ...fullBtn }}>{saving ? "Saving..." : "💾 Save"}</button>
            </div>
            <div style={{ marginTop: 14, padding: "10px 12px", background: BG, borderRadius: 8, fontSize: 12, color: MUTED }}>
              📅 {isInv ? "Due" : "Valid until"} <strong style={{ color: TEXT }}>{doc[dateKey] ? formatDate(doc[dateKey]) : "—"}</strong>
            </div>
          </div>
        </div>
      </div>

      {/* Phone: total and the two main buttons always in reach */}
      <div className="cf-mobile-flex" style={{ position: "fixed", left: 0, right: 0, bottom: 0, zIndex: 30, background: CARD, borderTop: `1px solid ${BORDER}`, padding: "10px 12px calc(10px + env(safe-area-inset-bottom))", alignItems: "center", gap: 8 }}>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontSize: 10, color: MUTED, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.08em" }}>Total</div>
          <div style={{ fontSize: 18, fontWeight: 800, color: ACCENT, fontFamily: "monospace" }}>{formatCurrency(total)}</div>
        </div>
        <button onClick={() => save()} disabled={saving} style={{ ...btn("secondary"), padding: "12px 14px" }}>{saving ? "…" : "💾 Save"}</button>
        <button onClick={emailPdf} disabled={saving} style={{ ...bigBtn(), padding: "12px 16px" }}>📧 Email</button>
      </div>

      {toast && (
        <div style={{ position: "fixed", left: "50%", transform: "translateX(-50%)", bottom: 90, zIndex: 40, background: "#064e3b", color: "#d1fae5", border: "1px solid #34d39955", borderRadius: 999, padding: "10px 18px", fontWeight: 700, fontSize: 14, boxShadow: "0 10px 30px rgba(0,0,0,0.4)" }}>{toast}</div>
      )}
    </div>
  );
}

// ---------- Shared document data (estimates + invoices in one list) ----------

type Doc = {
  kind: "invoice" | "estimate";
  id: string;
  number: string;
  status: string;
  clientName: string;
  date: string;
  dueDate?: string;
  total: number;
  paid: number;
  overdue: boolean;
  raw: any;
};

const PAGE_SIZE = 30;

function todayStr(): string {
  return new Date().toLocaleDateString("en-CA"); // local YYYY-MM-DD
}

// Supabase returns at most 1000 rows per request, so page through big tables.
async function fetchAll(table: string, orderBy?: string): Promise<any[]> {
  const out: any[] = [];
  const size = 1000;
  for (let from = 0; ; from += size) {
    let q = supabase.from(table).select('*');
    if (orderBy) q = q.order(orderBy, { ascending: false });
    const { data, error } = await q.range(from, from + size - 1);
    if (error) { console.error(error); break; }
    if (!data) break;
    out.push(...data);
    if (data.length < size) break;
  }
  return out;
}

function groupLines(rows: any[], key: string): Record<string, any[]> {
  const map: Record<string, any[]> = {};
  for (const l of rows) (map[l[key]] ||= []).push(l);
  for (const k in map) map[k].sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0));
  return map;
}

function linesTotal(lines: any[], taxEnabled: boolean): number {
  const sub = lines.reduce((s: number, l: any) => s + (l.qty * l.rate || 0), 0);
  return taxEnabled ? sub * (1 + TAX_RATE) : sub;
}

async function loadDocs(): Promise<Doc[]> {
  const [ests, estLines, invs, invLines] = await Promise.all([
    fetchAll('estimates', 'created_at'),
    fetchAll('estimate_lines'),
    fetchAll('invoices', 'created_at'),
    fetchAll('invoice_lines'),
  ]);
  const estLineMap = groupLines(estLines, 'estimate_id');
  const invLineMap = groupLines(invLines, 'invoice_id');
  const today = todayStr();
  const mapLines = (ls: any[]) => ls.map((l: any) => ({ id: l.id, description: l.description, qty: l.qty, unit: l.unit, rate: l.rate }));

  const estimateDocs: Doc[] = ests.map((est: any) => {
    const lines = mapLines(estLineMap[est.id] || []);
    const raw = { id: est.id, number: est.number, status: est.status, clientName: est.client_name || "", clientEmail: est.client_email || "", clientPhone: est.client_phone || "", issueDate: est.issue_date, expiryDate: est.expiry_date, notes: est.notes || "", taxEnabled: est.tax_enabled, createdAt: est.created_at, lines: lines.length ? lines : [emptyLine()] };
    return { kind: "estimate", id: est.id, number: est.number, status: est.status, clientName: raw.clientName, date: est.issue_date || est.created_at, total: linesTotal(lines, est.tax_enabled), paid: 0, overdue: false, raw };
  });

  const invoiceDocs: Doc[] = invs.map((inv: any) => {
    const lines = mapLines(invLineMap[inv.id] || []);
    const raw = { id: inv.id, number: inv.number, status: inv.status, clientName: inv.client_name || "", clientEmail: inv.client_email || "", clientPhone: inv.client_phone || "", issueDate: inv.issue_date, dueDate: inv.due_date, notes: inv.notes || "", taxEnabled: inv.tax_enabled, createdAt: inv.created_at, lines: lines.length ? lines : [emptyLine()] };
    const total = linesTotal(lines, inv.tax_enabled);
    const isPaid = inv.status === "paid";
    const overdue = !isPaid && (inv.status === "overdue" || (!!inv.due_date && inv.due_date < today));
    return { kind: "invoice", id: inv.id, number: inv.number, status: inv.status, clientName: raw.clientName, date: inv.issue_date || inv.created_at, dueDate: inv.due_date, total, paid: isPaid ? total : 0, overdue, raw };
  });

  return [...invoiceDocs, ...estimateDocs].sort((a, b) => (b.date || "").localeCompare(a.date || ""));
}

type Filter = "all" | "overdue" | "unpaid" | "paid" | "sent" | "draft";
type TypeFilter = "all" | "invoice" | "estimate";

function DocumentsTab({ onOpen, onNew }: { onOpen: (kind: DocKind, raw: any) => void; onNew: (kind: DocKind) => void }) {
  const biz = useBusiness();
  const [docs, setDocs] = useState<Doc[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<Filter>("all");
  const [typeFilter, setTypeFilter] = useState<TypeFilter>("all");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);

  useEffect(() => { (async () => { setLoading(true); setDocs(await loadDocs()); setLoading(false); })(); }, []);
  useEffect(() => { setPage(1); }, [filter, typeFilter, search]);

  const setPaid = async (doc: Doc, paid: boolean) => {
    const status = paid ? "paid" : "unpaid";
    const { error } = await supabase.from('invoices').update({ status }).eq('id', doc.id);
    if (error) { alert('Could not update. Try again.'); return; }
    setDocs(prev => prev.map(d => d.id === doc.id ? {
      ...d, status, paid: paid ? d.total : 0,
      overdue: !paid && !!d.dueDate && d.dueDate < todayStr(),
      raw: { ...d.raw, status },
    } : d));
  };

  const matchesFilter = (d: Doc, f: Filter) => {
    if (f === "all") return true;
    if (f === "overdue") return d.kind === "invoice" && d.overdue;
    if (f === "unpaid") return d.kind === "invoice" && d.status !== "paid";
    if (f === "paid") return d.kind === "invoice" && d.status === "paid";
    if (f === "sent") return d.kind === "estimate" && (d.status === "sent" || d.status === "viewed");
    if (f === "draft") return d.kind === "estimate" && d.status === "draft";
    return true;
  };

  const typeOk = (d: Doc) => typeFilter === "all" || d.kind === typeFilter;
  const q = search.trim().toLowerCase();
  const searchOk = (d: Doc) => !q || d.clientName.toLowerCase().includes(q) || (d.number || "").toLowerCase().includes(q);

  const counts: Record<Filter, number> = { all: 0, overdue: 0, unpaid: 0, paid: 0, sent: 0, draft: 0 };
  for (const d of docs) if (typeOk(d)) for (const f of Object.keys(counts) as Filter[]) if (matchesFilter(d, f)) counts[f]++;

  const filtered = docs.filter(d => matchesFilter(d, filter) && typeOk(d) && searchOk(d));
  const pages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const shown = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const filteredInvoices = filtered.filter(d => d.kind === "invoice");
  const totalAmt = filteredInvoices.reduce((s, d) => s + d.total, 0);
  const paidAmt = filteredInvoices.reduce((s, d) => s + d.paid, 0);

  // The money at a glance, like InvoiceHome's summary
  const invoices = docs.filter(d => d.kind === "invoice");
  const sum = (list: Doc[]) => list.reduce((s, d) => s + d.total, 0);
  const unpaidList = invoices.filter(d => d.status !== "paid");
  const overdueList = invoices.filter(d => d.overdue);
  const paidList = invoices.filter(d => d.status === "paid");
  const openEstimates = docs.filter(d => d.kind === "estimate" && (d.status === "draft" || d.status === "sent" || d.status === "viewed"));
  const STATS = [
    { label: "Waiting to be paid", value: sum(unpaidList), sub: `${unpaidList.length} invoice${unpaidList.length === 1 ? "" : "s"}`, color: "#fb923c", go: () => { setTypeFilter("invoice"); setFilter("unpaid"); } },
    { label: "Overdue", value: sum(overdueList), sub: `${overdueList.length} invoice${overdueList.length === 1 ? "" : "s"}`, color: "#f87171", go: () => { setTypeFilter("invoice"); setFilter("overdue"); } },
    { label: "Paid", value: sum(paidList), sub: `${paidList.length} invoice${paidList.length === 1 ? "" : "s"}`, color: "#34d399", go: () => { setTypeFilter("invoice"); setFilter("paid"); } },
    { label: "Open estimates", value: sum(openEstimates), sub: `${openEstimates.length} estimate${openEstimates.length === 1 ? "" : "s"}`, color: "#a78bfa", go: () => { setTypeFilter("estimate"); setFilter("all"); } },
  ];

  const FILTERS: { key: Filter; label: string; color: string; types: TypeFilter[] }[] = [
    { key: "all",     label: "All",            color: "#60a5fa", types: ["all", "invoice", "estimate"] },
    { key: "unpaid",  label: "Unpaid",         color: "#fb923c", types: ["all", "invoice"] },
    { key: "overdue", label: "Overdue",        color: "#f87171", types: ["all", "invoice"] },
    { key: "paid",    label: "Paid",           color: "#34d399", types: ["all", "invoice"] },
    { key: "sent",    label: "Estimates sent", color: "#a78bfa", types: ["all", "estimate"] },
    { key: "draft",   label: "Drafts",         color: "#94a3b8", types: ["all", "estimate"] },
  ];
  const visibleFilters = FILTERS.filter(f => f.types.includes(typeFilter));

  const open = (d: Doc) => onOpen(d.kind, { ...d.raw });
  const text = (d: Doc) => openText(smsLink({ kind: d.kind, number: d.number, clientName: d.clientName, phone: d.raw?.clientPhone || '', total: d.total, due: d.kind === 'invoice' ? d.dueDate : undefined, biz }));
  const stop = (e: React.MouseEvent) => e.stopPropagation();
  const th = (align: "left" | "right" = "left"): React.CSSProperties => ({ padding: "10px 14px", textAlign: align, fontSize: 11, color: MUTED, fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.06em", whiteSpace: "nowrap" });
  const small: React.CSSProperties = { ...btn("ghost"), padding: "5px 10px", fontSize: 12, textDecoration: "none" };

  return (
    <div>
      {/* Money at a glance */}
      <div className="cf-stats" style={{ marginBottom: 18 }}>
        {STATS.map(s => (
          <button key={s.label} onClick={s.go} className="cf-card-tap" style={{ textAlign: "left", cursor: "pointer", fontFamily: "inherit", background: CARD, border: `1px solid ${BORDER}`, borderTop: `3px solid ${s.color}`, borderRadius: 12, padding: "14px 16px", color: TEXT, minWidth: 0 }}>
            <div style={{ fontSize: 11, color: MUTED, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.06em", marginBottom: 6 }}>{s.label}</div>
            <div style={{ fontSize: 22, fontWeight: 800, fontFamily: "monospace", color: s.color, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{loading ? "…" : formatCurrency(s.value)}</div>
            <div style={{ fontSize: 12, color: MUTED, marginTop: 2 }}>{loading ? " " : s.sub}</div>
          </button>
        ))}
      </div>

      {/* Invoices / Estimates switch + search */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10, flexWrap: "wrap", marginBottom: 12 }}>
        <div style={{ display: "flex", background: CARD, border: `1px solid ${BORDER}`, borderRadius: 10, padding: 3 }}>
          {([["all", "All"], ["invoice", "Invoices"], ["estimate", "Estimates"]] as [TypeFilter, string][]).map(([k, label]) => (
            <button key={k} onClick={() => { setTypeFilter(k); if (!FILTERS.find(f => f.key === filter)!.types.includes(k)) setFilter("all"); }} style={{
              background: typeFilter === k ? ACCENT : "transparent", color: typeFilter === k ? "#000" : MUTED,
              border: "none", borderRadius: 8, padding: "8px 14px", fontWeight: 700, fontSize: 13, cursor: "pointer", fontFamily: "inherit",
            }}>{label}</button>
          ))}
        </div>
        <input value={search} onChange={e => setSearch(e.target.value)} placeholder="🔍 Search customer or number" style={{ ...iS(), width: 280, maxWidth: "100%", padding: "10px 12px", fontSize: 14 }} />
      </div>

      {/* Status filters */}
      <div style={{ display: "flex", gap: 8, overflowX: "auto", paddingBottom: 4, marginBottom: 12 }}>
        {visibleFilters.map(f => {
          const active = filter === f.key;
          return (
            <button key={f.key} onClick={() => setFilter(f.key)} style={{
              display: "inline-flex", alignItems: "center", gap: 8, cursor: "pointer", fontFamily: "inherit", whiteSpace: "nowrap", flexShrink: 0,
              background: active ? PRIMARY : CARD, color: active ? TEXT : MUTED,
              border: `1px solid ${active ? ACCENT : BORDER}`, borderRadius: 999, padding: "6px 12px", fontSize: 13, fontWeight: active ? 700 : 500,
            }}>
              {f.label}
              <span style={{ background: f.color, color: "#000", borderRadius: 10, padding: "0 7px", fontSize: 11, fontWeight: 800 }}>{counts[f.key]}</span>
            </button>
          );
        })}
      </div>

      <div style={{ background: CARD, border: `1px solid ${BORDER}`, borderRadius: 12, overflow: "hidden" }}>
        {loading ? (
          <div style={{ padding: 60, textAlign: "center", color: MUTED }}>Loading your documents…</div>
        ) : filtered.length === 0 ? (
          <div style={{ padding: "48px 20px", textAlign: "center", color: MUTED }}>
            <div style={{ fontSize: 40, marginBottom: 12 }}>{docs.length === 0 ? "👋" : "🔍"}</div>
            <div style={{ fontWeight: 700, fontSize: 17, color: TEXT, marginBottom: 6 }}>{docs.length === 0 ? "Let's make your first one" : "Nothing matches"}</div>
            <div style={{ fontSize: 14, marginBottom: 18 }}>{docs.length === 0 ? "Create an estimate to quote a job, or an invoice to get paid." : "Try a different search or filter."}</div>
            {docs.length === 0 ? (
              <div style={{ display: "flex", gap: 10, justifyContent: "center", flexWrap: "wrap" }}>
                <button onClick={() => onNew("estimate")} style={bigBtn()}>📝 New Estimate</button>
                <button onClick={() => onNew("invoice")} style={{ ...btn("green"), padding: "12px 20px", fontSize: 15 }}>🧾 New Invoice</button>
              </div>
            ) : (
              <button onClick={() => { setSearch(""); setFilter("all"); setTypeFilter("all"); }} style={btn("ghost")}>Show everything</button>
            )}
          </div>
        ) : (
          <>
            {/* Computer: table */}
            <div className="cf-desktop" style={{ overflowX: "auto" }}>
              <table style={{ width: "100%", borderCollapse: "collapse" }}>
                <thead>
                  <tr style={{ borderBottom: `1px solid ${BORDER}` }}>
                    <th style={th()}>Customer</th>
                    <th style={th()}>Number</th>
                    <th style={th()}>Status</th>
                    <th style={th()}>Date</th>
                    <th style={th("right")}>Total</th>
                    <th style={th("right")}></th>
                  </tr>
                </thead>
                <tbody>
                  {shown.map(d => (
                    <tr key={`${d.kind}-${d.id}`} className="cf-row" onClick={() => open(d)} style={{ borderBottom: `1px solid ${BG}`, cursor: "pointer" }}>
                      <td style={{ padding: "13px 14px", fontWeight: 600, fontSize: 14, color: TEXT, maxWidth: 240, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                        {d.clientName || <span style={{ color: MUTED }}>No customer</span>}
                      </td>
                      <td style={{ padding: "13px 14px", whiteSpace: "nowrap" }}>
                        <div style={{ fontWeight: 700, color: ACCENT, fontSize: 13 }}>{d.number}</div>
                        <div style={{ fontSize: 11, color: MUTED }}>{d.kind === "invoice" ? "Invoice" : "Estimate"}</div>
                      </td>
                      <td style={{ padding: "13px 14px" }}><Badge status={d.overdue ? "overdue" : d.status} /></td>
                      <td style={{ padding: "13px 14px", fontSize: 13, color: MUTED, whiteSpace: "nowrap" }}>{d.date ? formatDate(d.date) : "—"}</td>
                      <td style={{ padding: "13px 14px", textAlign: "right", fontWeight: 700, fontFamily: "monospace", fontSize: 14, color: TEXT }}>{formatCurrency(d.total)}</td>
                      <td style={{ padding: "13px 14px", textAlign: "right", whiteSpace: "nowrap" }} onClick={stop}>
                        <a href={`/doc?kind=${d.kind}&id=${d.id}&email=1`} title="Email to client" style={{ ...small, marginRight: 6 }}>📧 Email</a>
                        <a href={`/doc?kind=${d.kind}&id=${d.id}`} title="PDF / Print" style={{ ...small, marginRight: 6 }}>📄 PDF</a>
                        <button onClick={() => text(d)} title="Text from your phone" style={{ ...small, marginRight: 6 }}>💬 Text</button>
                        {d.kind === "invoice" && (d.status === "paid"
                          ? <button onClick={() => setPaid(d, false)} style={small}>Undo paid</button>
                          : <button onClick={() => setPaid(d, true)} style={{ ...small, ...btn("green"), padding: "5px 10px", fontSize: 12 }}>✓ Paid</button>)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Phone: cards */}
            <div className="cf-mobile">
              {shown.map(d => (
                <div key={`m-${d.kind}-${d.id}`} onClick={() => open(d)} className="cf-card-tap" style={{ padding: "14px 14px 12px", borderBottom: `1px solid ${BG}`, cursor: "pointer" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", gap: 10, alignItems: "flex-start" }}>
                    <div style={{ minWidth: 0 }}>
                      <div style={{ fontWeight: 700, fontSize: 15, color: TEXT, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{d.clientName || "No customer"}</div>
                      <div style={{ fontSize: 12, color: MUTED, marginTop: 2 }}>
                        <span style={{ color: ACCENT, fontWeight: 700 }}>{d.number}</span> · {d.kind === "invoice" ? "Invoice" : "Estimate"} · {d.date ? formatDate(d.date) : "—"}
                      </div>
                    </div>
                    <div style={{ textAlign: "right", flexShrink: 0 }}>
                      <div style={{ fontWeight: 800, fontFamily: "monospace", fontSize: 16, color: TEXT }}>{formatCurrency(d.total)}</div>
                      <div style={{ marginTop: 4 }}><Badge status={d.overdue ? "overdue" : d.status} /></div>
                    </div>
                  </div>
                  <div style={{ display: "flex", gap: 6, marginTop: 10 }} onClick={stop}>
                    <a href={`/doc?kind=${d.kind}&id=${d.id}&email=1`} style={{ ...small, flex: 1, justifyContent: "center" }}>📧 Email</a>
                    <a href={`/doc?kind=${d.kind}&id=${d.id}`} style={{ ...small, flex: 1, justifyContent: "center" }}>📄 PDF</a>
                    <button onClick={() => text(d)} style={{ ...small, flex: 1, justifyContent: "center" }}>💬 Text</button>
                    {d.kind === "invoice" && (d.status === "paid"
                      ? <button onClick={() => setPaid(d, false)} style={{ ...small, flex: 1, justifyContent: "center" }}>Undo paid</button>
                      : <button onClick={() => setPaid(d, true)} style={{ ...small, ...btn("green"), padding: "5px 10px", fontSize: 12, flex: 1, justifyContent: "center" }}>✓ Paid</button>)}
                  </div>
                </div>
              ))}
            </div>
          </>
        )}

        {!loading && filtered.length > 0 && filteredInvoices.length > 0 && (
          <div style={{ borderTop: `1px solid ${BORDER}`, padding: "14px 16px", display: "grid", gridTemplateColumns: "repeat(3, minmax(0, 1fr))", gap: 12 }}>
            {[
              { label: "Total", value: totalAmt, color: TEXT },
              { label: "Paid", value: paidAmt, color: "#34d399" },
              { label: "Balance due", value: totalAmt - paidAmt, color: ACCENT },
            ].map(t => (
              <div key={t.label} style={{ minWidth: 0 }}>
                <div style={{ fontSize: 11, color: MUTED, fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.08em" }}>{t.label}</div>
                <div style={{ fontSize: 17, fontWeight: 800, color: t.color, fontFamily: "monospace", overflow: "hidden", textOverflow: "ellipsis" }}>{formatCurrency(t.value)}</div>
              </div>
            ))}
          </div>
        )}
      </div>

      {pages > 1 && (
        <div style={{ display: "flex", justifyContent: "center", alignItems: "center", gap: 12, marginTop: 16 }}>
          <button disabled={page === 1} onClick={() => setPage(p => p - 1)} style={{ ...btn("ghost"), opacity: page === 1 ? 0.4 : 1 }}>← Previous</button>
          <span style={{ fontSize: 13, color: MUTED }}>Page {page} of {pages}</span>
          <button disabled={page === pages} onClick={() => setPage(p => p + 1)} style={{ ...btn("ghost"), opacity: page === pages ? 0.4 : 1 }}>Next →</button>
        </div>
      )}
    </div>
  );
}

function ClientsTab() {
  const [clients, setClients] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<any>(null);
  const [form, setForm] = useState({ name: "", email: "", phone: "", address: "", notes: "" });
  const [saving, setSaving] = useState(false);

  useEffect(() => { loadClients(); }, []);

  const loadClients = async () => {
    setLoading(true);
    const { data } = await supabase.from('clients').select('*').order('created_at', { ascending: false });
    setClients(data || []);
    setLoading(false);
  };

  const openNew = () => { setForm({ name: "", email: "", phone: "", address: "", notes: "" }); setEditing("new"); };
  const openEdit = (c: any) => { setForm({ name: c.name, email: c.email || "", phone: c.phone || "", address: c.address || "", notes: c.notes || "" }); setEditing(c.id); };

  const handleSave = async () => {
    if (!form.name) { alert('Name is required!'); return; }
    setSaving(true);
    if (editing === "new") {
      await supabase.from('clients').insert({ name: form.name, email: form.email, phone: form.phone, address: form.address, notes: form.notes });
    } else {
      await supabase.from('clients').update({ name: form.name, email: form.email, phone: form.phone, address: form.address, notes: form.notes }).eq('id', editing);
    }
    setSaving(false);
    setEditing(null);
    loadClients();
  };

  const handleDelete = async (id: string) => {
    await supabase.from('clients').delete().eq('id', id);
    setClients(prev => prev.filter(c => c.id !== id));
  };

  if (editing) return (
    <div>
      <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 24 }}>
        <button onClick={() => setEditing(null)} style={{ background: "none", border: "none", color: MUTED, cursor: "pointer", fontSize: 22, padding: 0 }}>←</button>
        <div style={{ fontSize: 18, fontWeight: 700, color: TEXT }}>{editing === "new" ? "New Customer" : "Edit Customer"}</div>
      </div>
      <div style={{ maxWidth: 600 }}>
        <Section title="Client Info">
          <div style={{ display: "grid", gap: 12 }}>
            <LabeledInput label="Name *" value={form.name} onChange={v => setForm(p => ({ ...p, name: v }))} placeholder="John Smith" />
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
              <LabeledInput label="Email" value={form.email} onChange={v => setForm(p => ({ ...p, email: v }))} placeholder="john@email.com" type="email" />
              <LabeledInput label="Phone" value={form.phone} onChange={v => setForm(p => ({ ...p, phone: v }))} placeholder="+1 555 000 0000" type="tel" />
            </div>
            <LabeledInput label="Address" value={form.address} onChange={v => setForm(p => ({ ...p, address: v }))} placeholder="123 Main St, Chicago, IL" />
            <div>
              <label style={{ display: "block", fontSize: 11, color: MUTED, fontWeight: 600, marginBottom: 5, textTransform: "uppercase", letterSpacing: "0.06em" }}>Notes</label>
              <textarea value={form.notes} onChange={e => setForm(p => ({ ...p, notes: e.target.value }))} placeholder="Any notes about this client..." rows={3} style={{ ...iS(), width: "100%", resize: "vertical", lineHeight: 1.6 }} />
            </div>
          </div>
        </Section>
        <div style={{ display: "flex", gap: 10 }}>
          <button onClick={() => setEditing(null)} style={btn("ghost")}>Cancel</button>
          <button onClick={handleSave} disabled={saving} style={btn("primary")}>{saving ? "Saving..." : "Save Client"}</button>
        </div>
      </div>
    </div>
  );

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24 }}>
        <div style={{ fontSize: 24, fontWeight: 800, color: TEXT }}>Customers <span style={{ fontSize: 14, color: MUTED, fontWeight: 400 }}>({clients.length})</span></div>
        <button onClick={openNew} style={{ ...btn("primary"), fontSize: 14, padding: "10px 20px" }}>+ New Customer</button>
      </div>
      <div style={{ background: CARD, border: `1px solid ${BORDER}`, borderRadius: 12, overflow: "hidden" }}>
        {loading ? (
          <div style={{ padding: 60, textAlign: "center", color: MUTED }}>Loading...</div>
        ) : clients.length === 0 ? (
          <div style={{ padding: 60, textAlign: "center", color: MUTED }}>
            <div style={{ fontSize: 40, marginBottom: 12 }}>👥</div>
            <div style={{ fontWeight: 600, color: TEXT, marginBottom: 6 }}>No customers yet</div>
            <div style={{ fontSize: 13 }}>Add one here, or just type a new name on an invoice or estimate and it's saved for you.</div>
            <button onClick={openNew} style={{ ...btn("primary"), margin: "20px auto 0" }}>+ Add First Customer</button>
          </div>
        ) : (
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead>
              <tr style={{ borderBottom: `1px solid ${BORDER}` }}>
                {["Name","Email","Phone","Address",""].map((h, i) => (
                  <th key={i} className={i === 1 || i === 3 ? "cf-desktop" : undefined} style={{ padding: "10px 16px", textAlign: i >= 4 ? "right" : "left", fontSize: 11, color: MUTED, fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.06em" }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {clients.map(c => (
                <tr key={c.id} onClick={() => openEdit(c)} style={{ borderBottom: `1px solid ${BG}`, cursor: "pointer" }}
                  onMouseEnter={e => (e.currentTarget as HTMLElement).style.background = BG}
                  onMouseLeave={e => (e.currentTarget as HTMLElement).style.background = "transparent"}>
                  <td style={{ padding: "14px 16px", fontWeight: 700, color: TEXT }}>{c.name}</td>
                  <td className="cf-desktop" style={{ padding: "14px 16px", fontSize: 13, color: MUTED }}>{c.email || "—"}</td>
                  <td style={{ padding: "14px 16px", fontSize: 13, color: MUTED }}>{c.phone || "—"}</td>
                  <td className="cf-desktop" style={{ padding: "14px 16px", fontSize: 13, color: MUTED }}>{c.address || "—"}</td>
                  <td style={{ padding: "14px 16px", textAlign: "right" }}>
                    <button onClick={e => { e.stopPropagation(); if (confirm(`Delete ${c.name} from your customers?`)) handleDelete(c.id); }} style={{ ...btn("danger"), padding: "4px 10px", fontSize: 12 }}>Delete</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}

function ReportsTab() {
  const [docs, setDocs] = useState<Doc[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => { (async () => { setLoading(true); setDocs(await loadDocs()); setLoading(false); })(); }, []);

  if (loading) return <div style={{ padding: 60, textAlign: "center", color: MUTED }}>Loading...</div>;

  const invoices = docs.filter(d => d.kind === "invoice");
  const openEstimates = docs.filter(d => d.kind === "estimate" && !["accepted", "declined"].includes(d.status));
  const invoiced = invoices.reduce((s, d) => s + d.total, 0);
  const collected = invoices.reduce((s, d) => s + d.paid, 0);
  const overdueAmt = invoices.filter(d => d.overdue).reduce((s, d) => s + d.total, 0);

  // Last 12 months, newest first
  const months: { key: string; label: string; invoiced: number; collected: number; count: number }[] = [];
  const now = new Date();
  for (let i = 0; i < 12; i++) {
    const dt = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const key = `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, "0")}`;
    months.push({ key, label: dt.toLocaleDateString("en-US", { month: "short", year: "numeric" }), invoiced: 0, collected: 0, count: 0 });
  }
  for (const d of invoices) {
    const m = months.find(m => (d.date || "").startsWith(m.key));
    if (m) { m.invoiced += d.total; m.collected += d.paid; m.count++; }
  }
  const maxMonth = Math.max(1, ...months.map(m => m.invoiced));

  // Top customers by amount invoiced
  const byCustomer: Record<string, { name: string; total: number; due: number; count: number }> = {};
  for (const d of invoices) {
    const name = d.clientName || "No customer";
    const c = (byCustomer[name] ||= { name, total: 0, due: 0, count: 0 });
    c.total += d.total; c.due += d.total - d.paid; c.count++;
  }
  const topCustomers = Object.values(byCustomer).sort((a, b) => b.total - a.total).slice(0, 10);

  return (
    <div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: 16, marginBottom: 24 }}>
        {[
          { label: "Total Invoiced", value: formatCurrency(invoiced), icon: "🧾" },
          { label: "Collected", value: formatCurrency(collected), icon: "✅" },
          { label: "Balance Due", value: formatCurrency(invoiced - collected), icon: "⏳" },
          { label: "Overdue", value: formatCurrency(overdueAmt), icon: "⚠️" },
          { label: `Open Estimates (${openEstimates.length})`, value: formatCurrency(openEstimates.reduce((s, d) => s + d.total, 0)), icon: "📋" },
        ].map((s, i) => (
          <div key={i} style={{ background: CARD, border: `1px solid ${BORDER}`, borderRadius: 12, padding: "18px 20px" }}>
            <div style={{ fontSize: 22, marginBottom: 6 }}>{s.icon}</div>
            <div style={{ fontSize: 22, fontWeight: 800, color: TEXT, fontFamily: "monospace" }}>{s.value}</div>
            <div style={{ fontSize: 12, color: MUTED, marginTop: 2 }}>{s.label}</div>
          </div>
        ))}
      </div>

      <Section title="Invoiced by Month (last 12 months)">
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          {months.map(m => (
            <div key={m.key} style={{ display: "grid", gridTemplateColumns: "80px 1fr 110px", gap: 12, alignItems: "center" }}>
              <div style={{ fontSize: 12, color: MUTED }}>{m.label}</div>
              <div style={{ background: BG, borderRadius: 6, height: 18, position: "relative", overflow: "hidden" }}>
                <div style={{ position: "absolute", inset: 0, width: `${(m.invoiced / maxMonth) * 100}%`, background: PRIMARY, borderRadius: 6 }} />
                <div style={{ position: "absolute", inset: 0, width: `${(m.collected / maxMonth) * 100}%`, background: ACCENT, borderRadius: 6 }} />
              </div>
              <div style={{ fontSize: 13, color: TEXT, fontFamily: "monospace", textAlign: "right" }}>{formatCurrency(m.invoiced)}</div>
            </div>
          ))}
        </div>
        <div style={{ display: "flex", gap: 16, marginTop: 12, fontSize: 12, color: MUTED }}>
          <span><span style={{ display: "inline-block", width: 10, height: 10, background: ACCENT, borderRadius: 2, marginRight: 6 }} />Collected</span>
          <span><span style={{ display: "inline-block", width: 10, height: 10, background: PRIMARY, border: `1px solid ${BORDER}`, borderRadius: 2, marginRight: 6 }} />Invoiced</span>
        </div>
      </Section>

      <Section title="Top Customers">
        {topCustomers.length === 0 ? (
          <div style={{ padding: 20, textAlign: "center", color: MUTED, fontSize: 13 }}>No invoices yet.</div>
        ) : (
          <div style={{ overflowX: "auto" }}>
            <table style={{ width: "100%", borderCollapse: "collapse", minWidth: 420 }}>
              <thead>
                <tr style={{ borderBottom: `1px solid ${BORDER}` }}>
                  {["Customer", "Invoices", "Total", "Balance Due"].map((h, i) => (
                    <th key={h} style={{ padding: "8px 10px", textAlign: i === 0 ? "left" : "right", fontSize: 11, color: MUTED, fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.06em" }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {topCustomers.map(c => (
                  <tr key={c.name} style={{ borderBottom: `1px solid ${BG}` }}>
                    <td style={{ padding: "10px", fontSize: 14, color: TEXT, fontWeight: 600 }}>{c.name}</td>
                    <td style={{ padding: "10px", fontSize: 13, color: MUTED, textAlign: "right" }}>{c.count}</td>
                    <td style={{ padding: "10px", fontSize: 13, color: TEXT, textAlign: "right", fontFamily: "monospace" }}>{formatCurrency(c.total)}</td>
                    <td style={{ padding: "10px", fontSize: 13, color: c.due > 0 ? ACCENT : MUTED, textAlign: "right", fontFamily: "monospace" }}>{formatCurrency(c.due)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Section>
    </div>
  );
}

function AdminTab() {
  const [pending, setPending] = useState<any[]>([]);
  const [approved, setApproved] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => { loadProfiles(); }, []);

  const loadProfiles = async () => {
    setLoading(true);
    const { data } = await supabase.from('profiles').select('*').order('created_at', { ascending: false });
    setPending((data || []).filter((p: any) => !p.approved));
    setApproved((data || []).filter((p: any) => p.approved));
    setLoading(false);
  };

  const approveUser = async (id: string) => {
    await supabase.from('profiles').update({ approved: true }).eq('id', id);
    loadProfiles();
  };

  const revokeUser = async (id: string) => {
    await supabase.from('profiles').update({ approved: false }).eq('id', id);
    loadProfiles();
  };

  if (loading) return <div style={{ padding: 60, textAlign: "center", color: MUTED }}>Loading...</div>;

  return (
    <div>
      <div style={{ fontSize: 18, fontWeight: 700, color: TEXT, marginBottom: 24 }}>
        Admin <span style={{ fontSize: 13, color: MUTED, fontWeight: 400 }}>— approve new signups</span>
      </div>

      <Section title={`Pending Approval (${pending.length})`}>
        {pending.length === 0 ? (
          <div style={{ padding: 20, textAlign: "center", color: MUTED, fontSize: 13 }}>No one waiting right now.</div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            {pending.map((p: any) => (
              <div key={p.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "10px 14px", background: BG, borderRadius: 8 }}>
                <div>
                  <div style={{ fontWeight: 600, color: TEXT, fontSize: 14 }}>{p.email || p.id}</div>
                  <div style={{ fontSize: 11, color: MUTED }}>Signed up {p.created_at ? formatDate(p.created_at) : ""}</div>
                </div>
                <button onClick={() => approveUser(p.id)} style={{ ...btn("primary"), fontSize: 12, padding: "6px 14px" }}>✓ Approve</button>
              </div>
            ))}
          </div>
        )}
      </Section>

      <Section title={`Approved Users (${approved.length})`}>
        {approved.length === 0 ? (
          <div style={{ padding: 20, textAlign: "center", color: MUTED, fontSize: 13 }}>No approved users yet.</div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            {approved.map((p: any) => (
              <div key={p.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "10px 14px", background: BG, borderRadius: 8 }}>
                <div style={{ fontWeight: 600, color: TEXT, fontSize: 14 }}>{p.email || p.id}</div>
                {p.email !== OWNER_EMAIL && (
                  <button onClick={() => revokeUser(p.id)} style={{ ...btn("danger"), fontSize: 12, padding: "6px 14px" }}>Revoke</button>
                )}
              </div>
            ))}
          </div>
        )}
      </Section>
    </div>
  );
}

// Shows iPhone/iPad users how to put CotizaFlow on their home screen, until they do it or close the tip.
function InstallTip() {
  const [show, setShow] = useState(false);

  useEffect(() => {
    const ua = navigator.userAgent;
    const isIOS = /iPhone|iPad|iPod/.test(ua) || (ua.includes("Macintosh") && navigator.maxTouchPoints > 1);
    const standalone = window.matchMedia("(display-mode: standalone)").matches || (navigator as any).standalone === true;
    let dismissed = false;
    try { dismissed = localStorage.getItem("cf-install-tip-dismissed") === "1"; } catch { /* storage blocked */ }
    setShow(isIOS && !standalone && !dismissed);
  }, []);

  if (!show) return null;

  const close = () => {
    setShow(false);
    try { localStorage.setItem("cf-install-tip-dismissed", "1"); } catch { /* storage blocked */ }
  };

  return (
    <div style={{ display: "flex", alignItems: "center", gap: 12, background: CARD, border: `1px solid ${ACCENT}55`, borderRadius: 12, padding: "12px 14px", marginBottom: 20 }}>
      <Image src="/apple-touch-icon.png" alt="" width={40} height={40} style={{ borderRadius: 9 }} />
      <div style={{ flex: 1, fontSize: 13, color: TEXT, lineHeight: 1.45 }}>
        <strong>Install CotizaFlow on your iPhone.</strong>{" "}
        <span style={{ color: MUTED }}>In Safari, tap the Share button <span style={{ whiteSpace: "nowrap" }}>(□↑)</span>, then <strong style={{ color: TEXT }}>Add to Home Screen</strong>.</span>
      </div>
      <button onClick={close} aria-label="Close" style={{ background: "none", border: "none", color: MUTED, fontSize: 20, cursor: "pointer", padding: 4 }}>×</button>
    </div>
  );
}

// ---------- Billing: 14-day free trial, then CotizaFlow Pro through Stripe ----------

const TRIAL_DAYS = 14;
// Accounts made before billing launched get their 14 days counted from launch day, not sign-up.
const BILLING_LAUNCH = new Date("2026-10-24T00:00:00-05:00").getTime();
const PRICE_LABEL = "$19/month";

type Access = {
  state: "owner" | "open" | "active" | "trial" | "past_due" | "locked";
  daysLeft: number;
  status: string;
  periodEnd: string | null;
  hasCustomer: boolean;
};

// billing comes from /api/billing/status, which asks Stripe directly.
function getAccess(profile: any, isAdmin: boolean, billing: any): Access {
  const status = billing?.status || "";
  const periodEnd = billing?.periodEnd || null;
  const hasCustomer = !!billing?.hasCustomer;
  const signedUp = profile?.created_at ? new Date(profile.created_at).getTime() : Date.now();
  const created = Math.max(signedUp, BILLING_LAUNCH);
  const daysLeft = Math.max(0, Math.ceil((created + TRIAL_DAYS * 86400000 - Date.now()) / 86400000));
  const base = { daysLeft, status, periodEnd, hasCustomer };
  if (isAdmin) return { state: "owner", ...base };
  // Billing not set up yet, or Stripe couldn't be reached: never lock anyone out.
  if (!billing || billing.configured === false || billing.error) return { state: "open", ...base };
  if (status === "active" || status === "trialing") return { state: "active", ...base };
  if (status === "past_due") return { state: "past_due", ...base };
  if (daysLeft > 0) return { state: "trial", ...base };
  return { state: "locked", ...base };
}

// Asks our server for a Stripe page (checkout or billing management) and goes there.
async function goToStripe(kind: "checkout" | "portal") {
  const { data: { session } } = await supabase.auth.getSession();
  const res = await fetch(`/api/billing/${kind}`, { method: "POST", headers: { Authorization: `Bearer ${session?.access_token || ""}` } });
  const out = await res.json().catch(() => ({}));
  if (res.ok && out.url) { window.location.href = out.url; return; }
  alert(out.error || "Something went wrong. Try again.");
}

function SubscribeButton({ label = `Subscribe — ${PRICE_LABEL}`, big = false }: { label?: string; big?: boolean }) {
  const [busy, setBusy] = useState(false);
  return (
    <button disabled={busy} onClick={async () => { setBusy(true); await goToStripe("checkout"); setBusy(false); }}
      style={{ ...btn("primary"), ...(big ? { fontSize: 16, padding: "14px 28px" } : {}) }}>
      {busy ? "Opening checkout…" : label}
    </button>
  );
}

function BillingBanner({ access, onOpen }: { access: Access; onOpen: () => void }) {
  if (access.state === "trial") return (
    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12, flexWrap: "wrap", background: CARD, border: `1px solid ${BORDER}`, borderRadius: 12, padding: "10px 14px", marginBottom: 20, fontSize: 13 }}>
      <span style={{ color: MUTED }}>🎁 <strong style={{ color: TEXT }}>{access.daysLeft} {access.daysLeft === 1 ? "day" : "days"} left</strong> in your free trial.</span>
      <button onClick={onOpen} style={{ ...btn("ghost"), padding: "5px 12px", fontSize: 12 }}>See plan</button>
    </div>
  );
  if (access.state === "past_due") return (
    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12, flexWrap: "wrap", background: "#431407", border: "1px solid #fb923c55", borderRadius: 12, padding: "10px 14px", marginBottom: 20, fontSize: 13, color: "#fed7aa" }}>
      <span>⚠️ Your last payment didn&apos;t go through. Update your card to keep CotizaFlow running.</span>
      <button onClick={() => goToStripe("portal")} style={{ ...btn("primary"), padding: "5px 12px", fontSize: 12 }}>Update card</button>
    </div>
  );
  return null;
}

function BillingTab({ access }: { access: Access }) {
  const statusText: Record<Access["state"], string> = {
    owner: "Owner account — always free",
    open: "Free access",
    active: access.status === "trialing" ? "CotizaFlow Pro — trial, card on file" : "CotizaFlow Pro — active",
    trial: `Free trial — ${access.daysLeft} ${access.daysLeft === 1 ? "day" : "days"} left`,
    past_due: "Payment failed — please update your card",
    locked: "Trial ended",
  };
  return (
    <div style={{ maxWidth: 560 }}>
      <Section title="Your Plan">
        <div style={{ fontSize: 20, fontWeight: 800, color: TEXT, marginBottom: 6 }}>{statusText[access.state]}</div>
        {access.periodEnd && access.state !== "owner" && (
          <div style={{ fontSize: 13, color: MUTED, marginBottom: 6 }}>
            {access.status === "canceled" ? "Ended" : access.status === "trialing" ? "First charge on" : "Renews on"} {formatDate(access.periodEnd)}
          </div>
        )}
        {access.state !== "owner" && (
          <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginTop: 16 }}>
            {(access.state === "trial" || access.state === "locked") && <SubscribeButton />}
            {access.hasCustomer && <button onClick={() => goToStripe("portal")} style={btn("secondary")}>Manage billing & receipts</button>}
          </div>
        )}
        {access.state === "owner" && (
          <div style={{ marginTop: 14 }}>
            <div style={{ fontSize: 13, color: MUTED, marginBottom: 12, lineHeight: 1.6 }}>
              This is what landscapers see. Use the button to open the real Stripe checkout page. While Stripe is in test mode, use card 4242 4242 4242 4242 (any future date, any CVC). No real money moves.
            </div>
            <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
              <SubscribeButton label="Preview the checkout" />
              <button onClick={() => goToStripe("portal")} style={btn("secondary")}>Preview Manage billing</button>
            </div>
          </div>
        )}
      </Section>
      <Section title="CotizaFlow Pro">
        <div style={{ fontSize: 28, fontWeight: 900, color: TEXT }}>{PRICE_LABEL.split("/")[0]}<span style={{ fontSize: 14, color: MUTED, fontWeight: 500 }}> / month</span></div>
        {["Unlimited invoices & estimates", "PDF, print & email to clients", "Your logo, colors & wording", "Reports & mark-paid tracking", "Cancel anytime"].map(f => (
          <div key={f} style={{ fontSize: 14, color: MUTED, marginTop: 8 }}><span style={{ color: ACCENT, marginRight: 8 }}>→</span>{f}</div>
        ))}
        {access.state === "trial" && <div style={{ fontSize: 12, color: MUTED, marginTop: 14 }}>Subscribe now and you won&apos;t be charged until your free trial ends.</div>}
      </Section>
    </div>
  );
}

// One-time banner telling contractors they can email invoices and estimates straight to clients.
function EmailAnnouncement() {
  const KEY = "cf-email-announce-v1";
  const [show, setShow] = useState(false);
  useEffect(() => { try { setShow(!localStorage.getItem(KEY)); } catch { setShow(true); } }, []);
  if (!show) return null;
  const close = () => { try { localStorage.setItem(KEY, "1"); } catch {} setShow(false); };
  return (
    <div style={{ position: "relative", display: "flex", gap: 16, alignItems: "center", flexWrap: "wrap", background: `linear-gradient(135deg, ${PRIMARY}, ${CARD})`, border: `1px solid ${ACCENT}55`, borderRadius: 14, padding: "18px 44px 18px 20px", marginBottom: 20 }}>
      <div style={{ fontSize: 30, lineHeight: 1 }}>📧</div>
      <div style={{ flex: "1 1 260px" }}>
        <div style={{ fontSize: 11, fontWeight: 800, color: ACCENT, letterSpacing: "0.12em", textTransform: "uppercase", marginBottom: 4 }}>New</div>
        <div style={{ fontWeight: 800, fontSize: 17, color: TEXT, marginBottom: 4 }}>Email invoices and estimates straight to your clients</div>
        <div style={{ fontSize: 13, color: MUTED, lineHeight: 1.5 }}>Open any invoice or estimate and tap <strong style={{ color: TEXT }}>📧 Email to Client</strong>. Your client gets a professional email with the PDF attached, from invoices@cotizaflow.com, and their replies come straight to you.</div>
      </div>
      <button onClick={close} aria-label="Close" style={{ position: "absolute", top: 10, right: 12, background: "none", border: "none", color: MUTED, cursor: "pointer", fontSize: 20, padding: 0 }}>×</button>
    </div>
  );
}

function Paywall({ email }: { email: string }) {
  return (
    <div style={{ background: BG, minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", padding: 24, fontFamily: "'Segoe UI', sans-serif", color: TEXT }}>
      <div style={{ background: CARD, border: `1px solid ${BORDER}`, borderRadius: 16, padding: 36, maxWidth: 440, width: "100%", textAlign: "center" }}>
        <Image src="/cotizaflow-mark.png" alt="CotizaFlow" width={64} height={64} style={{ borderRadius: 12, objectFit: "contain", display: "block", margin: "0 auto 14px" }} />
        <div style={{ fontSize: 24, fontWeight: 900, marginBottom: 8 }}>Your free trial has ended</div>
        <div style={{ fontSize: 14, color: MUTED, lineHeight: 1.6, marginBottom: 24 }}>
          Subscribe to CotizaFlow Pro for {PRICE_LABEL} to keep sending estimates and invoices. Everything you made is saved and waiting.
        </div>
        <SubscribeButton big />
        <div style={{ display: "flex", justifyContent: "center", gap: 16, marginTop: 20, fontSize: 13 }}>
          <button onClick={() => goToStripe("portal")} style={{ background: "none", border: "none", color: MUTED, cursor: "pointer", fontFamily: "inherit" }}>Manage billing</button>
          <button onClick={async () => { await supabase.auth.signOut(); window.location.href = '/login'; }} style={{ background: "none", border: "none", color: MUTED, cursor: "pointer", fontFamily: "inherit" }}>Sign out ({email})</button>
        </div>
      </div>
    </div>
  );
}

type Tab = "documents" | "customers" | "reports" | "billing" | "admin";

export default function App() {
  const [tab, setTab] = useState<Tab>("documents");
  const [editing, setEditing] = useState<{ kind: DocKind; doc: any } | null>(null);
  const [newOpen, setNewOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [listKey, setListKey] = useState(0);
  const [authChecked, setAuthChecked] = useState(false);
  const [userEmail, setUserEmail] = useState("");
  const [profile, setProfile] = useState<any>(null);
  const [billingNote, setBillingNote] = useState("");
  const [billing, setBilling] = useState<any>(null);

  useEffect(() => { checkAuth(); }, []);

  const loadProfile = async (userId: string) => {
    const { data } = await supabase.from('profiles').select('*').eq('id', userId).single();
    return data;
  };

  const loadBilling = async () => {
    try {
      const { data: { session } } = await supabase.auth.getSession();
      const res = await fetch('/api/billing/status', { headers: { Authorization: `Bearer ${session?.access_token || ""}` } });
      return await res.json();
    } catch { return { error: "unavailable" }; }
  };

  const checkAuth = async () => {
    const { data: { user } } = await supabase.auth.getUser()
    const wantsBilling = new URLSearchParams(window.location.search).get("tab") === "billing";
    if (!user) { window.location.href = wantsBilling ? '/login?next=billing' : '/login'; return; }
    if (wantsBilling) { setTab("billing"); window.history.replaceState(null, "", "/dashboard"); }
    const prof = await loadProfile(user.id);
    if (!prof?.approved) { await supabase.auth.signOut(); window.location.href = '/login'; return; }
    setUserEmail(user.email || "");
    setProfile(prof);
    if (user.email !== OWNER_EMAIL) setBilling(await loadBilling());
    setAuthChecked(true);

    // Coming back from Stripe checkout: confirm the subscription with Stripe.
    const back = new URLSearchParams(window.location.search).get("billing");
    if (back) {
      window.history.replaceState(null, "", "/dashboard");
      if (back === "canceled") { setBillingNote("Checkout canceled. You weren't charged."); return; }
      setBillingNote("Thanks! Finishing your subscription…");
      for (let i = 0; i < 6; i++) {
        const b = await loadBilling();
        if (b?.status === "active" || b?.status === "trialing") { setBilling(b); setBillingNote("🎉 You're subscribed to CotizaFlow Pro. Thank you!"); return; }
        await new Promise(r => setTimeout(r, 2000));
      }
      setBillingNote("Payment received. Your plan will update in a minute — refresh if it doesn't.");
    }
  }

  const isAdmin = userEmail === OWNER_EMAIL;
  const access = getAccess(profile, isAdmin, billing);

  if (!authChecked) return (
    <div style={{ background: BG, minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", color: MUTED, fontFamily: "sans-serif" }}>Loading...</div>
  );

  if (access.state === "locked") return <Paywall email={userEmail} />;

  if (editing) return (
    <DocEditor key={`${editing.kind}-${editing.doc.id}`} kind={editing.kind} initial={editing.doc}
      onClose={() => { setEditing(null); setTab("documents"); setListKey(k => k + 1); }}
      onOpenInvoice={inv => setEditing({ kind: "invoice", doc: inv })} />
  );

  const startNew = async (kind: DocKind) => {
    setNewOpen(false);
    const base = kind === "invoice" ? defaultInvoice() : defaultEstimate();
    setEditing({ kind, doc: { ...base, number: await nextNumber(kind), isNew: true } });
  };

  const NAV: { key: Tab; label: string; icon: string }[] = [
    { key: "documents", label: "Documents", icon: "📄" },
    { key: "customers", label: "Customers", icon: "👥" },
    { key: "reports", label: "Reports", icon: "📊" },
    { key: "billing", label: "Billing", icon: "💳" },
    ...(isAdmin ? [{ key: "admin" as Tab, label: "Admin", icon: "🛡️" }] : []),
  ];
  const go = (t: Tab) => { setTab(t); setMenuOpen(false); setNewOpen(false); window.scrollTo(0, 0); };
  const menuItem: React.CSSProperties = { display: "block", width: "100%", textAlign: "left", background: "none", border: "none", color: TEXT, padding: "11px 14px", fontSize: 14, cursor: "pointer", fontFamily: "inherit", textDecoration: "none", borderRadius: 8 };

  return (
    <div style={{ background: BG, minHeight: "100vh", fontFamily: "'Segoe UI', sans-serif", color: TEXT }}>
      <CfStyles />

      {/* Top bar */}
      <div style={{ position: "sticky", top: 0, zIndex: 20, background: CARD, borderBottom: `1px solid ${BORDER}` }}>
        <div style={{ maxWidth: 1100, margin: "0 auto", padding: "10px 16px", display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 18, minWidth: 0 }}>
            <button onClick={() => go("documents")} style={{ display: "flex", alignItems: "center", gap: 10, background: "none", border: "none", cursor: "pointer", padding: 0, color: TEXT, fontFamily: "inherit" }}>
              <Image src="/cotizaflow-mark.png" alt="CotizaFlow" width={36} height={36} style={{ borderRadius: 8, objectFit: "contain" }} />
              <span style={{ textAlign: "left", lineHeight: 1.1 }}>
                <span style={{ display: "block", fontSize: 17, fontWeight: 800 }}>CotizaFlow</span>
                <span style={{ display: "block", fontSize: 9, color: MUTED, fontWeight: 600, letterSpacing: "0.1em", textTransform: "uppercase" }}>Built by Gumers Landscaping</span>
              </span>
            </button>
            <nav className="cf-desktop" style={{ display: "flex", gap: 2 }}>
              {NAV.map(n => (
                <button key={n.key} onClick={() => go(n.key)} style={{
                  background: tab === n.key ? BG : "transparent", color: tab === n.key ? ACCENT : MUTED,
                  border: "none", borderRadius: 8, padding: "8px 12px", fontSize: 14, fontWeight: tab === n.key ? 700 : 500, cursor: "pointer", fontFamily: "inherit",
                }}>{n.label}</button>
              ))}
              <a href="/studio#design" style={{ color: MUTED, textDecoration: "none", padding: "8px 12px", fontSize: 14 }}>Studio</a>
            </nav>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: 8, position: "relative" }}>
            <button onClick={() => { setNewOpen(o => !o); setMenuOpen(false); }} className="cf-desktop" style={{ ...bigBtn(), padding: "9px 18px" }}>+ New</button>
            <button onClick={() => { setMenuOpen(o => !o); setNewOpen(false); }} aria-label="Account" style={{ width: 38, height: 38, borderRadius: "50%", background: PRIMARY, border: `1px solid ${BORDER}`, color: ACCENT, fontWeight: 800, fontSize: 15, cursor: "pointer", fontFamily: "inherit" }}>
              {(userEmail[0] || "?").toUpperCase()}
            </button>

            {menuOpen && (
              <div style={{ position: "absolute", right: 0, top: 46, width: 240, background: CARD, border: `1px solid ${BORDER}`, borderRadius: 12, padding: 6, boxShadow: "0 16px 40px rgba(0,0,0,0.45)", zIndex: 40 }}>
                <div style={{ padding: "10px 14px", fontSize: 12, color: MUTED, borderBottom: `1px solid ${BORDER}`, marginBottom: 4, overflow: "hidden", textOverflow: "ellipsis" }}>{userEmail}</div>
                <button onClick={() => go("billing")} style={menuItem}>💳 Billing & plan</button>
                {isAdmin && <button onClick={() => go("admin")} style={menuItem}>🛡️ Admin</button>}
                <a href="/studio#design" style={menuItem}>🎨 CotizaFlow Studio</a>
                <a href="/" style={menuItem}>🏠 CotizaFlow homepage</a>
                <button onClick={async () => { await supabase.auth.signOut(); window.location.href = '/login'; }} style={{ ...menuItem, color: "#f87171" }}>Sign out</button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* "+ New" choices */}
      {newOpen && (
        <div onClick={() => setNewOpen(false)} style={{ position: "fixed", inset: 0, zIndex: 50, background: "rgba(0,0,0,0.55)", display: "flex", alignItems: "flex-end", justifyContent: "center" }}>
          <div onClick={e => e.stopPropagation()} style={{ width: "100%", maxWidth: 460, background: CARD, border: `1px solid ${BORDER}`, borderRadius: "18px 18px 0 0", padding: "18px 16px calc(18px + env(safe-area-inset-bottom))" }}>
            <div style={{ fontWeight: 800, fontSize: 17, marginBottom: 12 }}>Create something new</div>
            {[
              { icon: "📝", label: "New Estimate", sub: "Quote a job for a customer", on: () => startNew("estimate") },
              { icon: "🧾", label: "New Invoice", sub: "Bill a customer and get paid", on: () => startNew("invoice") },
              { icon: "👥", label: "New Customer", sub: "Add someone to your list", on: () => go("customers") },
              { icon: "🎨", label: "Design in Studio", sub: "Draw the job, get the estimate", on: () => { window.location.href = "/studio#design"; } },
            ].map(o => (
              <button key={o.label} onClick={o.on} className="cf-card-tap" style={{ display: "flex", alignItems: "center", gap: 14, width: "100%", textAlign: "left", background: BG, border: `1px solid ${BORDER}`, borderRadius: 12, padding: "14px 16px", marginBottom: 8, cursor: "pointer", color: TEXT, fontFamily: "inherit" }}>
                <span style={{ fontSize: 26 }}>{o.icon}</span>
                <span><span style={{ display: "block", fontWeight: 700, fontSize: 15 }}>{o.label}</span><span style={{ fontSize: 12, color: MUTED }}>{o.sub}</span></span>
              </button>
            ))}
            <button onClick={() => setNewOpen(false)} style={{ ...btn("ghost"), width: "100%", justifyContent: "center", marginTop: 4, padding: "11px" }}>Cancel</button>
          </div>
        </div>
      )}

      <div className="cf-app-main" style={{ maxWidth: 1100, margin: "0 auto", padding: "22px 16px 48px" }}>
        <InstallTip />
        <EmailAnnouncement />
        {billingNote && (
          <div style={{ display: "flex", justifyContent: "space-between", gap: 12, background: PRIMARY, border: `1px solid ${BORDER}`, borderRadius: 12, padding: "10px 14px", marginBottom: 20, fontSize: 13, color: TEXT }}>
            <span>{billingNote}</span>
            <button onClick={() => setBillingNote("")} aria-label="Close" style={{ background: "none", border: "none", color: MUTED, cursor: "pointer", fontSize: 18, padding: 0 }}>×</button>
          </div>
        )}
        <BillingBanner access={access} onOpen={() => go("billing")} />

        {tab === "documents" && (
          <>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12, flexWrap: "wrap", marginBottom: 16 }}>
              <div>
                <div style={{ fontSize: 24, fontWeight: 800 }}>Documents</div>
                <div style={{ fontSize: 13, color: MUTED }}>Your invoices and estimates in one place.</div>
              </div>
              <div className="cf-desktop" style={{ display: "flex", gap: 8 }}>
                <button onClick={() => startNew("estimate")} style={{ ...btn("green"), padding: "10px 16px" }}>📝 New Estimate</button>
                <button onClick={() => startNew("invoice")} style={{ ...bigBtn(), padding: "10px 18px" }}>🧾 New Invoice</button>
              </div>
            </div>
            <DocumentsTab key={listKey} onOpen={(kind, raw) => setEditing({ kind, doc: raw })} onNew={startNew} />
            <a href="/studio#design" style={{ display: "flex", alignItems: "center", gap: 14, marginTop: 20, padding: "14px 16px", background: `linear-gradient(135deg, ${PRIMARY}, ${CARD})`, border: `1px solid ${ACCENT}44`, borderRadius: 12, textDecoration: "none", color: TEXT }}>
              <span style={{ fontSize: 26 }}>🎨</span>
              <span style={{ flex: 1, minWidth: 0 }}>
                <span style={{ display: "block", fontWeight: 800, fontSize: 15 }}>CotizaFlow Studio</span>
                <span style={{ fontSize: 13, color: MUTED }}>Draw the patio, walls and plantings. Studio counts the materials and prices the job.</span>
              </span>
              <span style={{ color: ACCENT, fontWeight: 800, whiteSpace: "nowrap" }}>Open →</span>
            </a>
          </>
        )}
        {tab === "customers" && <ClientsTab />}
        {tab === "reports" && <><div style={{ fontSize: 24, fontWeight: 800, marginBottom: 16 }}>Reports</div><ReportsTab /></>}
        {tab === "billing" && <BillingTab access={access} />}
        {tab === "admin" && isAdmin && <AdminTab />}
      </div>

      {/* Phone: bottom tab bar, like a real app */}
      <div className="cf-mobile-flex" style={{ position: "fixed", left: 0, right: 0, bottom: 0, zIndex: 30, background: CARD, borderTop: `1px solid ${BORDER}`, padding: "6px 6px calc(6px + env(safe-area-inset-bottom))", justifyContent: "space-around", alignItems: "center" }}>
        {[NAV[0], NAV[1]].map(n => (
          <button key={n.key} onClick={() => go(n.key)} style={{ flex: 1, background: "none", border: "none", color: tab === n.key ? ACCENT : MUTED, fontFamily: "inherit", cursor: "pointer", padding: "6px 0", fontSize: 11, fontWeight: 700 }}>
            <div style={{ fontSize: 20 }}>{n.icon}</div>{n.label}
          </button>
        ))}
        <button onClick={() => { setNewOpen(true); setMenuOpen(false); }} aria-label="Create new" style={{ width: 58, height: 58, borderRadius: "50%", background: ACCENT, color: "#000", border: `4px solid ${BG}`, fontSize: 30, fontWeight: 700, lineHeight: 1, cursor: "pointer", marginTop: -26, boxShadow: "0 8px 20px rgba(245,166,35,0.35)" }}>+</button>
        {[NAV[2], NAV[3]].map(n => (
          <button key={n.key} onClick={() => go(n.key)} style={{ flex: 1, background: "none", border: "none", color: tab === n.key ? ACCENT : MUTED, fontFamily: "inherit", cursor: "pointer", padding: "6px 0", fontSize: 11, fontWeight: 700 }}>
            <div style={{ fontSize: 20 }}>{n.icon}</div>{n.label}
          </button>
        ))}
      </div>
    </div>
  );
}
