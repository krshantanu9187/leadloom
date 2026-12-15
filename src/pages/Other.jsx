import { useRef, useState } from 'react'
import { useUI, copyText, saveFile } from '../ui'
import { motion, Reorder, useDragControls } from 'framer-motion'
import { Mail, Phone, ChevronLeft, ChevronRight, RotateCcw, FileText, ChartBar, Plus, Trash2, Send, Building2, Check, Download, Upload, GripVertical } from 'lucide-react'
import { useStore, money, today, fmtDate } from '../store'
import { isoLocal } from '../data'
import { Paper, PageTitle, Avatar, Modal, Field, inputCls } from '../components/ui'

export function InboxPage() {
  const { inbox, readMail, replyMail, logMail, removeMail, me } = useStore()
  const { toast } = useUI()
  const [sel, setSel] = useState(inbox[0]?.id)
  const [reply, setReply] = useState('')
  const detail = useRef(null)
  const m = inbox.find((x) => x.id === sel) || inbox[0]
  const pick = (id) => {
    setSel(id); readMail(id); setReply('')
    setTimeout(() => { if (window.innerWidth < 1024) detail.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }) }, 50)
  }
  const send = (e) => { e.preventDefault(); if (!reply.trim()) return; replyMail(m.id, reply.trim()); setReply(''); toast('Reply sent') }
  const [logOpen, setLogOpen] = useState(false)
  const [lf, setLf] = useState({ from: '', subject: '', preview: '' })
  const saveLog = (e) => {
    e.preventDefault(); if (!lf.from.trim() || !lf.preview.trim()) return
    logMail({ from: lf.from.trim(), subject: lf.subject.trim() || '(no subject)', preview: lf.preview.trim(), body: true })
    setLf({ from: '', subject: '', preview: '' }); setLogOpen(false); setSel(null); toast('Message logged')
  }
  return (
    <div>
      <PageTitle title="Inbox" sub={`${inbox.filter((x) => x.unread).length} unread · tap a message to read and reply`}
        right={<button onClick={() => setLogOpen(true)} className="forest-btn flex items-center gap-1.5 rounded-xl px-4 py-2 text-sm font-medium text-white"><Plus size={15} /> Log message</button>} />
      {inbox.length === 0 && <p className="mt-10 text-center font-hand text-2xl text-muted">No messages yet. Log one from a client to keep track.</p>}
      <div className="grid gap-4 lg:grid-cols-[340px_1fr]">
        <Paper hover={false} className="overflow-hidden">
          {inbox.map((x) => (
            <button key={x.id} onClick={() => pick(x.id)}
              className={`flex w-full gap-3 border-b border-dashed border-[#E3D7C4] p-4 text-left last:border-0 ${m?.id === x.id ? 'bg-gold-300/20' : 'hover:bg-gold-300/10'}`}>
              <Avatar name={x.from} size={32} />
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2"><span className={`truncate text-sm ${x.unread ? 'font-bold' : ''}`}>{x.from}</span><span className="shrink-0 text-[10px] text-muted">{x.time}</span></div>
                <div className="truncate text-[13px]">{x.subject}</div>
                <div className="truncate text-xs text-muted">{x.preview}</div>
              </div>
              {x.unread && <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-brick" />}
            </button>
          ))}
        </Paper>
        {m && (
          <div ref={detail} className="scroll-mt-24">
            <Paper hover={false} className="p-5 sm:p-6">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div className="min-w-0"><div className="font-serif text-2xl">{m.subject}</div><div className="mt-1 text-xs text-muted">From {m.from} · {m.time}</div></div>
                <div className="flex gap-2">
                  <button onClick={() => { readMail(m.id, true); toast('Marked unread') }} className="cream-btn rounded-lg px-3 py-1.5 text-xs">Mark unread</button>
                  <button onClick={() => { removeMail(m.id); setSel(null); toast('Message deleted') }} aria-label="Delete message" className="cream-btn grid h-8 w-8 place-items-center rounded-lg text-brick"><Trash2 size={13} /></button>
                </div>
              </div>
              {m.body
                ? <p className="mt-5 whitespace-pre-wrap font-hand text-[22px] leading-8 text-ink/85">{m.preview}</p>
                : <p className="mt-5 font-hand text-[22px] leading-8 text-ink/85">Hi {me.name},<br /><br />{m.preview} Let me know what works for you.<br /><br />Best,<br />{m.from.split(' ')[0]}</p>}
              {(m.replies || []).map((r, i) => (
                <div key={i} className="ml-auto mt-4 max-w-[85%] rounded-2xl rounded-br-sm bg-forest-500/15 px-4 py-2.5">
                  <div className="whitespace-pre-wrap text-sm">{r.text}</div>
                  <div className="mt-1 text-right text-[10px] text-muted">You · {r.time} <Check size={10} className="inline" /></div>
                </div>
              ))}
              <form onSubmit={send} className="mt-5 flex items-end gap-2 border-t border-dashed border-[#E3D7C4] pt-4">
                <textarea value={reply} onChange={(e) => setReply(e.target.value)} rows={2} placeholder={`Reply to ${m.from.split(' ')[0]}…`}
                  onKeyDown={(e) => { if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) send(e) }}
                  className={inputCls + ' min-h-[44px] resize-none text-base'} />
                <button disabled={!reply.trim()} className="forest-btn grid h-11 w-11 shrink-0 place-items-center rounded-xl text-white disabled:opacity-50" aria-label="Send reply"><Send size={16} /></button>
              </form>
            </Paper>
          </div>
        )}
      </div>
      <Modal open={logOpen} onClose={() => setLogOpen(false)} title="Log a message">
        <form onSubmit={saveLog}>
          <Field label="From"><input required className={inputCls} value={lf.from} onChange={(e) => setLf({ ...lf, from: e.target.value })} placeholder="Client name" /></Field>
          <Field label="Subject"><input className={inputCls} value={lf.subject} onChange={(e) => setLf({ ...lf, subject: e.target.value })} placeholder="Pricing question" /></Field>
          <Field label="Message"><textarea required rows={4} className={inputCls + ' resize-none'} value={lf.preview} onChange={(e) => setLf({ ...lf, preview: e.target.value })} placeholder="Paste or type what they said…" /></Field>
          <button className="forest-btn mt-1 w-full rounded-xl py-3 text-sm font-semibold text-white">Save to inbox</button>
        </form>
      </Modal>
    </div>
  )
}

