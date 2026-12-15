import { useEffect, useMemo, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Search, Bell, Plus, Menu, Building2, Kanban, User, Settings, RotateCcw, Inbox, ChevronDown } from 'lucide-react'
import { useUI } from '../ui'
import { useStore, money } from '../store'
import { Avatar } from './ui'

export default function Topbar({ setPage, onMenu, onQuickAdd }) {
  const { companies, deals, contacts, inbox, company, me } = useStore()
  const { openDeal, openCompany, toast } = useUI()
  const [prof, setProf] = useState(false)
  const [q, setQ] = useState('')
  const [focus, setFocus] = useState(false)
  const [now, setNow] = useState(new Date())
  const ref = useRef(null)

  useEffect(() => { const t = setInterval(() => setNow(new Date()), 30000); return () => clearInterval(t) }, [])
  useEffect(() => {
    const k = (e) => { if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); ref.current?.focus() } }
    window.addEventListener('keydown', k); return () => window.removeEventListener('keydown', k)
  }, [])

  const results = useMemo(() => {
    const s = q.trim().toLowerCase(); if (!s) return []
    return [
      ...companies.filter((c) => (c.name + ' ' + c.city + ' ' + c.industry).toLowerCase().includes(s)).map((c) => ({ k: 'c' + c.id, icon: Building2, title: c.name, sub: c.industry + ' · ' + c.city, run: () => openCompany(c.id) })),
      ...deals.filter((d) => (d.title + ' ' + (company(d.companyId)?.name || '')).toLowerCase().includes(s)).map((d) => ({ k: 'd' + d.id, icon: Kanban, title: d.title, sub: (company(d.companyId)?.name || '') + ' · ' + money(d.value), run: () => openDeal(d.id) })),
      ...contacts.filter((p) => (p.name + ' ' + p.role).toLowerCase().includes(s)).map((p) => ({ k: 'p' + p.id, icon: User, title: p.name, sub: p.role, run: () => setPage('contacts') })),
    ].slice(0, 7)
  }, [q, companies, deals, contacts, company, openCompany, openDeal, setPage])

  const unread = inbox.some((m) => m.unread)

  return (
    <header className="paper relative flex items-center gap-3 rounded-2xl px-3 py-2.5">
      <button onClick={onMenu} className="cream-btn grid h-9 w-9 place-items-center rounded-xl lg:hidden"><Menu size={16} /></button>
      <div className="relative min-w-0 flex-1 max-w-md">
        <div className="inset-field flex items-center gap-2 rounded-xl px-3 py-2">
          <Search size={14} className="text-muted" />
          <input ref={ref} value={q} onChange={(e) => setQ(e.target.value)} onFocus={() => setFocus(true)}
            onBlur={() => setTimeout(() => setFocus(false), 200)}
            onKeyDown={(e) => { if (e.key === 'Enter' && results[0]) { results[0].run(); setQ(''); e.currentTarget.blur() } if (e.key === 'Escape') e.currentTarget.blur() }}
            placeholder="Find deals closing this week…" className="min-w-0 flex-1 bg-transparent text-[13px] outline-none placeholder:text-muted/80" />
          <kbd className="cream-btn hidden rounded-md px-1.5 text-[10px] text-muted sm:block">⌘K</kbd>
        </div>
        <AnimatePresence>
          {focus && q.trim() && (
            <motion.ul initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
              className="paper absolute left-0 right-0 top-12 overflow-hidden rounded-xl py-1">
              {results.length === 0 && <li className="px-3 py-3 text-sm text-muted">No matches for “{q.trim()}”</li>}
              {results.map((r) => (
                <li key={r.k}>
                  <button onMouseDown={(e) => e.preventDefault()} onClick={() => { r.run(); setQ(''); setFocus(false) }} className="flex w-full items-center gap-3 px-3 py-2.5 text-left hover:bg-gold-300/25">
                    <r.icon size={14} className="text-muted" />
                    <span className="truncate text-sm">{r.title}</span>
                    <span className="ml-auto truncate text-xs text-muted">{r.sub}</span>
                  </button>
                </li>
              ))}
            </motion.ul>
          )}
        </AnimatePresence>
      </div>

      <div className="ml-auto hidden text-right md:block">
        <div className="font-serif text-sm leading-none">{now.toLocaleDateString('en-US', { weekday: 'long' })}</div>
        <div className="mt-1 text-[10px] text-muted">
          {now.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} · {now.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })}
        </div>
      </div>
      <motion.button whileTap={{ scale: .9 }} whileHover={{ rotate: 90 }} onClick={onQuickAdd} title="New deal"
        className="gold-btn grid h-9 w-9 place-items-center rounded-full text-leather-800"><Plus size={17} strokeWidth={2.5} /></motion.button>
      <button onClick={() => setPage('inbox')} title="Inbox" className="cream-btn relative grid h-9 w-9 place-items-center rounded-full">
        <Bell size={15} className="text-leather-600" />
        {unread && <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-brick ring-2 ring-paper" />}
      </button>
      <div className="relative">
        <button onClick={() => setProf((v) => !v)} onBlur={() => setTimeout(() => setProf(false), 200)} className="flex items-center gap-2 rounded-full pl-1 pr-1 sm:pr-2" aria-label="Profile menu">
          <Avatar name={me.name} size={34} />
          <div className="hidden text-left leading-tight sm:block">
            <div className="max-w-[140px] truncate text-[13px] font-semibold">{me.name}</div>
            <div className="max-w-[140px] truncate text-[10px] text-muted">{me.role}</div>
          </div>
          <ChevronDown size={14} className="hidden text-muted sm:block" />
        </button>
        <AnimatePresence>
          {prof && (
            <motion.div initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
              className="paper absolute right-0 top-12 w-52 overflow-hidden rounded-xl py-1 text-sm">
              <div className="border-b border-dashed border-[#E3D7C4] px-3 py-2"><div className="truncate font-semibold">{me.name}</div><div className="truncate text-xs text-muted">{me.role}</div></div>
              {[[Inbox, 'Inbox', () => setPage('inbox')], [Settings, 'Profile & team', () => setPage('prefs')],
                [RotateCcw, 'Data & reset', () => setPage('prefs')]].map(([I, l, fn]) => (
                <button key={l} onMouseDown={(e) => e.preventDefault()} onClick={() => { fn(); setProf(false) }} className="flex w-full items-center gap-2.5 px-3 py-2.5 text-left hover:bg-gold-300/20"><I size={14} className="text-muted" />{l}</button>
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </header>
  )
}
