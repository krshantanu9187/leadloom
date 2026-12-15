import { useRef, useState } from 'react'
import { useUI, copyText } from '../ui'
import { motion } from 'framer-motion'
import { Mail, Phone, ChevronLeft, ChevronRight, RotateCcw, FileText, ChartBar, Plus, Trash2, Send, Building2, Check } from 'lucide-react'
import { useStore, money, today, fmtDate } from '../store'
import { STAGES, isoLocal } from '../data'
import { Paper, PageTitle, Avatar, Modal, Field, inputCls } from '../components/ui'

export function InboxPage() {
  const { inbox, readMail, replyMail } = useStore()
  const { toast } = useUI()
  const [sel, setSel] = useState(inbox[0]?.id)
  const [reply, setReply] = useState('')
  const detail = useRef(null)
  const m = inbox.find((x) => x.id === sel)
  const pick = (id) => {
    setSel(id); readMail(id); setReply('')
    setTimeout(() => { if (window.innerWidth < 1024) detail.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }) }, 50)
  }
  const send = (e) => { e.preventDefault(); if (!reply.trim()) return; replyMail(m.id, reply.trim()); setReply(''); toast('Reply sent') }
  return (
    <div>
      <PageTitle title="Inbox" sub={`${inbox.filter((x) => x.unread).length} unread · tap a message to read and reply`} />
      <div className="grid gap-4 lg:grid-cols-[340px_1fr]">
        <Paper hover={false} className="overflow-hidden">
          {inbox.map((x) => (
            <button key={x.id} onClick={() => pick(x.id)}
              className={`flex w-full gap-3 border-b border-dashed border-[#E3D7C4] p-4 text-left last:border-0 ${sel === x.id ? 'bg-gold-300/20' : 'hover:bg-gold-300/10'}`}>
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
                <button onClick={() => { readMail(m.id, true); toast('Marked unread') }} className="cream-btn rounded-lg px-3 py-1.5 text-xs">Mark unread</button>
              </div>
              <p className="mt-5 font-hand text-[22px] leading-8 text-ink/85">Hi Shaan,<br /><br />{m.preview} Let me know what works for you.<br /><br />Best,<br />{m.from.split(' ')[0]}</p>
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
    </div>
  )
}

export function ContactsPage() {
  const { contacts, companies, company, addContact, removeContact } = useStore()
  const { toast, openCompany } = useUI()
  const [q, setQ] = useState('')
  const [open, setOpen] = useState(false)
  const [del, setDel] = useState(null)
  const [f, setF] = useState({ name: '', role: '', companyId: companies[0]?.id || '', email: '', phone: '' })
  const list = contacts.filter((c) => (c.name + c.role + (company(c.companyId)?.name || '')).toLowerCase().includes(q.toLowerCase()))
  const save = (e) => {
    e.preventDefault(); if (!f.name.trim()) return
    addContact({ ...f, name: f.name.trim() }); setOpen(false); setF({ name: '', role: '', companyId: companies[0]?.id || '', email: '', phone: '' }); toast('Contact added')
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
            <Field label="Company"><select className={inputCls} value={f.companyId} onChange={(e) => setF({ ...f, companyId: e.target.value })}>{companies.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select></Field>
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
  const { tasks, deals, addTask, toggleTask } = useStore()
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
              ...deals.filter((x) => x.close === k).map((x) => ({ t: x.title, c: STAGES.find((s) => s.id === x.stage).color + '55' }))]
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
            <span className="h-3 w-3 rounded-full" style={{ background: STAGES.find((s) => s.id === x.stage).color }} />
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

export function SettingsPage() {
  const { reset } = useStore()
  const [ok, setOk] = useState(false)
  return (
    <div>
      <PageTitle title="Settings" sub="Your data is saved in this browser (localStorage)" />
      <Paper hover={false} className="max-w-lg p-6">
        <div className="font-serif text-lg">Reset demo data</div>
        <p className="mt-1 text-sm text-muted">Restores the original deals, tasks and companies.</p>
        <button onClick={() => { reset(); setOk(true) }} className="cream-btn mt-4 flex items-center gap-2 rounded-xl px-4 py-2 text-sm"><RotateCcw size={14} /> Reset data</button>
        {ok && <p className="mt-3 font-hand text-xl text-forest-700">Done, fresh start!</p>}
      </Paper>
    </div>
  )
}
