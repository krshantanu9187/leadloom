import { useCallback, useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import Sidebar from './components/Sidebar'
import Topbar from './components/Topbar'
import { DealModal, CompanyModal, Toast } from './components/Editors'
import { UICtx } from './ui'
import Dashboard from './pages/Dashboard'
import Pipeline from './pages/Pipeline'
import Tasks from './pages/Tasks'
import Companies from './pages/Companies'
import { InboxPage, ContactsPage, CalendarPage, QuotesPage, ReportsPage, SettingsPage } from './pages/Other'

const PAGES = {
  dashboard: Dashboard, pipeline: Pipeline, tasks: Tasks, companies: Companies, inbox: InboxPage,
  contacts: ContactsPage, calendar: CalendarPage, quotes: QuotesPage, reports: ReportsPage, prefs: SettingsPage,
}
const readHash = () => { try { const h = location.hash.slice(1); return h in PAGES ? h : null } catch { return null } }

export default function App() {
  const [page, setPageRaw] = useState(() => readHash() || 'dashboard')
  const [menu, setMenu] = useState(false)
  const [deal, setDeal] = useState(null)        // { id } | { preset } | null
  const [companyId, setCompanyId] = useState(null)
  const [msg, setMsg] = useState('')
  const timer = useRef()

  const go = useCallback((p) => {
    setPageRaw(p); setMenu(false); setDeal(null); setCompanyId(null)
    try { history.replaceState(null, '', '#' + p) } catch { /* sandboxed viewer */ }
    try { window.scrollTo({ top: 0 }) } catch { /* ignore */ }
  }, [])
  const toast = useCallback((m) => { setMsg(m); clearTimeout(timer.current); timer.current = setTimeout(() => setMsg(''), 1900) }, [])
  const openDeal = useCallback((id, preset) => setDeal(id ? { id } : { preset: preset || {} }), [])
  const openCompany = useCallback((id) => setCompanyId(id), [])

  useEffect(() => {
    const h = () => { const p = readHash(); if (p) { setPageRaw(p); setDeal(null); setCompanyId(null) } }
    window.addEventListener('hashchange', h); return () => window.removeEventListener('hashchange', h)
  }, [])
  const Page = PAGES[page]

  return (
    <UICtx.Provider value={{ go, toast, openDeal, openCompany }}>
      <div className="flex min-h-full gap-5 p-3">
        <Sidebar page={page} setPage={go} open={menu} onClose={() => setMenu(false)} />
        <main className="min-w-0 flex-1 pb-16">
          <div className="sticky top-0 z-20 -mt-3 bg-linen/90 pt-3 backdrop-blur-sm">
            <Topbar setPage={go} onMenu={() => setMenu(true)} onQuickAdd={() => openDeal(null)} />
          </div>
          <AnimatePresence mode="wait">
            <motion.div key={page} className="mt-6 px-1"
              initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: .22 }}>
              <Page setPage={go} openNewDeal={() => openDeal(null)} />
            </motion.div>
          </AnimatePresence>
        </main>
        {/* company file first, so a deal opened from it stacks on top */}
        <CompanyModal id={companyId} onClose={() => setCompanyId(null)} />
        <DealModal target={deal} onClose={() => setDeal(null)} />
        <Toast msg={msg} />
      </div>
    </UICtx.Provider>
  )
}