export function ContactsPage() {
  const { contacts, companies, company, addContact, removeContact } = useStore()
  const { toast, openCompany } = useUI()
  const [q, setQ] = useState('')
  const [open, setOpen] = useState(false)
  const [del, setDel] = useState(null)
  const [f, setF] = useState({ name: '', role: '', companyId: '', email: '', phone: '' })
  const list = contacts.filter((c) => (c.name + c.role + (company(c.companyId)?.name || '')).toLowerCase().includes(q.toLowerCase()))
  const save = (e) => {
    e.preventDefault(); if (!f.name.trim()) return
    addContact({ ...f, name: f.name.trim() }); setOpen(false); setF({ name: '', role: '', companyId: '', email: '', phone: '' }); toast('Contact added')
  }
  const copy = async (v, what) => toast((await copyText(v)) ? `${what} copied` : v)
  return (
    <div>
      <PageTitle title="Contacts" sub={`${contacts.length} people across your accounts`}
        right={<button onClick={() => setOpen(true)} className="forest-btn flex items-center gap-1.5 rounded-xl px-4 py-2 text-sm font-medium text-white"><Plus size={15} /> New contact</button>} />
      <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search people…" className={inputCls + ' mb-4 max-w-md text-base'} />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {list.map((c, i) => (
          <Paper key={c.id} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * .03 }} className="p-5">
            <div className="flex items-center gap-3">
              <Avatar name={c.name} size={42} />
              <div className="min-w-0 flex-1"><div className="truncate font-serif text-lg leading-tight">{c.name}</div><div className="truncate text-xs text-muted">{c.role || 'No role added'}</div></div>
              {del === c.id
                ? <button onClick={() => { removeContact(c.id); setDel(null); toast('Contact deleted') }} className="rounded-lg bg-brick px-2.5 py-1.5 text-xs font-semibold text-white">Delete?</button>
                : <button onClick={() => setDel(c.id)} aria-label="Delete contact" className="grid h-9 w-9 place-items-center rounded-full text-muted hover:text-brick"><Trash2 size={15} /></button>}
            </div>
            <div className="mt-4 space-y-1">
              {c.email && <button onClick={() => copy(c.email, 'Email')} className="flex w-full items-center gap-2 rounded-lg py-1.5 text-left text-[13px] hover:text-forest-700"><Mail size={13} className="text-muted" /><span className="truncate">{c.email}</span></button>}
              {c.phone && <button onClick={() => copy(c.phone, 'Phone')} className="flex w-full items-center gap-2 rounded-lg py-1.5 text-left text-[13px] hover:text-forest-700"><Phone size={13} className="text-muted" />{c.phone}</button>}
              {c.companyId && company(c.companyId) && <button onClick={() => openCompany(c.companyId)} className="flex w-full items-center gap-2 rounded-lg py-1.5 text-left text-[13px] hover:text-forest-700"><Building2 size={13} className="text-muted" />{company(c.companyId).name}</button>}
            </div>
            <div className="mt-3 border-t border-dashed border-[#E3D7C4] pt-3 font-hand text-lg text-muted">Last touch: {c.last}</div>
          </Paper>
        ))}
      </div>
      {list.length === 0 && <p className="mt-10 text-center font-hand text-2xl text-muted">No one by that name.</p>}
      <Modal open={open} onClose={() => setOpen(false)} title="New contact">
        <form onSubmit={save}>
          <Field label="Name"><input autoFocus required className={inputCls} value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} placeholder="Neha Verma" /></Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Role"><input className={inputCls} value={f.role} onChange={(e) => setF({ ...f, role: e.target.value })} placeholder="Head of Ops" /></Field>
            <Field label="Company"><select className={inputCls} value={f.companyId} onChange={(e) => setF({ ...f, companyId: e.target.value })}><option value="">No company</option>{companies.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select></Field>
          </div>
          <Field label="Email"><input type="email" className={inputCls} value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} placeholder="neha@company.com" /></Field>
          <Field label="Phone"><input type="tel" className={inputCls} value={f.phone} onChange={(e) => setF({ ...f, phone: e.target.value })} placeholder="+91 98xxx xxxxx" /></Field>
          <button className="forest-btn mt-1 w-full rounded-xl py-3 text-sm font-semibold text-white">Add contact</button>
        </form>
      </Modal>
    </div>
  )
}

