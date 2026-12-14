import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import * as seed from './data'

const KEY = 'kernel-crm-v1'
const Ctx = createContext(null)

const fresh = () => ({
  deals: seed.deals, tasks: seed.tasks, companies: seed.companies,
  contacts: seed.contacts, inbox: seed.inbox,
})

function load() {
  try { const s = JSON.parse(localStorage.getItem(KEY)); if (s && s.deals) return s } catch { /* ignore */ }
  return fresh()
}

const uid = (p) => p + Math.random().toString(36).slice(2, 8)

export function StoreProvider({ children }) {
  const [state, setState] = useState(load)
  useEffect(() => { try { localStorage.setItem(KEY, JSON.stringify(state)) } catch { /* ignore */ } }, [state])

  const api = useMemo(() => {
    const patch = (k, fn) => setState((s) => ({ ...s, [k]: fn(s[k]) }))
    return {
      moveDeal: (id, stage) => patch('deals', (ds) => ds.map((x) => (x.id === id ? { ...x, stage } : x))),
      addDeal: (deal) => patch('deals', (ds) => [{ id: uid('d'), owner: 'MB', stage: 'lead', ...deal }, ...ds]),
      removeDeal: (id) => patch('deals', (ds) => ds.filter((x) => x.id !== id)),
      addTask: (task) => patch('tasks', (ts) => [{ id: uid('t'), done: false, priority: 'med', companyId: null, ...task }, ...ts]),
      toggleTask: (id) => patch('tasks', (ts) => ts.map((x) => (x.id === id ? { ...x, done: !x.done } : x))),
      cyclePriority: (id) => patch('tasks', (ts) => ts.map((x) => (x.id === id
        ? { ...x, priority: { low: 'med', med: 'high', high: 'low' }[x.priority] } : x))),
      removeTask: (id) => patch('tasks', (ts) => ts.filter((x) => x.id !== id)),
      addCompany: (c) => patch('companies', (cs) => [...cs, { id: uid('c'), health: 70, revenue: 0, ...c }]),
      readMail: (id) => patch('inbox', (ms) => ms.map((m) => (m.id === id ? { ...m, unread: false } : m))),
      reset: () => setState(fresh()),
    }
  }, [])

  const company = (id) => state.companies.find((c) => c.id === id)
  return <Ctx.Provider value={{ ...state, ...api, company }}>{children}</Ctx.Provider>
}

export const useStore = () => useContext(Ctx)

export const money = (n, short = true) => {
  if (!short) return '$' + Math.round(n).toLocaleString('en-US')
  if (n >= 1e6) return '$' + (n / 1e6).toFixed(2).replace(/\.?0+$/, '') + 'M'
  if (n >= 1e3) return '$' + (n / 1e3).toFixed(1).replace(/\.0$/, '') + 'k'
  return '$' + n
}

export const today = () => seed.isoLocal(new Date())
// ISO dates are parsed as UTC midnight, so format them in UTC too
export const fmtDate = (iso, o = { month: 'short', day: 'numeric' }) => new Date(iso).toLocaleDateString('en-US', { ...o, timeZone: 'UTC' })
export const dayDiff = (iso) => Math.round((new Date(iso) - new Date(today())) / 864e5)
