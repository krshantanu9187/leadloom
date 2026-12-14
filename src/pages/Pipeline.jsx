import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Plus, Briefcase, Scale, CalendarClock, Trophy, Trash2 } from 'lucide-react'
import { useStore, money, dayDiff } from '../store'
import { STAGES } from '../data'
import { StatCard, PageTitle } from '../components/ui'

const PROB = { lead: .1, qualified: .3, proposal: .5, negotiation: .75, won: 1 }
const OWNERS = { AH: 'Amelia', JM: 'Julian', CH: 'Caleb' }

function DealCard({ d, company, onDown, ghost, dragging, onDelete }) {
  const dd = dayDiff(d.close)
  return (
    <div onPointerDown={onDown} data-deal={d.id}
      className={`paper group relative cursor-grab touch-none select-none rounded-lg p-3 pt-4 active:cursor-grabbing ${ghost ? 'rotate-[3deg] shadow-2xl' : ''} ${dragging ? 'opacity-30' : ''}`}>
      <span className="absolute left-1/2 top-1 h-3 w-3 -translate-x-1/2 rounded-full bg-gradient-to-br from-[#E86D5A] to-[#9C2F1E] shadow-[0_2px_2px_rgba(0,0,0,.35)]" />
      {!ghost && onDelete && (
        <button onPointerDown={(e) => e.stopPropagation()} onClick={onDelete} title="Remove deal"
          className="absolute right-1.5 top-1.5 hidden rounded p-1 text-muted hover:text-brick group-hover:block"><Trash2 size={12} /></button>
      )}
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
        <span className="grid h-5 w-5 place-items-center rounded-full bg-gradient-to-b from-forest-500 to-forest-700 text-[8px] font-bold text-white">{d.owner}</span>
      </div>
    </div>
  )
}

export default function Pipeline({ openNewDeal }) {
  const { deals, company, moveDeal, removeDeal } = useStore()
  const [owner, setOwner] = useState('all')
  const [drag, setDrag] = useState(null)
  const [over, setOver] = useState(null)

  const list = deals.filter((d) => owner === 'all' || d.owner === owner)
  const open = list.filter((d) => d.stage !== 'won')
  const openV = open.reduce((a, d) => a + d.value, 0)
  const weighted = open.reduce((a, d) => a + d.value * PROB[d.stage], 0)
  const month = open.filter((d) => dayDiff(d.close) <= 30)
  const wonV = list.filter((d) => d.stage === 'won').reduce((a, d) => a + d.value, 0)

  useEffect(() => {
    if (!drag) return
    const stageAt = (x, y) => document.elementFromPoint(x, y)?.closest('[data-stage]')?.dataset.stage
    const move = (e) => { setDrag((s) => s && { ...s, x: e.clientX, y: e.clientY }); setOver(stageAt(e.clientX, e.clientY) || null) }
    const up = (e) => {
      const st = stageAt(e.clientX, e.clientY)
      if (st) moveDeal(drag.id, st)
      setDrag(null); setOver(null)
    }
    window.addEventListener('pointermove', move); window.addEventListener('pointerup', up)
    return () => { window.removeEventListener('pointermove', move); window.removeEventListener('pointerup', up) }
  }, [drag?.id]) // eslint-disable-line react-hooks/exhaustive-deps

  const start = (d) => (e) => {
    if (e.button !== 0) return
    const r = e.currentTarget.getBoundingClientRect()
    setDrag({ id: d.id, x: e.clientX, y: e.clientY, ox: e.clientX - r.left, oy: e.clientY - r.top, w: r.width })
  }
  const dragged = drag && deals.find((d) => d.id === drag.id)

  return (
    <div>
      <PageTitle title="Sales" accent="pipeline" sub={`${open.length} open deals · ${money(openV)} · drag cards between stages`}
        right={<>
          <div className="inset-field flex rounded-xl p-1 text-xs">
            {['all', 'AH', 'JM', 'CH'].map((o) => (
              <button key={o} onClick={() => setOwner(o)} className={`rounded-lg px-2.5 py-1 ${owner === o ? 'cream-btn font-semibold' : 'text-muted'}`}>
                {o === 'all' ? 'Everyone' : OWNERS[o]}
              </button>
            ))}
          </div>
          <button onClick={openNewDeal} className="forest-btn flex items-center gap-1.5 rounded-xl px-4 py-2 text-sm font-medium text-white"><Plus size={15} /> New deal</button>
        </>} />

      <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
        <StatCard icon={Briefcase} label="Open pipeline" value={money(openV)} sub={`${open.length} deals`} />
        <StatCard icon={Scale} label="Weighted forecast" value={money(weighted)} sub="by stage probability" />
        <StatCard icon={CalendarClock} label="Closing in 30 days" value={month.length} sub={money(month.reduce((a, d) => a + d.value, 0))} />
        <StatCard icon={Trophy} label="Closed won" value={money(wonV)} trend={9.6} sub="this quarter" />
      </div>

      <div className="wood-frame mt-5 rounded-[18px] p-3">
        <div className="cork overflow-x-auto rounded-xl p-3">
          <div className="grid min-w-[980px] grid-cols-5 gap-3">
            {STAGES.map((s) => {
              const items = list.filter((d) => d.stage === s.id)
              return (
                <div key={s.id} data-stage={s.id}
                  className={`min-h-[420px] rounded-xl p-2 transition-colors ${over === s.id ? 'bg-white/25 ring-2 ring-white/60' : 'bg-black/[.04]'}`}>
                  <div className="paper mb-3 flex items-center justify-between rounded-md px-2.5 py-1.5">
                    <span className="flex items-center gap-1.5 text-xs font-semibold"><i className="h-2 w-2 rounded-full" style={{ background: s.color }} />{s.label}</span>
                    <span className="text-[10px] text-muted">{items.length} · {money(items.reduce((a, d) => a + d.value, 0))}</span>
                  </div>
                  <div className="space-y-3">
                    <AnimatePresence>
                      {items.map((d) => (
                        <motion.div key={d.id} layout initial={{ opacity: 0, scale: .9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: .9 }}>
                          <DealCard d={d} company={company(d.companyId)} onDown={start(d)} dragging={drag?.id === d.id} onDelete={() => removeDeal(d.id)} />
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
          <DealCard d={dragged} company={company(dragged.companyId)} ghost />
        </div>
      )}
    </div>
  )
}
