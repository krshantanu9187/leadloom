import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Plus, Briefcase, Scale, CalendarClock, Trophy } from 'lucide-react'
import { useUI } from '../ui'
import { STAGE_INFO } from '../data'
import { useStore, money, dayDiff, initials, plural } from '../store'
import { StatCard, PageTitle, Avatar } from '../components/ui'

const PROB = Object.fromEntries(Object.entries(STAGE_INFO).map(([k, v]) => [k, v.prob]))

function DealCard({ d, company, owner, onDown, onTap, ghost, dragging, pressing }) {
  const dd = dayDiff(d.close)
  return (
    <div onPointerDown={onDown} onClick={onTap} data-deal={d.id} onContextMenu={(e) => e.preventDefault()}
      style={{ WebkitTouchCallout: 'none', WebkitUserSelect: 'none' }}
      className={`paper group relative cursor-grab select-none rounded-lg p-3 pt-4 transition-transform active:cursor-grabbing ${ghost ? 'rotate-[3deg] shadow-2xl' : ''} ${dragging ? 'opacity-30' : ''} ${pressing ? 'scale-[1.04]' : ''}`}>
      <span className="absolute left-1/2 top-1 h-3 w-3 -translate-x-1/2 rounded-full bg-gradient-to-br from-[#E86D5A] to-[#9C2F1E] shadow-[0_2px_2px_rgba(0,0,0,.35)]" />
      <div className="text-[13px] font-semibold leading-tight text-ink">{d.title}</div>
      <div className="mt-0.5 truncate text-[11px] text-muted">{company?.name}</div>
      <div className="mt-2.5 flex items-end justify-between">
        <span className="font-serif text-[17px]">{money(d.value)}</span>
        <span className={`text-[10px] ${dd < 0 && d.stage !== 'won' ? 'text-brick' : 'text-muted'}`}>
          {d.stage === 'won' ? 'won ✓' : dd < 0 ? `${-dd}d late` : dd === 0 ? 'today' : `${dd}d`}
        </span>
      </div>
      <div className="mt-2 flex items-center justify-between">
        <span className="rounded-full bg-[#EFE6D6] px-1.5 py-0.5 text-[9px] font-semibold text-muted">{Math.round(PROB[d.stage] * 100)}%</span>
        <span className="grid h-5 w-5 place-items-center rounded-full bg-gradient-to-b from-forest-500 to-forest-700 text-[8px] font-bold text-white" title={owner?.name || 'Unassigned'}>{owner ? initials(owner.name) : '?'}</span>
      </div>
    </div>
  )
}

