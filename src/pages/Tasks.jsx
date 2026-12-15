import { useState } from 'react'
import { useUI } from '../ui'
import { AnimatePresence, motion } from 'framer-motion'
import { Plus, X } from 'lucide-react'
import { useStore, dayDiff, fmtDate } from '../store'
import { isoLocal } from '../data'
import { Paper, Priority, PageTitle } from '../components/ui'

const GROUPS = [
  { id: 'overdue', label: 'Overdue', test: (t) => !t.done && dayDiff(t.due) < 0, color: 'text-brick' },
  { id: 'today', label: 'Today', test: (t) => !t.done && dayDiff(t.due) === 0 },
  { id: 'tomorrow', label: 'Tomorrow', test: (t) => !t.done && dayDiff(t.due) === 1 },
  { id: 'week', label: 'This week', test: (t) => !t.done && dayDiff(t.due) > 1 },
  { id: 'done', label: 'Done', test: (t) => t.done },
]

const parseDue = (txt) => {
  // tiny natural-language helper: "...tomorrow", "...friday", default today
  const s = txt.toLowerCase(); const t = new Date()
  if (s.includes('tomorrow')) t.setDate(t.getDate() + 1)
  else if (s.includes('next week')) t.setDate(t.getDate() + 7)
  else {
    const days = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday']
    const i = days.findIndex((d) => s.includes(d))
    if (i >= 0) t.setDate(t.getDate() + (((i - t.getDay()) + 7) % 7 || 7))
  }
  return isoLocal(t)
}

function Ring({ pct }) {
  const r = 34, c = 2 * Math.PI * r
  return (
    <svg viewBox="0 0 90 90" className="h-24 w-24">
      <circle cx="45" cy="45" r={r} fill="none" stroke="#E6DCCB" strokeWidth="9" />
      <motion.circle cx="45" cy="45" r={r} fill="none" stroke="#3A6B52" strokeWidth="9" strokeLinecap="round"
        strokeDasharray={c} initial={{ strokeDashoffset: c }} animate={{ strokeDashoffset: c * (1 - pct / 100) }}
        transform="rotate(-90 45 45)" transition={{ duration: .8 }} />
      <text x="45" y="51" textAnchor="middle" fontFamily="Playfair Display" fontSize="18" fill="#3B2A20">{pct}%</text>
    </svg>
  )
}

