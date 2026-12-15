import { useMemo, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Building2, IndianRupee, Activity, TriangleAlert, Search, Folder, BookOpen, Download, Plus } from 'lucide-react'
import { useStore, money } from '../store'
import { StatCard, PageTitle, Modal, Field, inputCls } from '../components/ui'
import { useUI } from '../ui'

const TIERS = ['All', 'Enterprise', 'Growth', 'Starter']
const healthColor = (h) => (h >= 75 ? '#3A6B52' : h >= 55 ? '#D4A548' : '#B5452F')

let dlP
const getDownloads = () => (dlP ??= (window.claude?.use
  ? Promise.race([window.claude.use('downloads'), new Promise((r) => setTimeout(() => r(null), 1500))]).catch(() => null)
  : Promise.resolve(null)))

async function exportCSV(rows, deals) {
  const head = ['Name', 'Industry', 'City', 'Tier', 'Health', 'Revenue', 'Open deals']
  const lines = rows.map((c) => [c.name, c.industry, c.city, c.tier, c.health, c.revenue,
    deals.filter((d) => d.companyId === c.id && d.stage !== 'won').length].map((v) => `"${v}"`).join(','))
  const csv = [head.join(','), ...lines].join('\n')
  // Inside a claude.ai artifact, downloads go through the host; everywhere else a normal link works.
  const dl = await getDownloads()
  if (dl) { try { await dl.save({ filename: 'leadloom-companies.csv', data: csv }) } catch { /* declined */ } return }
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }))
  a.download = 'leadloom-companies.csv'; a.click()
}

