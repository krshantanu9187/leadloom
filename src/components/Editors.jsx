import { useEffect, useState } from 'react'
import { Trash2, Trophy, Plus, Mail, Phone } from 'lucide-react'
import { useStore, money, dayDiff, fmtDate } from '../store'
import { isoLocal, STAGE_INFO } from '../data'
import { useUI, copyText } from '../ui'
import { Modal, Field, inputCls, Avatar } from './ui'


/** Create or edit a deal. `target` = { id } to edit, { preset } to create. */
export function DealModal({ target, onClose }) {
  const { deals, companies, addDeal, updateDeal, removeDeal, team, me, stages } = useStore()
  const { toast } = useUI()
  const editing = target?.id ? deals.find((d) => d.id === target.id) : null
  const blank = () => ({ title: '', companyId: companies[0]?.id || '', value: '', stage: 'lead', owner: me.id,
    close: isoLocal(new Date(Date.now() + 14 * 864e5)), ...(target?.preset || {}) })
  const [f, setF] = useState(blank)
  const [confirm, setConfirm] = useState(false)
  useEffect(() => { if (target) { setF(editing ? { ...editing } : blank()); setConfirm(false) } }, [target]) // eslint-disable-line

  const save = (e) => {
    e.preventDefault(); if (!f.title.trim()) return
    const data = { ...f, title: f.title.trim(), value: Number(f.value) || 0 }
    if (editing) { updateDeal(editing.id, data); toast('Deal updated') } else { addDeal(data); toast('Deal pinned to pipeline') }
    onClose()
  }
  return (
    <Modal open={!!target} onClose={onClose} title={editing ? 'Edit deal' : 'New deal'}>
      <form onSubmit={save}>
        <Field label="Deal name"><input autoFocus={!editing} className={inputCls} value={f.title} onChange={(e) => setF({ ...f, title: e.target.value })} placeholder="Annual licence" required /></Field>
        <Field label="Company">
          <select className={inputCls} value={f.companyId} onChange={(e) => setF({ ...f, companyId: e.target.value })}>
            <option value="">No company</option>
            {companies.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
        </Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Value (₹)"><input type="number" inputMode="numeric" min="0" className={inputCls} value={f.value} onChange={(e) => setF({ ...f, value: e.target.value })} placeholder="25000" /></Field>
          <Field label="Close date"><input type="date" className={inputCls} value={f.close} onChange={(e) => setF({ ...f, close: e.target.value })} /></Field>
          <Field label="Owner"><select className={inputCls} value={f.owner} onChange={(e) => setF({ ...f, owner: e.target.value })}>{team.map((m) => <option key={m.id} value={m.id}>{m.name}{m.you ? ' (you)' : ''}</option>)}</select></Field>
          <Field label="Stage"><select className={inputCls} value={f.stage} onChange={(e) => setF({ ...f, stage: e.target.value })}>{stages.map((s) => <option key={s.id} value={s.id}>{s.label}</option>)}</select></Field>
        </div>
        <div className="mb-3 flex flex-wrap gap-1.5">
          {stages.map((s) => (
            <button type="button" key={s.id} onClick={() => setF({ ...f, stage: s.id })}
              className={`rounded-full px-2.5 py-1 text-[11px] font-semibold ${f.stage === s.id ? 'text-white' : 'cream-btn text-muted'}`}
              style={f.stage === s.id ? { background: s.color } : undefined}>{s.label}</button>
          ))}
        </div>
        <p data-stage-hint className="-mt-1 mb-3 rounded-lg bg-[#EFE6D6]/70 px-3 py-2 text-xs text-ink/80">
          <b>{stages.find((s) => s.id === f.stage)?.label}:</b> {STAGE_INFO[f.stage]?.hint}{' '}
          <span className="text-muted">({Math.round((STAGE_INFO[f.stage]?.prob || 0) * 100)}% chance to close)</span>
        </p>
        <button className="forest-btn w-full rounded-xl py-3 text-sm font-semibold text-white">{editing ? 'Save changes' : 'Pin to pipeline'}</button>
        {editing && (
          <div className="mt-3 flex gap-2">
            {editing.stage !== 'won' && (
              <button type="button" onClick={() => { updateDeal(editing.id, { ...f, value: Number(f.value) || 0, stage: 'won' }); toast('Marked as won 🎉'); onClose() }}
                className="gold-btn flex flex-1 items-center justify-center gap-1.5 rounded-xl py-2.5 text-sm font-semibold text-leather-800"><Trophy size={14} /> Mark won</button>
            )}
            {confirm
              ? <button type="button" onClick={() => { removeDeal(editing.id); toast('Deal deleted'); onClose() }} className="flex-1 rounded-xl bg-brick py-2.5 text-sm font-semibold text-white">Tap again to delete</button>
              : <button type="button" onClick={() => setConfirm(true)} className="cream-btn flex flex-1 items-center justify-center gap-1.5 rounded-xl py-2.5 text-sm text-brick"><Trash2 size={14} /> Delete</button>}
          </div>
        )}
      </form>
    </Modal>
  )
}

/** Company file: details, health/tier editing, its deals, contacts and tasks. */
export function CompanyModal({ id, onClose }) {
  const { companies, deals, contacts, tasks, updateCompany, removeCompany, stage } = useStore()
  const { openDeal, toast, go } = useUI()
  const c = companies.find((x) => x.id === id)
  const [confirm, setConfirm] = useState(false)
  useEffect(() => setConfirm(false), [id])
  if (!c) return <Modal open={false} onClose={onClose} />
  const cd = deals.filter((d) => d.companyId === id)
  const cp = contacts.filter((p) => p.companyId === id)
  const ct = tasks.filter((t) => t.companyId === id && !t.done)
  return (
    <Modal open={!!id} onClose={onClose} title={c.name} wide>
      <div className="-mt-3 mb-4 text-sm text-muted">{[c.industry, c.city].filter(Boolean).join(" · ")}</div>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Field label="Tier"><select className={inputCls} value={c.tier} onChange={(e) => updateCompany(id, { tier: e.target.value })}>{['Enterprise', 'Growth', 'Starter'].map((t) => <option key={t}>{t}</option>)}</select></Field>
        <Field label="Revenue (₹)"><input type="number" inputMode="numeric" className={inputCls} value={c.revenue} onChange={(e) => updateCompany(id, { revenue: Number(e.target.value) || 0 })} /></Field>
        <Field label={`Health · ${c.health}`}><input type="range" min="0" max="100" value={c.health} onChange={(e) => updateCompany(id, { health: Number(e.target.value) })} className="mt-2 w-full accent-[#3A6B52]" /></Field>
        <Field label="Industry"><input className={inputCls} value={c.industry} onChange={(e) => updateCompany(id, { industry: e.target.value })} /></Field>
      </div>

      <div className="mt-2 flex items-center justify-between">
        <div className="eyebrow">Deals ({cd.length})</div>
        <button onClick={() => openDeal(null, { companyId: id })} className="flex items-center gap-1 text-xs font-semibold text-forest-700"><Plus size={13} /> New deal</button>
      </div>
      <div className="mt-2 space-y-2">
        {cd.length === 0 && <p className="font-hand text-lg text-muted">No deals yet.</p>}
        {cd.map((d) => (
          <button key={d.id} onClick={() => openDeal(d.id)} className="inset-field flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left">
            <span className="h-2.5 w-2.5 rounded-full" style={{ background: stage(d.stage).color }} />
            <span className="min-w-0 flex-1 truncate text-sm font-medium">{d.title}</span>
            <span className="text-xs text-muted">{stage(d.stage).label}</span>
            <span className="font-serif">{money(d.value)}</span>
          </button>
        ))}
      </div>

      <div className="eyebrow mt-5">People ({cp.length})</div>
      <div className="mt-2 space-y-2">
        {cp.length === 0 && <p className="font-hand text-lg text-muted">No contacts yet. Add one from Contacts.</p>}
        {cp.map((p) => (
          <div key={p.id} className="inset-field flex items-center gap-3 rounded-xl px-3 py-2">
            <Avatar name={p.name} size={30} />
            <div className="min-w-0 flex-1"><div className="truncate text-sm font-medium">{p.name}</div><div className="truncate text-xs text-muted">{p.role} · {p.email}</div></div>
            <button onClick={async () => toast((await copyText(p.email)) ? 'Email copied' : p.email)} aria-label="Copy email" className="cream-btn grid h-9 w-9 place-items-center rounded-full"><Mail size={14} /></button>
            <button onClick={async () => toast((await copyText(p.phone)) ? 'Phone copied' : p.phone)} aria-label="Copy phone" className="cream-btn grid h-9 w-9 place-items-center rounded-full"><Phone size={14} /></button>
          </div>
        ))}
      </div>

      <div className="eyebrow mt-5">Open tasks ({ct.length})</div>
      <div className="mt-2 space-y-1">
        {ct.length === 0 && <p className="font-hand text-lg text-muted">Nothing pending.</p>}
        {ct.map((t) => (
          <button key={t.id} onClick={() => { onClose(); go('tasks') }} className="flex w-full items-center justify-between rounded-lg px-2 py-1.5 text-left hover:bg-gold-300/20">
            <span className="font-hand text-xl">{t.text}</span>
            <span className={`text-xs ${dayDiff(t.due) < 0 ? 'text-brick' : 'text-muted'}`}>{fmtDate(t.due)}</span>
          </button>
        ))}
      </div>

      <div className="mt-6 border-t border-dashed border-[#E3D7C4] pt-4">
        {confirm
          ? <button onClick={() => { removeCompany(id); toast('Company deleted'); onClose() }} className="w-full rounded-xl bg-brick py-2.5 text-sm font-semibold text-white">Tap again to delete (removes its deals & contacts too)</button>
          : <button onClick={() => setConfirm(true)} className="cream-btn flex w-full items-center justify-center gap-1.5 rounded-xl py-2.5 text-sm text-brick"><Trash2 size={14} /> Delete company</button>}
      </div>
    </Modal>
  )
}

export function Toast({ msg }) {
  return (
    <div aria-live="polite" className={`pointer-events-none fixed bottom-6 left-1/2 z-[60] -translate-x-1/2 transition-all duration-300 ${msg ? 'translate-y-0 opacity-100' : 'translate-y-4 opacity-0'}`}>
      <div className="leather rounded-full px-5 py-2.5 text-sm font-medium text-[#F3E6D3] shadow-xl">{msg}</div>
    </div>
  )
}

