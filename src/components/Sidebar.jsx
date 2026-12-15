import { motion } from 'framer-motion'
import {
  LayoutDashboard, Kanban, Inbox, Users, Building2, SquareCheck, Calendar, FileText, ChartBar, Settings,
} from 'lucide-react'
import { useStore, money } from '../store'

export const NAV = [
  { group: 'Workspace', items: [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'pipeline', label: 'Pipeline', icon: Kanban },
    { id: 'inbox', label: 'Inbox', icon: Inbox, badge: 'inbox' },
  ] },
  { group: 'Relationships', items: [
    { id: 'contacts', label: 'Contacts', icon: Users },
    { id: 'companies', label: 'Companies', icon: Building2 },
    { id: 'tasks', label: 'Tasks', icon: SquareCheck, badge: 'tasks' },
    { id: 'calendar', label: 'Calendar', icon: Calendar },
  ] },
  { group: 'Business', items: [
    { id: 'quotes', label: 'Quotes', icon: FileText },
    { id: 'reports', label: 'Reports', icon: ChartBar },
    { id: 'prefs', label: 'Settings', icon: Settings },
  ] },
]

export default function Sidebar({ page, setPage, open, onClose }) {
  const { inbox, tasks, deals, settings } = useStore()
  const badges = {
    inbox: inbox.filter((m) => m.unread).length,
    tasks: tasks.filter((t) => !t.done).length,
  }
  const won = deals.filter((d) => d.stage === 'won').reduce((a, d) => a + d.value, 0)
  const quota = settings.quota
  const pct = quota ? Math.min(100, Math.round((won / quota) * 100)) : 0

  return (
    <>
      {open && <div className="fixed inset-0 z-30 bg-black/30 lg:hidden" onClick={onClose} />}
      <aside className={`leather stitch fixed inset-y-3 left-3 z-40 flex w-[220px] flex-col rounded-[22px] p-4 text-[#F3E6D3] transition-transform lg:sticky lg:top-3 lg:h-[calc(100vh-24px)] lg:translate-x-0 ${open ? 'translate-x-0' : '-translate-x-[110%]'}`}>
        <div className="flex items-center gap-2.5 px-1 pt-1">
          <span className="gold-btn grid h-9 w-9 place-items-center rounded-full font-serif text-lg text-leather-800">L</span>
          <div>
            <div className="font-serif text-xl leading-none">Leadloom</div>
            <div className="mt-1 text-[9px] uppercase tracking-[0.25em] text-[#C9AE90]">Sales CRM</div>
          </div>
        </div>

        <nav className="mt-6 flex-1 space-y-5 overflow-y-auto pr-1">
          {NAV.map((g) => (
            <div key={g.group}>
              <div className="mb-1.5 px-2 text-[9px] font-semibold uppercase tracking-[0.22em] text-[#B79A7C]">{g.group}</div>
              {g.items.map((it) => {
                const active = page === it.id
                const n = it.badge ? badges[it.badge] : 0
                return (
                  <button key={it.id} data-nav={it.id} onClick={() => { setPage(it.id); onClose() }}
                    className={`relative mb-0.5 flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-[13px] transition-colors ${active ? '' : 'hover:bg-white/5'}`}>
                    {active && <motion.span layoutId="navpill" className="nav-active absolute inset-0 rounded-xl" transition={{ type: 'spring', stiffness: 400, damping: 32 }} />}
                    <it.icon size={15} className={`relative ${active ? 'text-leather-800' : ''}`} />
                    <span className={`relative ${active ? 'font-semibold text-leather-800' : ''}`}>{it.label}</span>
                    {n > 0 && <span className="relative ml-auto grid h-[18px] min-w-[18px] place-items-center rounded-full bg-brick px-1 text-[10px] font-bold text-white shadow">{n}</span>}
                  </button>
                )
              })}
            </div>
          ))}
        </nav>

        <div className="mt-3 rounded-xl bg-black/20 p-3 shadow-inner">
          <div className="flex items-center justify-between text-[10px] uppercase tracking-[0.18em] text-[#C9AE90]">
            <span>Quarter quota</span><span>{pct}%</span>
          </div>
          <div className="mt-1 font-serif text-lg">{money(won)} <span className="text-xs text-[#C9AE90]">/ {money(quota)}</span></div>
          <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-black/30">
            <motion.div className="h-full rounded-full bg-gradient-to-r from-gold-300 to-gold-500" initial={{ width: 0 }} animate={{ width: pct + '%' }} transition={{ duration: 1 }} />
          </div>
        </div>
        <div className="mt-3 px-1 text-[10px] text-[#B79A7C]">Built by Shaan · @codex_feel</div>
      </aside>
    </>
  )
}