export function CalendarPage() {
  const { tasks, deals, addTask, toggleTask, stage } = useStore()
  const { openDeal, toast } = useUI()
  const [off, setOff] = useState(0)
  const [day, setDay] = useState(null)
  const [txt, setTxt] = useState('')
  const base = new Date(); base.setDate(1); base.setMonth(base.getMonth() + off)
  const y = base.getFullYear(), mo = base.getMonth()
  const first = new Date(y, mo, 1).getDay(), days = new Date(y, mo + 1, 0).getDate()
  const iso = (d) => isoLocal(new Date(y, mo, d))
  const cells = [...Array(first).fill(null), ...Array.from({ length: days }, (_, i) => i + 1)]
  const dayTasks = day ? tasks.filter((t) => t.due === day) : []
  const dayDeals = day ? deals.filter((x) => x.close === day) : []
  const add = (e) => { e.preventDefault(); if (!txt.trim()) return; addTask({ text: txt.trim(), due: day }); setTxt(''); toast('Task added') }
  return (
    <div>
      <PageTitle title={base.toLocaleDateString('en-US', { month: 'long' })} accent={String(y)} sub="Tap a day to see or add tasks"
        right={<>
          <button onClick={() => setOff(off - 1)} aria-label="Previous month" className="cream-btn grid h-10 w-10 place-items-center rounded-xl"><ChevronLeft size={16} /></button>
          <button onClick={() => setOff(0)} className="cream-btn h-10 rounded-xl px-3 text-xs">Today</button>
          <button onClick={() => setOff(off + 1)} aria-label="Next month" className="cream-btn grid h-10 w-10 place-items-center rounded-xl"><ChevronRight size={16} /></button>
        </>} />
      <Paper hover={false} className="p-2 sm:p-4">
        <div className="grid grid-cols-7 gap-1 sm:gap-2">
          {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d) => <div key={d} className="eyebrow pb-1 text-center text-[9px] sm:text-[10px]">{d}</div>)}
          {cells.map((d, i) => {
            if (!d) return <div key={i} />
            const k = iso(d), isToday = k === today()
            const ev = [...tasks.filter((t) => t.due === k && !t.done).map((t) => ({ t: t.text, c: '#FBE58C' })),
              ...deals.filter((x) => x.close === k).map((x) => ({ t: x.title, c: stage(x.stage).color + '55' }))]
            return (
              <button key={i} onClick={() => setDay(k)} className={`inset-field min-h-[64px] rounded-lg p-1 text-left sm:min-h-[92px] sm:p-1.5 ${isToday ? 'ring-2 ring-gold-500' : ''}`}>
                <div className={`text-xs ${isToday ? 'font-bold text-forest-700' : 'text-muted'}`}>{d}</div>
                <div className="hidden sm:block">
                  {ev.slice(0, 3).map((e, j) => <div key={j} style={{ background: e.c }} className="mt-1 truncate rounded px-1 text-[10px]">{e.t}</div>)}
                  {ev.length > 3 && <div className="mt-0.5 text-[10px] text-muted">+{ev.length - 3} more</div>}
                </div>
                <div className="mt-1 flex flex-wrap gap-0.5 sm:hidden">{ev.slice(0, 4).map((e, j) => <i key={j} style={{ background: e.c }} className="h-1.5 w-1.5 rounded-full ring-1 ring-black/10" />)}</div>
              </button>
            )
          })}
        </div>
      </Paper>
      <Modal open={!!day} onClose={() => setDay(null)} title={day ? fmtDate(day, { weekday: 'long', month: 'short', day: 'numeric' }) : ''}>
        <form onSubmit={add} className="mb-4 flex gap-2">
          <input value={txt} onChange={(e) => setTxt(e.target.value)} placeholder="Add a task for this day…" className={inputCls + ' text-base'} />
          <button disabled={!txt.trim()} className="forest-btn shrink-0 rounded-xl px-4 text-sm font-semibold text-white disabled:opacity-50">Add</button>
        </form>
        {dayTasks.length + dayDeals.length === 0 && <p className="font-hand text-xl text-muted">Nothing on this day yet.</p>}
        {dayTasks.map((t) => (
          <button key={t.id} onClick={() => toggleTask(t.id)} className="flex w-full items-center gap-3 border-b border-dashed border-[#E3D7C4] py-2.5 text-left">
            <span className={`grid h-5 w-5 place-items-center rounded border-2 ${t.done ? 'border-forest-500 bg-forest-500 text-white' : 'border-muted'}`}>{t.done && <Check size={12} />}</span>
            <span className={`flex-1 font-hand text-xl ${t.done ? 'text-muted line-through' : ''}`}>{t.text}</span>
            <span className="text-[10px] font-semibold uppercase text-muted">{t.priority === 'med' ? 'Medium' : t.priority}</span>
          </button>
        ))}
        {dayDeals.map((x) => (
          <button key={x.id} onClick={() => { setDay(null); openDeal(x.id) }} className="flex w-full items-center gap-3 border-b border-dashed border-[#E3D7C4] py-2.5 text-left">
            <span className="h-3 w-3 rounded-full" style={{ background: stage(x.stage).color }} />
            <span className="flex-1 text-sm">Deal closes: <b>{x.title}</b></span><span className="font-serif">{money(x.value)}</span>
          </button>
        ))}
      </Modal>
    </div>
  )
}

