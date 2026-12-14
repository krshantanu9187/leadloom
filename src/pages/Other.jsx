import { useState } from 'react'
import { motion } from 'framer-motion'
import { Mail, Phone, ChevronLeft, ChevronRight, RotateCcw, FileText, ChartBar } from 'lucide-react'
import { useStore, money, today } from '../store'
import { STAGES, isoLocal } from '../data'
import { Paper, PageTitle, Avatar } from '../components/ui'

export function InboxPage() {
  const { inbox, readMail } = useStore()
  const [sel, setSel] = useState(inbox[0]?.id)
  const m = inbox.find((x) => x.id === sel)
  return (
    <div>
      <PageTitle title="Inbox" sub={`${inbox.filter((x) => x.unread).length} unread`} />
      <div className="grid gap-4 lg:grid-cols-[340px_1fr]">
        <Paper hover={false} className="overflow-hidden">
          {inbox.map((x) => (
            <button key={x.id} onClick={() => { setSel(x.id); readMail(x.id) }}
              className={`flex w-full gap-3 border-b border-dashed border-[#E3D7C4] p-4 text-left last:border-0 ${sel === x.id ? 'bg-gold-300/20' : 'hover:bg-gold-300/10'}`}>
              <Avatar name={x.from} size={32} />
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between"><span className={`text-sm ${x.unread ? 'font-bold' : ''}`}>{x.from}</span><span className="text-[10px] text-muted">{x.time}</span></div>
                <div className="truncate text-[13px]">{x.subject}</div>
                <div className="truncate text-xs text-muted">{x.preview}</div>
              </div>
              {x.unread && <span className="mt-1 h-2 w-2 rounded-full bg-brick" />}
            </button>
          ))}
        </Paper>
        {m && (
          <Paper hover={false} className="p-6">
            <div className="font-serif text-2xl">{m.subject}</div>
            <div className="mt-1 text-xs text-muted">From {m.from} · {m.time}</div>
            <p className="mt-6 font-hand text-[22px] leading-8 text-ink/85">Hi Mr Bobo,<br /><br />{m.preview} Let me know what works for you.<br /><br />Best,<br />{m.from.split(' ')[0]}</p>
          </Paper>
        )}
      </div>
    </div>
  )
}

export function ContactsPage() {
  const { contacts, company } = useStore()
  return (
    <div>
      <PageTitle title="Contacts" sub={`${contacts.length} people across your accounts`} />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {contacts.map((c, i) => (
          <Paper key={c.id} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * .04 }} className="p-5">
            <div className="flex items-center gap-3">
              <Avatar name={c.name} size={42} />
              <div><div className="font-serif text-lg leading-tight">{c.name}</div><div className="text-xs text-muted">{c.role} · {company(c.companyId)?.name}</div></div>
            </div>
            <div className="mt-4 space-y-1.5 text-[13px]">
              <a href={`mailto:${c.email}`} className="flex items-center gap-2 hover:text-forest-700"><Mail size={13} className="text-muted" />{c.email}</a>
              <a href={`tel:${c.phone}`} className="flex items-center gap-2 hover:text-forest-700"><Phone size={13} className="text-muted" />{c.phone}</a>
            </div>
            <div className="mt-4 border-t border-dashed border-[#E3D7C4] pt-3 font-hand text-lg text-muted">Last touch: {c.last}</div>
          </Paper>
        ))}
      </div>
    </div>
  )
}

export function CalendarPage() {
  const { tasks, deals } = useStore()
  const [off, setOff] = useState(0)
  const base = new Date(); base.setDate(1); base.setMonth(base.getMonth() + off)
  const y = base.getFullYear(), mo = base.getMonth()
  const first = new Date(y, mo, 1).getDay(), days = new Date(y, mo + 1, 0).getDate()
  const iso = (d) => isoLocal(new Date(y, mo, d))
  const cells = [...Array(first).fill(null), ...Array.from({ length: days }, (_, i) => i + 1)]
  return (
    <div>
      <PageTitle title={base.toLocaleDateString('en-US', { month: 'long' })} accent={String(y)} sub="Task due dates and deal close dates"
        right={<>
          <button onClick={() => setOff(off - 1)} className="cream-btn grid h-9 w-9 place-items-center rounded-xl"><ChevronLeft size={15} /></button>
          <button onClick={() => setOff(0)} className="cream-btn rounded-xl px-3 py-2 text-xs">Today</button>
          <button onClick={() => setOff(off + 1)} className="cream-btn grid h-9 w-9 place-items-center rounded-xl"><ChevronRight size={15} /></button>
        </>} />
      <Paper hover={false} className="p-4">
        <div className="grid grid-cols-7 gap-2">
          {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d) => <div key={d} className="eyebrow pb-1 text-center">{d}</div>)}
          {cells.map((d, i) => {
            if (!d) return <div key={i} />
            const k = iso(d), isToday = k === today()
            const ev = [...tasks.filter((t) => t.due === k && !t.done).map((t) => ({ t: t.text, c: '#FBE58C' })),
              ...deals.filter((x) => x.close === k).map((x) => ({ t: x.title, c: STAGES.find((s) => s.id === x.stage).color + '55' }))]
            return (
              <div key={i} className={`inset-field min-h-[92px] rounded-lg p-1.5 ${isToday ? 'ring-2 ring-gold-500' : ''}`}>
                <div className={`text-xs ${isToday ? 'font-bold text-forest-700' : 'text-muted'}`}>{d}</div>
                {ev.slice(0, 3).map((e, j) => <div key={j} style={{ background: e.c }} className="mt-1 truncate rounded px-1 text-[10px]">{e.t}</div>)}
                {ev.length > 3 && <div className="mt-0.5 text-[10px] text-muted">+{ev.length - 3} more</div>}
              </div>
            )
          })}
        </div>
      </Paper>
    </div>
  )
}

export function QuotesPage() {
  const { deals, company } = useStore()
  const q = deals.filter((d) => ['proposal', 'negotiation'].includes(d.stage))
  return (
    <div>
      <PageTitle title="Quotes" sub={`${q.length} quotes out · ${money(q.reduce((a, d) => a + d.value, 0))}`} />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {q.map((d, i) => (
          <Paper key={d.id} className="p-5">
            <div className="flex items-center justify-between"><FileText size={18} className="text-muted" /><span className="eyebrow">Q-{2040 + i}</span></div>
            <div className="mt-3 font-serif text-lg">{d.title}</div>
            <div className="text-xs text-muted">{company(d.companyId)?.name}</div>
            <div className="mt-4 flex items-end justify-between border-t border-dashed border-[#E3D7C4] pt-3">
              <span className="font-serif text-2xl">{money(d.value, false)}</span>
              <span className="rounded-full bg-gold-500/20 px-2 py-0.5 text-[10px] font-semibold uppercase text-gold-700">{d.stage}</span>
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
        {ok && <p className="mt-3 font-hand text-xl text-forest-700">Done — fresh start!</p>}
      </Paper>
    </div>
  )
}
