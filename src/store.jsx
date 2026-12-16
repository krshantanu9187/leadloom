import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import * as seed from './data'

const KEY = 'leadloom-v1'
const OLD_KEYS = ['kernel-crm-v1'] // earlier name; data is carried over once
const Ctx = createContext(null)

const defaultSettings = () => ({ quota: seed.QUOTA, stageLabels: {} })

// Sample data you can load from Settings
const demo = (keep = {}) => ({
  deals: seed.deals, tasks: seed.tasks, companies: seed.companies, contacts: seed.contacts, inbox: seed.inbox,
  history: seed.history,
  team: keep.team || seed.team,
  settings: keep.settings || defaultSettings(),
})

// An empty CRM that keeps your profile, team and settings
const empty = (keep = {}) => ({
  deals: [], tasks: [], companies: [], contacts: [], inbox: [],
  history: [0, 0, 0, 0, 0],
  team: keep.team || seed.team,
  settings: keep.settings || defaultSettings(),
})

// Fill in anything an older save (or a backup file) is missing
function normalise(s) {
  if (!s || !Array.isArray(s.deals)) return null
  const team = (Array.isArray(s.team) && s.team.some((m) => m.you) ? s.team : seed.team)
    .map((m) => (m.you && m.role === 'Sales Director' ? { ...m, role: 'Founder' } : m)) // old default role
  return {
    deals: s.deals.map((d) => (d.owner === 'MB' ? { ...d, owner: 'SH' } : d)), // 'MB' was an earlier owner code
    tasks: s.tasks || [], companies: s.companies || [], contacts: s.contacts || [], inbox: s.inbox || [],
    history: Array.isArray(s.history) && s.history.length === 5 ? s.history : seed.history,
    team,
    settings: { ...defaultSettings(), ...(s.settings || {}), stageLabels: { ...(s.settings?.stageLabels || {}) } },
  }
}

function load() {
  try {
    let raw = localStorage.getItem(KEY)
    if (!raw) for (const k of OLD_KEYS) { raw = localStorage.getItem(k); if (raw) break }
    const s = normalise(JSON.parse(raw))
    if (s) return s
  } catch { /* ignore */ }
  return demo()
}

const uid = (p) => p + Math.random().toString(36).slice(2, 8)