export function QuotesPage() {
  const { deals, company, updateDeal } = useStore()
  const { openDeal, toast } = useUI()
  const q = deals.filter((d) => ['proposal', 'negotiation'].includes(d.stage))
  return (
    <div>
      <PageTitle title="Quotes" sub={`${q.length} quotes out · ${money(q.reduce((a, d) => a + d.value, 0))}`} />
      {q.length === 0 && <p className="mt-10 text-center font-hand text-2xl text-muted">No open quotes. Move a deal to Proposal to send one.</p>}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {q.map((d) => (
          <Paper key={d.id} className="p-5">
            <button onClick={() => openDeal(d.id)} className="block w-full text-left">
              <div className="flex items-center justify-between"><FileText size={18} className="text-muted" /><span className="eyebrow">Q-{2040 + Number(d.id.replace(/\D/g, '').slice(0, 3) || 0)}</span></div>
              <div className="mt-3 font-serif text-lg">{d.title}</div>
              <div className="text-xs text-muted">{company(d.companyId)?.name}</div>
              <div className="mt-4 flex items-end justify-between border-t border-dashed border-[#E3D7C4] pt-3">
                <span className="font-serif text-2xl">{money(d.value, false)}</span>
                <span className="rounded-full bg-gold-500/20 px-2 py-0.5 text-[10px] font-semibold uppercase text-gold-700">{d.stage}</span>
              </div>
            </button>
            <div className="mt-4 grid grid-cols-2 gap-2">
              <button onClick={() => { updateDeal(d.id, { stage: 'won' }); toast('Quote accepted, deal won') }} className="forest-btn rounded-xl py-2.5 text-sm font-semibold text-white">Accepted</button>
              <button onClick={() => { updateDeal(d.id, { stage: 'qualified' }); toast('Quote declined, back to Qualified') }} className="cream-btn rounded-xl py-2.5 text-sm">Declined</button>
            </div>
          </Paper>
        ))}
      </div>
    </div>
  )
}