export default function Tasks() {
  const { tasks, contacts, inbox, company, addTask, toggleTask, cyclePriority, removeTask, updateTask } = useStore()
  const owed = inbox.filter((m) => !(m.replies || []).length).slice(0, 4)
  const { toast, openCompany } = useUI()
  const [edit, setEdit] = useState(null) // { id, text }
  const saveEdit = () => { if (edit && edit.text.trim()) updateTask(edit.id, { text: edit.text.trim() }); setEdit(null) }
  const [text, setText] = useState('')
  const [pri, setPri] = useState('med')

  const submit = (e) => {
    e.preventDefault()
    const t = text.trim(); if (!t) return
    const clean = t.replace(/\b(on\s+|by\s+)?(tomorrow|today|next week|sunday|monday|tuesday|wednesday|thursday|friday|saturday)\b/i, '').replace(/\s{2,}/g, ' ').trim() || t
    const due = parseDue(t)
    addTask({ text: clean, due, priority: pri })
    setText(''); toast(`Task added · due ${fmtDate(due)}`)
  }
  const done = tasks.filter((t) => t.done).length
  const pct = tasks.length ? Math.round((done / tasks.length) * 100) : 0
  const counts = Object.fromEntries(GROUPS.map((g) => [g.id, tasks.filter(g.test).length]))

  return (
    <div>
      <PageTitle title="Tasks" sub={`${tasks.length - done} left · ${counts.overdue} overdue · ${counts.today} due today`}
        right={<div className="inset-field flex rounded-xl p-1 text-xs">
          {['low', 'med', 'high'].map((p) => (
            <button key={p} onClick={() => setPri(p)} className={`rounded-lg px-2.5 py-1 capitalize ${pri === p ? 'cream-btn font-semibold' : 'text-muted'}`}>
              {p === 'med' ? 'Medium' : p}
            </button>
          ))}
        </div>} />

      <div className="grid gap-5 xl:grid-cols-[1fr_280px]">
        <div className="wood-frame min-w-0 rounded-[14px]">
          <div className="flex items-center justify-center gap-2 rounded-t-[14px] px-4 py-2.5 text-[10px] uppercase tracking-[0.3em] text-[#E8D3B8]">
            <span className="h-2 w-2 rounded-full bg-[#2A1A10] shadow-inner" />Leadloom · Legal ruled · No. 12<span className="h-2 w-2 rounded-full bg-[#2A1A10] shadow-inner" />
          </div>
          <div className="legal-pad min-h-[560px] rounded-b-[6px] pb-8 pl-[68px] pr-5 pt-2">
            <form onSubmit={submit} className="-ml-12 flex h-[68px] items-center gap-2">
              <label htmlFor="new-task" className="grid h-11 w-9 shrink-0 cursor-text place-items-center text-[#B04A3C]"><Plus size={18} /></label>
              <input id="new-task" value={text} onChange={(e) => setText(e.target.value)} data-task-input
                type="text" enterKeyHint="done" autoComplete="off"
                placeholder="Write a task… e.g. Call Noah tomorrow"
                className="h-11 min-w-0 flex-1 rounded-lg border-2 border-dashed border-[#B9A26A] bg-white/55 px-3 font-hand text-[22px] text-ink caret-[#B04A3C] outline-none placeholder:text-ink/45 focus:border-solid focus:border-[#B04A3C] focus:bg-white/80" />
              <button type="submit" disabled={!text.trim()}
                className="forest-btn h-11 shrink-0 rounded-lg px-4 text-sm font-semibold text-white disabled:opacity-50">Add</button>
            </form>
            {GROUPS.map((g) => {
              const items = tasks.filter(g.test)
              if (!items.length) return null
              return (
                <div key={g.id}>
                  <div className={`flex h-[34px] items-end pb-1 font-hand text-[24px] font-bold ${g.color || 'text-ink'}`}>
                    {g.label}<span className="mb-1 ml-2 grid h-5 w-5 place-items-center rounded-full border border-current font-sans text-[10px]">{items.length}</span>
                  </div>
                  <AnimatePresence initial={false}>
                    {items.map((t) => (
                      <motion.div key={t.id} layout initial={{ opacity: 0, x: -12 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, height: 0 }}
                        className="group flex h-[34px] items-center gap-3">
                        <button onClick={() => toggleTask(t.id)} className={`-ml-10 mr-1 grid h-[18px] w-[18px] shrink-0 place-items-center rounded border-2 ${t.done ? 'border-forest-500 bg-forest-500 text-white' : 'border-[#8B7B6B] bg-white/40'}`}>
                          {t.done && <motion.svg initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} viewBox="0 0 12 12" className="h-3 w-3"><motion.path d="M2 6l3 3 5-6" fill="none" stroke="currentColor" strokeWidth="2" /></motion.svg>}
                        </button>
                        {edit?.id === t.id ? (
                          <input autoFocus value={edit.text} onChange={(e) => setEdit({ ...edit, text: e.target.value })} onBlur={saveEdit}
                            onKeyDown={(e) => { if (e.key === 'Enter') saveEdit(); if (e.key === 'Escape') setEdit(null) }} enterKeyHint="done"
                            className="h-8 min-w-0 flex-1 rounded border-b-2 border-[#B04A3C] bg-white/60 px-1 font-hand text-[21px] outline-none" />
                        ) : (
                          <button onClick={() => setEdit({ id: t.id, text: t.text })} title="Tap to edit"
                            className={`min-w-0 flex-1 truncate text-left font-hand text-[21px] leading-none ${t.done ? 'text-ink/40 line-through decoration-2' : 'text-ink'}`}>{t.text}</button>
                        )}
                        {t.companyId && <button onClick={() => openCompany(t.companyId)} className="hidden truncate rounded-full bg-white/50 px-2 py-0.5 text-[10px] text-muted hover:bg-white md:inline">{company(t.companyId)?.name}</button>}
                        <label className="relative hidden cursor-pointer text-[10px] text-muted hover:text-ink sm:inline" title="Change due date">
                          {fmtDate(t.due)}
                          <input type="date" value={t.due} onChange={(e) => e.target.value && updateTask(t.id, { due: e.target.value })} className="absolute inset-0 cursor-pointer opacity-0" />
                        </label>
                        <Priority p={t.priority} onClick={() => cyclePriority(t.id)} />
                        <button onClick={() => { removeTask(t.id); toast('Task deleted') }} aria-label="Delete task"
                          className="grid h-8 w-6 shrink-0 place-items-center transition [@media(hover:hover)]:opacity-0 [@media(hover:hover)]:group-hover:opacity-100"><X size={14} className="text-muted" /></button>
                      </motion.div>
                    ))}
                  </AnimatePresence>
                </div>
              )
            })}
          </div>
        </div>

        <div className="space-y-5">
          <Paper className="flex items-center gap-4 p-4">
            <Ring pct={pct} />
            <div className="grid flex-1 grid-cols-2 gap-x-3 gap-y-2 text-center">
              {[['Overdue', counts.overdue], ['Today', counts.today], ['Tomorrow', counts.tomorrow], ['Done', counts.done]].map(([l, n]) => (
                <div key={l}><div className="font-serif text-xl leading-none">{n}</div><div className="eyebrow mt-1 text-[8px]">{l}</div></div>
              ))}
            </div>
          </Paper>
          <motion.div initial={{ rotate: 0 }} animate={{ rotate: 1.5 }} className="note-shadow rounded-sm bg-[#CFE0F2] p-4"
            style={{ backgroundImage: 'repeating-linear-gradient(180deg, transparent 0 25px, rgba(60,90,140,.25) 25px 26px)' }}>
            <div className="font-hand text-[24px] font-bold text-ink">Next calls</div>
            {contacts.length === 0 && <div className="font-hand text-[19px] text-ink/60">No contacts yet</div>}
            {contacts.slice(0, 4).map((c, i) => (
              <div key={c.id} className="font-hand text-[19px] leading-[26px] text-ink/85">{i + 1}. {c.name} <span className="text-[15px] text-ink/50">· {c.last}</span></div>
            ))}
          </motion.div>
          <motion.div initial={{ rotate: 0 }} animate={{ rotate: -1.2 }} className="note-shadow rounded-sm bg-[#F7CFC6] p-4">
            <div className="font-hand text-[24px] font-bold text-ink">Emails owed</div>
            {owed.length === 0 && <div className="font-hand text-[19px] text-ink/60">All replied!</div>}
            {owed.map((m, i) => (
              <div key={m.id} className="truncate font-hand text-[19px] leading-[26px] text-ink/85">{i + 1}. {m.subject} <span className="text-[15px] text-ink/50">· {m.from.split(' ')[0]}</span></div>
            ))}
          </motion.div>
        </div>
      </div>
    </div>
  )
}
