import { useEffect, useMemo, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Search, Bell, Plus, Menu, Building2, Kanban, User } from 'lucide-react'
import { useStore, money } from '../store'
import { Avatar } from './ui'

export default function Topbar({ setPage, onMenu, onQuickAdd }) {
  const { companies, deals, contacts, inbox, company } = useStore()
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
      ...companies.filter((c) => c.name.toLowerCase().includes(s)).map((c) => ({ k: 'c' + c.id, icon: Building2, title: c.name, sub: c.industry + ' · ' + c.city, page: 'companies' })),
      ...deals.filter((d) => d.title.toLowerCase().includes(s)).map((d) => ({ k: 'd' + d.id, icon: Kanban, title: d.title, sub: (company(d.companyId)?.name || '') + ' · ' + money(d.value), page: 'pipeline' })),
      ...contacts.filter((p) => p.name.toLowerCase().includes(s)).map((p) => ({ k: 'p' + p.id, icon: User, title: p.name, sub: p.role, page: 'contacts' })),
    ].slice(0, 7)
  }, [q, companies, deals, contacts, company])

  const unread = inbox.some((m) => m.unread)

  return (
    <header className="paper sticky top-3 z-20 flex items-center gap-3 rounded-2xl px-3 py-2.5">
      <button onClick={onMenu} className="cream-btn grid h-9 w-9 place-items-center rounded-xl lg:hidden"><Menu size={16} /></button>
      <div className="relative min-w-0 flex-1 max-w-md">
        <div className="inset-field flex items-center gap-2 rounded-xl px-3 py-2">
          <Search size={14} className="text-muted" />
          <input ref={ref} value={q} onChange={(e) => setQ(e.target.value)} onFocus={() => setFocus(true)}
            onBlur={() => setTimeout(() => setFocus(false), 150)}
            placeholder="Find deals closing this week…" className="min-w-0 flex-1 bg-transparent text-[13px] outline-none placeholder:text-muted/80" />
          <kbd className="cream-btn hidden rounded-md px-1.5 text-[10px] text-muted sm:block">⌘K</kbd>
        </div>
        <AnimatePresence>
          {focus && results.length > 0 && (
            <motion.ul initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
              className="paper absolute left-0 right-0 top-12 overflow-hidden rounded-xl py-1">
              {results.map((r) => (
                <li key={r.k}>
                  <button onMouseDown={() => { setPage(r.page); setQ('') }} className="flex w-full items-center gap-3 px-3 py-2 text-left hover:bg-gold-300/25">
                    <r.icon size={14} className="text-muted" />
                    <span className="text-sm">{r.title}</span>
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
      <div className="flex items-center gap-2 pl-1">
        <Avatar name="Amelia Hart" size={34} />
        <div className="hidden leading-tight sm:block">
          <div className="text-[13px] font-semibold">Amelia Hart</div>
          <div className="text-[10px] text-muted">Sales Director</div>
        </div>
      </div>
    </header>
  )
}