export function ReportsPage() {
  const { deals, companies } = useStore()
  const byInd = Object.entries(companies.reduce((a, c) => ({ ...a, [c.industry]: (a[c.industry] || 0) + c.revenue }), {})).sort((a, b) => b[1] - a[1])
  const max = byInd[0]?.[1] || 1
  return (
    <div>
      <PageTitle title="Reports" sub="Revenue by industry" />
      <Paper hover={false} className="p-6">
        <div className="mb-4 flex items-center gap-2 font-serif text-lg"><ChartBar size={18} /> Annual revenue by industry</div>
        {byInd.map(([k, v]) => (
          <div key={k} className="mb-3 grid grid-cols-[120px_1fr_70px] items-center gap-3 text-sm">
            <span>{k}</span>
            <div className="inset-field h-3 overflow-hidden rounded-full"><motion.div className="h-full rounded-full bg-gradient-to-r from-gold-300 to-gold-700" initial={{ width: 0 }} animate={{ width: (v / max) * 100 + '%' }} transition={{ duration: .8 }} /></div>
            <span className="text-right font-serif">{money(v)}</span>
          </div>
        ))}
        <div className="mt-6 text-xs text-muted">{deals.length} deals tracked</div>
      </Paper>
    </div>
  )
}

function Confirm({ label, confirmLabel, onConfirm, danger, icon: Icon }) {
  const [armed, setArmed] = useState(false)
  if (armed) return (
    <div className="flex flex-wrap items-center gap-2">
      <button onClick={() => { onConfirm(); setArmed(false) }} className={`rounded-xl px-4 py-2.5 text-sm font-semibold text-white ${danger ? 'bg-brick' : 'forest-btn'}`}>{confirmLabel}</button>
      <button onClick={() => setArmed(false)} className="cream-btn rounded-xl px-4 py-2.5 text-sm">Cancel</button>
    </div>
  )
  return <button onClick={() => setArmed(true)} className={`cream-btn flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm ${danger ? 'text-brick' : ''}`}>{Icon && <Icon size={14} />}{label}</button>
}

