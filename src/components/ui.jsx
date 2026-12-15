import { useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { X } from 'lucide-react'
import { initials } from '../store'

export const Paper = ({ className = '', children, hover = true, ...p }) => (
  <motion.div
    whileHover={hover ? { y: -3 } : undefined}
    transition={{ type: 'spring', stiffness: 300, damping: 22 }}
    className={`paper rounded-2xl ${className}`} {...p}
  >
    {children}
  </motion.div>
)

export function StatCard({ icon: Icon, label, value, sub, trend, delay = 0, children }) {
  return (
    <Paper
      initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay }}
      className="p-4 min-w-0"
    >
      <div className="flex items-center gap-2">
        <span className="inset-field grid h-7 w-7 place-items-center rounded-lg text-muted"><Icon size={14} /></span>
        <span className="eyebrow truncate">{label}</span>
      </div>
      <div className="mt-3 font-serif text-[26px] leading-none text-ink">{value}</div>
      <div className="mt-2 flex items-center gap-2 text-xs text-muted">
        {trend != null && (
          <span className={`shrink-0 whitespace-nowrap rounded-full px-1.5 py-0.5 text-[10px] font-semibold ${trend >= 0 ? 'bg-forest-500/15 text-forest-700' : 'bg-brick/15 text-brick'}`}>
            {trend >= 0 ? '▲' : '▼'} {Math.abs(trend)}%
          </span>
        )}
        <span className="truncate">{sub}</span>
      </div>
      {children}
    </Paper>
  )
}

const PRI = { high: 'bg-brick/15 text-brick', med: 'bg-gold-500/20 text-gold-700', low: 'bg-forest-500/15 text-forest-700' }
export const Priority = ({ p, onClick }) => (
  <button onClick={onClick} title="Click to change priority"
    className={`rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider ${PRI[p]}`}>
    {p === 'med' ? 'Medium' : p}
  </button>
)

export function Modal({ open, onClose, title, children, wide = false }) {
  // Close only when the press both starts and ends on the backdrop. This ignores the "ghost" click
  // a phone fires after the tap that opened the modal.
  const down = useRef(false)
  return (
    <AnimatePresence>
      {open && (
        <motion.div className="fixed inset-0 z-50 grid place-items-center bg-leather-800/40 p-4 backdrop-blur-[2px]"
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
          onPointerDown={(e) => { down.current = e.target === e.currentTarget }}
          onClick={(e) => { if (down.current && e.target === e.currentTarget) onClose(); down.current = false }}
          onKeyDown={(e) => e.key === 'Escape' && onClose()}>
          <motion.div
            initial={{ y: 30, scale: .96, opacity: 0 }} animate={{ y: 0, scale: 1, opacity: 1 }} exit={{ y: 20, opacity: 0 }}
            className={`paper max-h-[88vh] w-full overflow-y-auto rounded-2xl p-5 sm:p-6 ${wide ? 'max-w-2xl' : 'max-w-md'}`}>
            <div className="mb-4 flex items-center justify-between">
              <h3 className="min-w-0 truncate font-serif text-2xl">{title}</h3>
              <button onClick={onClose} aria-label="Close" className="cream-btn grid h-9 w-9 shrink-0 place-items-center rounded-full"><X size={15} /></button>
            </div>
            {children}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

export const Field = ({ label, children }) => (
  <label className="mb-3 block">
    <span className="eyebrow mb-1 block">{label}</span>
    {children}
  </label>
)
export const inputCls = 'inset-field w-full rounded-xl px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-gold-500/50'

export const PageTitle = ({ title, accent, role, sub, right, lead }) => (
  <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
    <div className="min-w-0">
      <div className="flex items-center gap-3">
        {lead}
        <div className="min-w-0">
          <h1 data-page-title className="font-serif text-[34px] leading-tight text-ink">
            {title} {accent && <em className="text-forest-500">{accent}</em>}
          </h1>
          {role !== undefined && <div data-page-role className="text-xs font-semibold uppercase tracking-[0.16em] text-muted">{role || 'No role added'}</div>}
        </div>
      </div>
      {sub && <p className="mt-1 text-sm text-muted">{sub}</p>}
    </div>
    <div className="flex flex-wrap items-center gap-2">{right}</div>
  </div>
)

export const Avatar = ({ name, size = 28 }) => {
  const ini = initials(name)
  return (
    <span style={{ width: size, height: size, fontSize: size * 0.38 }}
      className="grid shrink-0 place-items-center rounded-full bg-gradient-to-b from-forest-500 to-forest-700 font-semibold text-white shadow-inner ring-2 ring-white/70">
      {ini}
    </span>
  )
}