export default function Companies() {
  const { companies, deals, addCompany } = useStore()
  const { openCompany, toast } = useUI()
  const [q, setQ] = useState('')
  const [tier, setTier] = useState('All')
  const [ind, setInd] = useState('All industries')
  const [view, setView] = useState('folders')
  const [modal, setModal] = useState(false)
  const [form, setForm] = useState({ name: '', industry: '', city: '', tier: 'Growth', revenue: '' })

  const industries = ['All industries', ...new Set(companies.map((c) => c.industry))]
  const rows = useMemo(() => companies.filter((c) =>
    (tier === 'All' || c.tier === tier) && (ind === 'All industries' || c.industry === ind) &&
    (c.name + c.city + c.industry).toLowerCase().includes(q.toLowerCase())), [companies, tier, ind, q])

  const totalRev = companies.reduce((a, c) => a + c.revenue, 0)
  const avgHealth = Math.round(companies.reduce((a, c) => a + c.health, 0) / companies.length)
  const atRisk = companies.filter((c) => c.health < 50).length
  const openDeals = (id) => deals.filter((d) => d.companyId === id && d.stage !== 'won')

  const save = (e) => {
    e.preventDefault(); if (!form.name.trim()) return
    addCompany({ ...form, name: form.name.trim(), revenue: Number(form.revenue) || 0, industry: form.industry || 'Other', city: form.city || '' })
    setForm({ name: '', industry: '', city: '', tier: 'Growth', revenue: '' }); setModal(false); setTier('All'); setInd('All industries'); setQ('')
    toast('Company added')
  }

  return (
    <div>
      <PageTitle title="Companies" sub={`${companies.length} account files · ${money(totalRev)} in annual revenue`}
        right={<>
          <div className="inset-field flex rounded-xl p-1 text-xs">
            <button onClick={() => setView('folders')} className={`flex items-center gap-1 rounded-lg px-2.5 py-1 ${view === 'folders' ? 'cream-btn font-semibold' : 'text-muted'}`}><Folder size={12} /> Folders</button>
            <button onClick={() => setView('ledger')} className={`flex items-center gap-1 rounded-lg px-2.5 py-1 ${view === 'ledger' ? 'cream-btn font-semibold' : 'text-muted'}`}><BookOpen size={12} /> Ledger</button>
          </div>
          <button onClick={async () => { await exportCSV(rows, deals); toast('CSV exported') }} className="cream-btn flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-medium"><Download size={13} /> Export</button>
          <button onClick={() => setModal(true)} className="forest-btn flex items-center gap-1.5 rounded-xl px-4 py-2 text-sm font-medium text-white"><Plus size={15} /> New company</button>
        </>} />

      <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
        <StatCard icon={Building2} label="Accounts" value={companies.length} sub={`${companies.filter((c) => c.tier === 'Enterprise').length} enterprise`} />
        <StatCard icon={IndianRupee} label="Annual revenue" value={money(totalRev)} trend={12.4} sub="vs last year" />
        <StatCard icon={Activity} label="Average health" value={avgHealth} sub="in good shape" />
        <StatCard icon={TriangleAlert} label="At risk" value={atRisk} sub="health under 50" />
      </div>

      <div className="mt-5 flex flex-wrap items-center gap-3">
        <div className="inset-field flex min-w-[220px] flex-1 items-center gap-2 rounded-xl px-3 py-2">
          <Search size={14} className="text-muted" />
          <input data-company-search value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search companies, cities, industries…" className="w-full bg-transparent text-sm outline-none" />
        </div>
        <div className="inset-field flex rounded-xl p-1 text-xs">
          {TIERS.map((t) => (
            <button key={t} onClick={() => setTier(t)} className={`flex items-center gap-1.5 rounded-lg px-2.5 py-1 ${tier === t ? 'cream-btn font-semibold' : 'text-muted'}`}>
              {t}<span className="rounded bg-black/5 px-1 text-[10px]">{t === 'All' ? companies.length : companies.filter((c) => c.tier === t).length}</span>
            </button>
          ))}
        </div>
        <select value={ind} onChange={(e) => setInd(e.target.value)} className="cream-btn rounded-xl px-3 py-2 text-xs outline-none">
          {industries.map((i) => <option key={i}>{i}</option>)}
        </select>
        <span className="text-xs text-muted">{rows.length} of {companies.length}</span>
      </div>

      {view === 'folders' ? (
        <motion.div layout className="mt-5 grid grid-cols-1 gap-x-4 gap-y-7 sm:grid-cols-2 xl:grid-cols-4">
          <AnimatePresence>
            {rows.map((c, i) => {
              const od = openDeals(c.id)
              return (
                <motion.div key={c.id} layout initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0, transition: { delay: i * .03 } }} exit={{ opacity: 0, scale: .95 }}
                  whileHover={{ y: -5 }} whileTap={{ scale: .98 }} onClick={() => openCompany(c.id)} role="button" tabIndex={0}
                  onKeyDown={(e) => e.key === 'Enter' && openCompany(c.id)} className="relative cursor-pointer pt-4">
                  <span className="manila absolute left-3 top-0 rounded-t-md border-b-0 px-3 pb-2 pt-1 text-[9px] font-bold uppercase tracking-[0.18em] text-[#7A5A22]">{c.tier}</span>
                  <div className="manila relative rounded-xl rounded-tl-none p-4">
                    <div className="flex items-center gap-3">
                      <span className="paper grid h-9 w-9 place-items-center rounded-lg font-serif text-lg text-leather-600">{c.name[0]}</span>
                      <div className="min-w-0">
                        <div className="truncate font-serif text-[16px] leading-tight">{c.name}</div>
                        <div className="truncate text-[11px] text-[#7E6A4C]">{[c.industry, c.city].filter(Boolean).join(" · ")}</div>
                      </div>
                    </div>
                    <div className="mt-4 flex items-center justify-between text-[9px] font-semibold uppercase tracking-[0.16em] text-[#7E6A4C]">
                      <span>Health</span><span className="text-xs text-ink">{c.health}</span>
                    </div>
                    <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-black/10">
                      <motion.div className="h-full rounded-full" style={{ background: healthColor(c.health) }} initial={{ width: 0 }} animate={{ width: c.health + '%' }} transition={{ duration: .8 }} />
                    </div>
                    <div className="mt-4 grid grid-cols-2 gap-2 border-t border-dashed border-[#B99B60]/50 pt-3">
                      <div><div className="text-[9px] font-semibold uppercase tracking-[0.16em] text-[#7E6A4C]">Revenue</div><div className="font-serif">{money(c.revenue)}</div></div>
                      <div><div className="text-[9px] font-semibold uppercase tracking-[0.16em] text-[#7E6A4C]">Open deals</div><div className="font-serif">{od.length} <span className="text-[11px] text-[#7E6A4C]">{money(od.reduce((a, d) => a + d.value, 0))}</span></div></div>
                    </div>
                  </div>
                </motion.div>
              )
            })}
          </AnimatePresence>
        </motion.div>
      ) : (
        <div className="paper mt-5 overflow-x-auto rounded-2xl">
          <table className="w-full min-w-[720px] text-sm">
            <thead><tr className="border-b border-[#E3D7C4] text-left">
              {['Company', 'Industry', 'Tier', 'Health', 'Revenue', 'Open deals'].map((h) => <th key={h} className="eyebrow px-4 py-3">{h}</th>)}
            </tr></thead>
            <tbody>
              {rows.map((c) => (
                <tr key={c.id} onClick={() => openCompany(c.id)} className="cursor-pointer border-b border-dashed border-[#E3D7C4] last:border-0 hover:bg-gold-300/10">
                  <td className="px-4 py-2.5 font-serif">{c.name}<div className="font-sans text-[11px] text-muted">{c.city}</div></td>
                  <td className="px-4">{c.industry}</td>
                  <td className="px-4"><span className="rounded-full bg-[#EFE6D6] px-2 py-0.5 text-[11px]">{c.tier}</span></td>
                  <td className="px-4"><span className="font-semibold" style={{ color: healthColor(c.health) }}>{c.health}</span></td>
                  <td className="px-4 font-serif">{money(c.revenue, false)}</td>
                  <td className="px-4">{openDeals(c.id).length}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {rows.length === 0 && <p className="mt-10 text-center font-hand text-2xl text-muted">No files match that search.</p>}

      <Modal open={modal} onClose={() => setModal(false)} title="New company">
        <form onSubmit={save}>
          <Field label="Name"><input autoFocus required className={inputCls} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Acme Corp" /></Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Industry"><input className={inputCls} value={form.industry} onChange={(e) => setForm({ ...form, industry: e.target.value })} placeholder="Software" /></Field>
            <Field label="City"><input className={inputCls} value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} placeholder="Gurugram, HR" /></Field>
            <Field label="Tier"><select className={inputCls} value={form.tier} onChange={(e) => setForm({ ...form, tier: e.target.value })}>{TIERS.slice(1).map((t) => <option key={t}>{t}</option>)}</select></Field>
            <Field label="Annual revenue (₹)"><input type="number" inputMode="numeric" className={inputCls} value={form.revenue} onChange={(e) => setForm({ ...form, revenue: e.target.value })} placeholder="120000" /></Field>
          </div>
          <button className="forest-btn mt-2 w-full rounded-xl py-2.5 text-sm font-medium text-white">Add company file</button>
        </form>
      </Modal>
    </div>
  )
}