function TeamRow({ m, deals, updateMember, draggable, armed, onArm, onRemove }) {
  const controls = useDragControls()
  const body = (
    <div data-member={m.id} className="inset-field flex items-center gap-2 rounded-xl p-2">
      {draggable
        ? <button type="button" data-grip={m.id} aria-label={`Drag to reorder ${m.name}`} onPointerDown={(e) => { e.preventDefault(); controls.start(e) }}
            style={{ touchAction: 'none' }} className="grid h-10 w-6 shrink-0 cursor-grab place-items-center rounded text-muted hover:text-ink active:cursor-grabbing"><GripVertical size={16} /></button>
        : <span className="grid h-10 w-6 shrink-0 place-items-center text-[9px] font-bold text-forest-700" title="You always stay on top">1</span>}
      <Avatar name={m.name || '?'} size={34} />
      <div className="flex min-w-0 flex-1 flex-col gap-1 sm:flex-row">
        <input value={m.name} onChange={(e) => updateMember(m.id, { name: e.target.value })} aria-label="Name" placeholder="Name"
          className="min-w-0 flex-1 rounded-lg bg-white/50 px-2 py-1.5 text-base outline-none focus:bg-white" />
        <input value={m.role} onChange={(e) => updateMember(m.id, { role: e.target.value })} aria-label="Role" placeholder="Role"
          className="min-w-0 rounded-lg bg-white/50 px-2 py-1 text-sm outline-none focus:bg-white sm:w-36 sm:py-1.5" />
      </div>
      <span className="w-12 shrink-0 text-center text-[10px] text-muted">{deals.filter((d) => d.owner === m.id).length} deals</span>
      {m.you
        ? <span className="w-14 shrink-0 text-center text-[10px] font-semibold uppercase text-forest-700">You</span>
        : armed
          ? <button onClick={onRemove} className="w-14 shrink-0 rounded-lg bg-brick py-1.5 text-xs font-semibold text-white">Remove</button>
          : <button onClick={onArm} aria-label={`Remove ${m.name}`} className="grid w-14 shrink-0 place-items-center py-1.5 text-muted hover:text-brick"><Trash2 size={15} /></button>}
    </div>
  )
  if (!draggable) return body
  return (
    <Reorder.Item as="div" value={m.id} dragListener={false} dragControls={controls}
      whileDrag={{ scale: 1.02, boxShadow: '0 14px 28px -12px rgba(60,40,20,.45)' }} className="relative rounded-xl">
      {body}
    </Reorder.Item>
  )
}

const Section = ({ title, sub, children }) => (
  <Paper hover={false} className="min-w-0 p-5 sm:p-6">
    <div className="font-serif text-xl">{title}</div>
    {sub && <p className="mt-0.5 text-sm text-muted">{sub}</p>}
    <div className="mt-4">{children}</div>
  </Paper>
)