export default function Pipeline({ openNewDeal, setPage }) {
  const { deals, company, moveDeal, team, member, stages, stage } = useStore()
  const { openDeal, toast } = useUI()
  const [ownerRaw, setOwner] = useState('all')
  const [drag, setDrag] = useState(null)
  const [over, setOver] = useState(null)
  const [pressing, setPressing] = useState(null)
  const press = useRef(null)
  const justDragged = useRef(false)

  const owner = ownerRaw !== 'all' && !team.some((m) => m.id === ownerRaw) ? 'all' : ownerRaw
  const list = deals.filter((d) => owner === 'all' || d.owner === owner)
  const open = list.filter((d) => d.stage !== 'won')
  const openV = open.reduce((a, d) => a + d.value, 0)
  const weighted = open.reduce((a, d) => a + d.value * PROB[d.stage], 0)
  const month = open.filter((d) => dayDiff(d.close) <= 30)
  const wonV = list.filter((d) => d.stage === 'won').reduce((a, d) => a + d.value, 0)

  // Active drag: follow the pointer, block page scrolling (touch), drop on the stage under the finger.
  useEffect(() => {
    if (!drag) return
    const stageAt = (x, y) => document.elementFromPoint(x, y)?.closest('[data-stage]')?.dataset.stage
    const move = (e) => { setDrag((s) => s && { ...s, x: e.clientX, y: e.clientY }); setOver(stageAt(e.clientX, e.clientY) || null) }
    const up = (e) => {
      const st = stageAt(e.clientX, e.clientY)
      const d = deals.find((x) => x.id === drag.id)
      if (st && d && st !== d.stage) { moveDeal(drag.id, st); toast(`Moved to ${stage(st).label}`) }
      setDrag(null); setOver(null)
      setTimeout(() => { justDragged.current = false }, 300)
    }
    const block = (e) => e.preventDefault()
    window.addEventListener('pointermove', move); window.addEventListener('pointerup', up); window.addEventListener('pointercancel', up)
    window.addEventListener('touchmove', block, { passive: false })
    return () => {
      window.removeEventListener('pointermove', move); window.removeEventListener('pointerup', up); window.removeEventListener('pointercancel', up)
      window.removeEventListener('touchmove', block)
    }
  }, [drag?.id]) // eslint-disable-line react-hooks/exhaustive-deps

  // Pointer down on a card: tap = open editor; mouse-move > 5px = drag; touch long-press (350ms) = drag.
  const start = (d) => (e) => {
    if (e.button !== 0) return
    const el = e.currentTarget, r = el.getBoundingClientRect(), touch = e.pointerType !== 'mouse'
    const p = { id: d.id, sx: e.clientX, sy: e.clientY, x: e.clientX, y: e.clientY, ox: e.clientX - r.left, oy: e.clientY - r.top, w: r.width, done: false }
    press.current = p
    const begin = () => { if (p.done) return; p.done = true; justDragged.current = true; cleanup(); setPressing(null); setDrag({ id: p.id, x: p.x, y: p.y, ox: p.ox, oy: p.oy, w: p.w }); try { navigator.vibrate?.(15) } catch { /* ignore */ } }
    const timer = touch ? setTimeout(begin, 350) : null
    if (touch) setPressing(d.id)
    const mv = (ev) => {
      p.x = ev.clientX; p.y = ev.clientY
      const dist = Math.hypot(ev.clientX - p.sx, ev.clientY - p.sy)
      if (!touch && dist > 5) begin()
      if (touch && dist > 10 && !p.done) { p.done = true; cleanup(); setPressing(null) } // finger is scrolling
    }
    // a plain tap ends here; the editor opens from the card's click event (see DealCard onClick)
    const upFn = () => { if (!p.done) { p.done = true; cleanup(); setPressing(null) } }
    const cancel = () => { if (!p.done) { p.done = true; cleanup(); setPressing(null) } }
    function cleanup() { clearTimeout(timer); window.removeEventListener('pointermove', mv); window.removeEventListener('pointerup', upFn); window.removeEventListener('pointercancel', cancel) }
    window.addEventListener('pointermove', mv); window.addEventListener('pointerup', upFn); window.addEventListener('pointercancel', cancel)
  }
  const dragged = drag && deals.find((d) => d.id === drag.id)

  return (
    <div>
      <PageTitle {...(owner === 'all' ? { title: 'Sales', accent: 'pipeline' }
          : { title: member(owner)?.name || 'Member', role: member(owner)?.role || '', lead: <Avatar name={member(owner)?.name || '?'} size={46} /> })}
        sub={`${plural(open.length, 'open deal')} · ${money(openV)} · tap a card to edit, drag (long-press on phone) to move`}
        right={<>
          <div className="inset-field flex max-w-full flex-wrap rounded-xl p-1 text-xs">
            {['all', ...team.map((m) => m.id)].map((o) => (
              <button key={o} onClick={() => setOwner(o)} className={`rounded-lg px-2.5 py-1 ${owner === o ? 'cream-btn font-semibold' : 'text-muted'}`}>
                {o === 'all' ? 'Everyone' : member(o)?.name}
              </button>
            ))}
            <button onClick={() => setPage('prefs')} title="Manage team" className="rounded-lg px-2 py-1 text-muted hover:text-ink">+ Team</button>
          </div>
          <button onClick={openNewDeal} className="forest-btn flex items-center gap-1.5 rounded-xl px-4 py-2 text-sm font-medium text-white"><Plus size={15} /> New deal</button>
        </>} />

      <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
        <StatCard icon={Briefcase} label="Open pipeline" value={money(openV)} sub={plural(open.length, 'deal')} />
        <StatCard icon={Scale} label="Weighted forecast" value={money(weighted)} sub="by stage probability" />
        <StatCard icon={CalendarClock} label="Closing in 30 days" value={month.length} sub={money(month.reduce((a, d) => a + d.value, 0))} />
        <StatCard icon={Trophy} label="Closed won" value={money(wonV)} sub={`${plural(list.filter((d) => d.stage === 'won').length, 'deal')} won`} />
      </div>

      <div className="wood-frame mt-5 rounded-[18px] p-3">
        <div className="cork overflow-x-auto rounded-xl p-3">
          <div className="grid min-w-[980px] grid-cols-5 gap-3">
            {stages.map((s) => {
              const items = list.filter((d) => d.stage === s.id)
              return (
                <div key={s.id} data-stage={s.id}
                  className={`min-h-[420px] rounded-xl p-2 transition-colors ${over === s.id ? 'bg-white/25 ring-2 ring-white/60' : 'bg-black/[.04]'}`}>
                  <div className="paper mb-3 flex items-center justify-between rounded-md px-2.5 py-1.5">
                    <span className="flex items-center gap-1.5 text-xs font-semibold"><i className="h-2 w-2 rounded-full" style={{ background: s.color }} />{s.label}</span>
                    <span className="text-[10px] text-muted">{items.length} · {money(items.reduce((a, d) => a + d.value, 0))}</span>
                  </div>
                  <div className="space-y-3">
                    {items.length === 0 && <div className="grid h-24 place-items-center rounded-lg border-2 border-dashed border-white/50 font-hand text-xl text-white/80">Drop deals here</div>}
                    <AnimatePresence>
                      {items.map((d) => (
                        <motion.div key={d.id} layout initial={{ opacity: 0, scale: .9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: .9 }}>
                          <DealCard d={d} company={company(d.companyId)} owner={member(d.owner)} onDown={start(d)} dragging={drag?.id === d.id} pressing={pressing === d.id}
                            onTap={() => { if (!justDragged.current) openDeal(d.id) }} />
                        </motion.div>
                      ))}
                    </AnimatePresence>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </div>

      {dragged && (
        <div className="pointer-events-none fixed z-50" style={{ left: drag.x - drag.ox, top: drag.y - drag.oy, width: drag.w }}>
          <DealCard d={dragged} company={company(dragged.companyId)} owner={member(dragged.owner)} ghost />
        </div>
      )}
    </div>
  )
}