export function StoreProvider({ children }) {
  const [state, setState] = useState(load)
  useEffect(() => { try { localStorage.setItem(KEY, JSON.stringify(state)) } catch { /* ignore */ } }, [state])

  const api = useMemo(() => {
    const patch = (k, fn) => setState((s) => ({ ...s, [k]: fn(s[k]) }))
    const youId = (s) => s.team.find((m) => m.you)?.id
    return {
      moveDeal: (id, stage) => patch('deals', (ds) => ds.map((x) => (x.id === id ? { ...x, stage } : x))),
      addDeal: (deal) => setState((s) => ({ ...s, deals: [{ id: uid('d'), owner: youId(s), stage: 'lead', ...deal }, ...s.deals] })),
      removeDeal: (id) => patch('deals', (ds) => ds.filter((x) => x.id !== id)),
      addTask: (task) => patch('tasks', (ts) => [{ id: uid('t'), done: false, priority: 'med', companyId: null, ...task }, ...ts]),
      toggleTask: (id) => patch('tasks', (ts) => ts.map((x) => (x.id === id ? { ...x, done: !x.done } : x))),
      cyclePriority: (id) => patch('tasks', (ts) => ts.map((x) => (x.id === id
        ? { ...x, priority: { low: 'med', med: 'high', high: 'low' }[x.priority] } : x))),
      removeTask: (id) => patch('tasks', (ts) => ts.filter((x) => x.id !== id)),
      updateDeal: (id, p) => patch('deals', (ds) => ds.map((x) => (x.id === id ? { ...x, ...p } : x))),
      updateTask: (id, p) => patch('tasks', (ts) => ts.map((x) => (x.id === id ? { ...x, ...p } : x))),
      addCompany: (c) => { const id = uid('c'); patch('companies', (cs) => [...cs, { id, health: 70, revenue: 0, ...c }]); return id },
      updateCompany: (id, p) => patch('companies', (cs) => cs.map((x) => (x.id === id ? { ...x, ...p } : x))),
      removeCompany: (id) => setState((s) => ({
        ...s,
        companies: s.companies.filter((c) => c.id !== id),
        deals: s.deals.filter((d) => d.companyId !== id),
        contacts: s.contacts.filter((p) => p.companyId !== id),
        tasks: s.tasks.map((t) => (t.companyId === id ? { ...t, companyId: null } : t)),
      })),
      addContact: (p) => patch('contacts', (cs) => [{ id: uid('p'), last: 'Just now', ...p }, ...cs]),
      removeContact: (id) => patch('contacts', (cs) => cs.filter((x) => x.id !== id)),
      readMail: (id, unread = false) => patch('inbox', (ms) => ms.map((m) => (m.id === id ? { ...m, unread } : m))),
      replyMail: (id, text) => patch('inbox', (ms) => ms.map((m) => (m.id === id
        ? { ...m, unread: false, replies: [...(m.replies || []), { text, time: new Date().toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }) }] } : m))),
      logMail: (m) => patch('inbox', (ms) => [{ id: uid('m'), unread: true, time: new Date().toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }), ...m }, ...ms]),
      removeMail: (id) => patch('inbox', (ms) => ms.filter((m) => m.id !== id)),

      // team & profile
      addMember: (m) => { const id = uid('u'); patch('team', (t) => [...t, { id, role: '', ...m }]); return id },
      updateMember: (id, p) => patch('team', (t) => t.map((m) => (m.id === id ? { ...m, ...p } : m))),
      // keep "you" first, then the rest in the given order
      setTeamOrder: (ids) => setState((s) => {
        const me = s.team.find((m) => m.you)
        const rest = ids.map((id) => s.team.find((m) => m.id === id)).filter((m) => m && !m.you)
        const missing = s.team.filter((m) => !m.you && !ids.includes(m.id))
        return { ...s, team: [me, ...rest, ...missing].filter(Boolean) }
      }),
      removeMember: (id) => setState((s) => {
        const me = youId(s)
        if (id === me) return s
        return { ...s, team: s.team.filter((m) => m.id !== id), deals: s.deals.map((d) => (d.owner === id ? { ...d, owner: me } : d)) }
      }),

      // settings
      setQuota: (q) => patch('settings', (st) => ({ ...st, quota: Math.max(0, Number(q) || 0) })),
      setStageLabel: (id, label) => patch('settings', (st) => ({ ...st, stageLabels: { ...st.stageLabels, [id]: label } })),
      resetStageLabels: () => patch('settings', (st) => ({ ...st, stageLabels: {} })),

      // data
      startFresh: () => setState((s) => empty({ team: s.team, settings: s.settings })),
      loadDemo: () => setState((s) => demo({ team: s.team, settings: s.settings })),
      importData: (obj) => { const s = normalise(obj); if (s) setState(s); return !!s },
    }
  }, [])

  const company = (id) => state.companies.find((c) => c.id === id)
  const member = (id) => state.team.find((m) => m.id === id)
  const me = state.team.find((m) => m.you) || state.team[0]
  const stages = seed.STAGES.map((s) => ({ ...s, label: (state.settings.stageLabels[s.id] || '').trim() || s.label }))
  const stage = (id) => stages.find((s) => s.id === id) || stages[0]
  return <Ctx.Provider value={{ ...state, ...api, company, member, me, stages, stage }}>{children}</Ctx.Provider>
}

export const useStore = () => useContext(Ctx)

export const plural = (n, word, many = word + 's') => `${n} ${n === 1 ? word : many}`

export const initials = (name = '') => {
  const w = name.trim().split(/\s+/).filter(Boolean)
  if (!w.length) return '?'
  return (w.length === 1 ? w[0].slice(0, 2) : w[0][0] + w[1][0]).toUpperCase()
}

export const money = (n, short = true) => {
  n = Number(n) || 0
  if (!short) return '₹' + Math.round(n).toLocaleString('en-IN')
  if (n >= 1e6) return '₹' + (n / 1e6).toFixed(2).replace(/\.?0+$/, '') + 'M'
  if (n >= 1e3) return '₹' + (n / 1e3).toFixed(1).replace(/\.0$/, '') + 'k'
  return '₹' + Math.round(n)
}

export const today = () => seed.isoLocal(new Date())
// ISO dates are parsed as UTC midnight, so format them in UTC too
export const fmtDate = (iso, o = { month: 'short', day: 'numeric' }) => new Date(iso).toLocaleDateString('en-US', { ...o, timeZone: 'UTC' })
export const dayDiff = (iso) => Math.round((new Date(iso) - new Date(today())) / 864e5)