export function SettingsPage() {
  const { me, team, member, deals, updateMember, addMember, removeMember, setTeamOrder, stages, setStageLabel, resetStageLabels,
    settings, setQuota, startFresh, loadDemo, importData, ...all } = useStore()
  const { toast } = useUI()
  const [nm, setNm] = useState({ name: '', role: '' })
  const [del, setDel] = useState(null)
  const fileRef = useRef(null)
  const add = (e) => {
    e.preventDefault(); if (!nm.name.trim()) return
    addMember({ name: nm.name.trim(), role: nm.role.trim() }); setNm({ name: '', role: '' }); toast('Team member added')
  }
  const backup = () => {
    const data = { app: 'leadloom', version: 1, savedAt: new Date().toISOString(), deals, team, settings,
      tasks: all.tasks, companies: all.companies, contacts: all.contacts, inbox: all.inbox, history: all.history }
    saveFile(`leadloom-backup-${today()}.json`, JSON.stringify(data, null, 2), 'application/json')
    toast('Backup downloaded')
  }
  const restore = async (e) => {
    const f = e.target.files?.[0]; e.target.value = ''
    if (!f) return
    try { toast(importData(JSON.parse(await f.text())) ? 'Backup restored' : 'That file is not a Leadloom backup') }
    catch { toast('Could not read that file') }
  }
  return (
    <div>
      <PageTitle title="Settings" sub="Your profile, team and data. Everything saves in this browser." />
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
        <Section title="Your profile" sub="Shown in the top bar and on the dashboard greeting.">
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Your name"><input data-profile-name className={inputCls + ' text-base'} value={me.name} onChange={(e) => updateMember(me.id, { name: e.target.value })} placeholder="Your name" /></Field>
            <Field label="Role"><input className={inputCls + ' text-base'} value={me.role} onChange={(e) => updateMember(me.id, { role: e.target.value })} placeholder="Sales Director" /></Field>
          </div>
        </Section>

        <Section title="Team" sub="People you can assign deals to. Removing someone moves their deals to you.">
          <div className="space-y-2">
            <TeamRow m={me} deals={deals} updateMember={updateMember} />
            <Reorder.Group axis="y" values={team.filter((m) => !m.you).map((m) => m.id)} onReorder={setTeamOrder} className="space-y-2">
              {team.filter((m) => !m.you).map((m) => (
                <TeamRow key={m.id} m={m} deals={deals} updateMember={updateMember} draggable
                  armed={del === m.id} onArm={() => setDel(m.id)}
                  onRemove={() => { removeMember(m.id); setDel(null); toast(`${m.name || 'Member'} removed`) }} />
              ))}
            </Reorder.Group>
            {team.length > 2 && <p className="px-1 text-[11px] text-muted">Drag ⋮⋮ to change the order. It is used in the pipeline filter and deal form.</p>}
          </div>
          <form onSubmit={add} className="mt-3 flex flex-wrap gap-2">
            <input data-new-member value={nm.name} onChange={(e) => setNm({ ...nm, name: e.target.value })} placeholder="New member name" className={inputCls + ' min-w-[140px] flex-1 text-base'} />
            <input value={nm.role} onChange={(e) => setNm({ ...nm, role: e.target.value })} placeholder="Role (optional)" className={inputCls + ' min-w-[140px] flex-1 text-base'} />
            <button disabled={!nm.name.trim()} className="forest-btn flex items-center gap-1.5 rounded-xl px-4 py-2 text-sm font-semibold text-white disabled:opacity-50"><Plus size={15} /> Add</button>
          </form>
        </Section>

        <Section title="Pipeline stages" sub="Rename the five stages to match how you sell.">
          <div className="space-y-2">
            {stages.map((st) => (
              <div key={st.id} className="flex items-center gap-3">
                <i className="h-3 w-3 shrink-0 rounded-full" style={{ background: st.color }} />
                <input data-stage-label={st.id} value={settings.stageLabels[st.id] ?? st.label} onChange={(e) => setStageLabel(st.id, e.target.value)}
                  className={inputCls + ' text-base'} placeholder={st.label} />
              </div>
            ))}
          </div>
          <button onClick={() => { resetStageLabels(); toast('Stage names restored') }} className="cream-btn mt-3 flex items-center gap-2 rounded-xl px-3 py-2 text-xs"><RotateCcw size={13} /> Default names</button>
        </Section>

        <Section title="Targets" sub="Used by the quota gauge, the sidebar and the monthly target line.">
          <Field label="Quarterly quota (₹)">
            <input data-quota type="number" inputMode="numeric" min="0" className={inputCls + ' text-base'} value={settings.quota} onChange={(e) => setQuota(e.target.value)} />
          </Field>
          <p className="text-xs text-muted">Monthly target = {money(Math.round(settings.quota / 3), false)}</p>
        </Section>

        <Section title="Your data" sub="Start clean for real use, or bring the sample data back to explore.">
          <div className="space-y-4">
            <div>
              <div className="text-sm font-semibold">Start fresh</div>
              <p className="mb-2 text-xs text-muted">Deletes every deal, task, company, contact and message. Your profile, team and settings stay.</p>
              <Confirm label="Start fresh (empty CRM)" confirmLabel="Yes, delete everything" danger icon={Trash2}
                onConfirm={() => { startFresh(); toast('Everything cleared, fresh start!') }} />
            </div>
            <div>
              <div className="text-sm font-semibold">Load demo data</div>
              <p className="mb-2 text-xs text-muted">Replaces your data with the sample deals, tasks and companies.</p>
              <Confirm label="Load demo data" confirmLabel="Yes, load demo data" icon={RotateCcw}
                onConfirm={() => { loadDemo(); toast('Demo data loaded') }} />
            </div>
            <div>
              <div className="text-sm font-semibold">Backup</div>
              <p className="mb-2 text-xs text-muted">Browser data can be wiped when you clear your history. Keep a backup file.</p>
              <div className="flex flex-wrap gap-2">
                <button onClick={backup} className="cream-btn flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm"><Download size={14} /> Download backup</button>
                <button onClick={() => fileRef.current?.click()} className="cream-btn flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm"><Upload size={14} /> Restore backup</button>
                <input ref={fileRef} type="file" accept="application/json,.json" onChange={restore} className="hidden" data-restore />
              </div>
            </div>
          </div>
        </Section>
      </div>
    </div>
  )
}
