import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import Sidebar from './components/Sidebar'
import Topbar from './components/Topbar'
import { Modal, Field, inputCls } from './components/ui'
import { useStore } from './store'
import { STAGES, isoLocal } from './data'
import Dashboard from './pages/Dashboard'
import Pipeline from './pages/Pipeline'
import Tasks from './pages/Tasks'
import Companies from './pages/Companies'
import { InboxPage, ContactsPage, CalendarPage, QuotesPage, ReportsPage, SettingsPage } from './pages/Other'

const PAGES = {
  dashboard: Dashboard, pipeline: Pipeline, tasks: Tasks, companies: Companies, inbox: InboxPage,
  contacts: ContactsPage, calendar: CalendarPage, quotes: QuotesPage, reports: ReportsPage, prefs: SettingsPage,
}

function NewDeal({ open, onClose }) {
  const { companies, addDeal } = useStore()
  const blank = () => ({ title: '', companyId: companies[0]?.id, value: '', stage: 'lead', close: isoLocal(new Date(Date.now() + 14 * 864e5)) })
  const [f, setF] = useState(blank)
  const save = (e) => {
    e.preventDefault(); if (!f.title.trim()) return
    addDeal({ ...f, value: Number(f.value) || 0 }); setF(blank()); onClose()
  }
  return (
    <Modal open={open} onClose={onClose} title="New deal">
      <form onSubmit={save}>
        <Field label="Deal name"><input autoFocus className={inputCls} value={f.title} onChange={(e) => setF({ ...f, title: e.target.value })} placeholder="Annual licence" /></Field>
        <Field label="Company"><select className={inputCls} value={f.companyId} onChange={(e) => setF({ ...f, companyId: e.target.value })}>{companies.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select></Field>
        <div className="grid grid-cols-3 gap-3">
          <Field label="Value ($)"><input type="number" className={inputCls} value={f.value} onChange={(e) => setF({ ...f, value: e.target.value })} placeholder="25000" /></Field>
          <Field label="Stage"><select className={inputCls} value={f.stage} onChange={(e) => setF({ ...f, stage: e.target.value })}>{STAGES.map((s) => <option key={s.id} value={s.id}>{s.label}</option>)}</select></Field>
          <Field label="Close date"><input type="date" className={inputCls} value={f.close} onChange={(e) => setF({ ...f, close: e.target.value })} /></Field>
        </div>
        <button className="forest-btn mt-2 w-full rounded-xl py-2.5 text-sm font-medium text-white">Pin to pipeline</button>
      </form>
    </Modal>
  )
}

export default function App() {
  const [page, setPageRaw] = useState(() => location.hash.slice(1) in PAGES ? location.hash.slice(1) : 'dashboard')
  const [menu, setMenu] = useState(false)
  const [newDeal, setNewDeal] = useState(false)
  const setPage = (p) => { setPageRaw(p); history.replaceState(null, '', '#' + p); window.scrollTo({ top: 0 }) }
  useEffect(() => {
    const h = () => location.hash.slice(1) in PAGES && setPageRaw(location.hash.slice(1))
    window.addEventListener('hashchange', h); return () => window.removeEventListener('hashchange', h)
  }, [])
  const Page = PAGES[page]

  return (
    <div className="flex min-h-full gap-5 p-3">
      <Sidebar page={page} setPage={setPage} open={menu} onClose={() => setMenu(false)} />
      <main className="min-w-0 flex-1 pb-10">
        <div className="sticky top-0 z-20 -mt-3 bg-linen/90 pt-3 backdrop-blur-sm">
          <Topbar setPage={setPage} onMenu={() => setMenu(true)} onQuickAdd={() => setNewDeal(true)} />
        </div>
        <AnimatePresence mode="wait">
          <motion.div key={page} className="mt-6 px-1"
            initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: .25 }}>
            <Page setPage={setPage} openNewDeal={() => setNewDeal(true)} />
          </motion.div>
        </AnimatePresence>
      </main>
      <NewDeal open={newDeal} onClose={() => setNewDeal(false)} />
    </div>
  )
}
