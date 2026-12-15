import { motion } from 'framer-motion'
import { IndianRupee, Briefcase, TrendingUp, Activity, ArrowUpRight } from 'lucide-react'
import { useStore, money, dayDiff } from '../store'
import { revenue, QUOTA, STAGES } from '../data'
import { Paper, StatCard, PageTitle } from '../components/ui'
import { useUI } from '../ui'

const greet = () => { const h = new Date().getHours(); return h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening' }
const NOTE = ['#FBE58C', '#CFE6B8', '#F7C9C0', '#C9DDF0']

function Spark({ seed }) {
  const pts = Array.from({ length: 9 }, (_, i) => 16 - Math.abs(Math.sin(seed * 3 + i * 0.9)) * 12 - i * 0.6)
  return (
    <svg viewBox="0 0 80 20" className="mt-3 h-6 w-full">
      <polyline fill="none" stroke="#8B7B6B" strokeWidth="1.3" points={pts.map((y, i) => `${i * 10},${y}`).join(' ')} />
    </svg>
  )
}

function RevenueChart() {
  const W = 520, H = 170, P = 28
  const max = 190, x = (i) => P + (i * (W - P * 2)) / (revenue.length - 1), y = (v) => H - P - (v / max) * (H - P * 2)
  const line = (k) => revenue.map((r, i) => `${i ? 'L' : 'M'}${x(i)},${y(r[k])}`).join(' ')
  const area = line('actual') + ` L${x(revenue.length - 1)},${H - P} L${x(0)},${H - P} Z`
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full">
      <defs>
        <linearGradient id="ar" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#3A6B52" stopOpacity=".28" /><stop offset="1" stopColor="#3A6B52" stopOpacity="0" /></linearGradient>
      </defs>
      {[0, 50, 100, 150].map((v) => (
        <g key={v}><line x1={P} x2={W - P} y1={y(v)} y2={y(v)} stroke="#D9CCB8" strokeDasharray="3 4" />
          <text x={4} y={y(v) + 3} fontSize="9" fill="#8B7B6B">{v}k</text></g>
      ))}
      <motion.path d={area} fill="url(#ar)" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: .6 }} />
      <motion.path d={line('target')} fill="none" stroke="#D4A548" strokeWidth="2" strokeDasharray="5 5"
        initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 1.2 }} />
      <motion.path d={line('actual')} fill="none" stroke="#2A4F3C" strokeWidth="2.6" strokeLinecap="round"
        initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 1.4 }} />
      {revenue.map((r, i) => (
        <g key={r.m}>
          <circle cx={x(i)} cy={y(r.actual)} r="3.5" fill="#FBF7EF" stroke="#2A4F3C" strokeWidth="2" />
          <text x={x(i)} y={H - 8} fontSize="10" textAnchor="middle" fill="#8B7B6B">{r.m}</text>
        </g>
      ))}
    </svg>
  )
}

function Gauge({ pct }) {
  const a = -120 + (240 * Math.min(pct, 100)) / 100
  const ticks = Array.from({ length: 25 }, (_, i) => -120 + i * 10)
  return (
    <svg viewBox="0 0 200 186" className="mx-auto mt-2 w-full max-w-[230px]">
      <defs>
        <radialGradient id="dial" cx=".5" cy=".4"><stop offset="0" stopColor="#FFFDF8" /><stop offset="1" stopColor="#E6DCCB" /></radialGradient>
        <linearGradient id="bezel" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#F4E7C8" /><stop offset=".5" stopColor="#B9924A" /><stop offset="1" stopColor="#7A5A22" /></linearGradient>
      </defs>
      <circle cx="100" cy="100" r="78" fill="url(#bezel)" />
      <circle cx="100" cy="100" r="70" fill="url(#dial)" stroke="#C8B79C" />
      {ticks.map((t, i) => {
        const r1 = i % 4 === 0 ? 54 : 59, rad = ((t - 90) * Math.PI) / 180
        return <line key={t} x1={100 + Math.cos(rad) * r1} y1={100 + Math.sin(rad) * r1} x2={100 + Math.cos(rad) * 64} y2={100 + Math.sin(rad) * 64}
          stroke={t > 60 ? '#B5452F' : '#6B5A4A'} strokeWidth={i % 4 === 0 ? 2 : 1} />
      })}
      <text x="100" y="128" textAnchor="middle" fontFamily="Playfair Display" fontSize="18" fill="#3B2A20">{pct}%</text>
      <text x="100" y="141" textAnchor="middle" fontSize="7" letterSpacing="1.5" fill="#8B7B6B">OF QUOTA</text>
      <motion.g initial={{ rotate: -120 }} animate={{ rotate: a }} transition={{ type: 'spring', stiffness: 40, damping: 8, delay: .4 }}
        style={{ originX: '100px', originY: '100px' }}>
        <polygon points="97,100 103,100 100,44" fill="#B5452F" />
      </motion.g>
      <circle cx="100" cy="100" r="7" fill="url(#bezel)" stroke="#6B4E1E" />
    </svg>
  )
}

export default function Dashboard({ setPage }) {
  const { deals, tasks, company } = useStore()
  const { openDeal } = useUI()
  const open = deals.filter((d) => d.stage !== 'won')
  const won = deals.filter((d) => d.stage === 'won')
  const wonV = won.reduce((a, d) => a + d.value, 0)
  const openV = open.reduce((a, d) => a + d.value, 0)
  const closing = open.filter((d) => dayDiff(d.close) <= 7).sort((a, b) => a.close.localeCompare(b.close))
  const due = tasks.filter((t) => !t.done && dayDiff(t.due) <= 0)
  const winRate = Math.round((won.length / deals.length) * 100)
  const top = [...open].sort((a, b) => b.value - a.value)[0]

  const notes = [
    { t: `${closing.length} deals to close`, b: closing.slice(0, 2).map((d) => company(d.companyId)?.name).join(' & ') + ' this week', go: 'pipeline' },
    { t: 'Green Delivery', b: 'Kick-off went great, send the onboarding pack', go: 'companies' },
    { t: `${due.length} tasks slipping`, b: due[0] ? due[0].text : 'All clear!', go: 'tasks' },
    { t: `${money(top?.value || 0)} in play`, b: top ? `${top.title} is the biggest open deal` : '', go: 'pipeline' },
  ]

  return (
    <div>
      <PageTitle title={greet() + ','} accent="Shaan" sub={`${open.length} open deals · ${money(openV)} in pipeline · ${due.length} tasks need attention`}
        right={<button onClick={() => setPage('pipeline')} className="forest-btn rounded-xl px-4 py-2 text-sm font-medium text-white">View pipeline</button>} />

      <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
        {notes.map((n, i) => (
          <motion.button key={i} onClick={() => setPage(n.go)}
            initial={{ opacity: 0, y: -20, rotate: 0 }} animate={{ opacity: 1, y: 0, rotate: [-1.5, 1, -0.6, 1.4][i] }}
            whileHover={{ rotate: 0, y: -4, scale: 1.02 }} transition={{ delay: i * .08, type: 'spring', stiffness: 200, damping: 16 }}
            style={{ background: NOTE[i] }} className="note-shadow relative rounded-sm p-4 pt-5 text-left">
            <span className="absolute left-1/2 top-0 h-3 w-14 -translate-x-1/2 -translate-y-1/2 rotate-[-3deg] bg-white/50 shadow-sm" />
            <div className="font-hand text-[22px] leading-6 text-ink">{n.t}</div>
            <div className="mt-1 font-hand text-[17px] leading-5 text-ink/75">{n.b}</div>
          </motion.button>
        ))}
      </div>

      <div className="mt-5 grid grid-cols-2 gap-4 xl:grid-cols-4">
        <StatCard icon={IndianRupee} label="Revenue won" value={money(wonV)} trend={12.4} sub="vs last quarter" delay={.1}><Spark seed={1} /></StatCard>
        <StatCard icon={Briefcase} label="Open pipeline" value={money(openV)} trend={8.1} sub={`${open.length} deals`} delay={.15}><Spark seed={2} /></StatCard>
        <StatCard icon={TrendingUp} label="Win rate" value={winRate + '%'} trend={3.2} sub="last 90 days" delay={.2}><Spark seed={3} /></StatCard>
        <StatCard icon={Activity} label="Avg deal size" value={money(deals.reduce((a, d) => a + d.value, 0) / deals.length)} trend={-1.8} sub="per account" delay={.25}><Spark seed={4} /></StatCard>
      </div>

      <div className="mt-5 grid gap-4 xl:grid-cols-[1fr_300px]">
        <Paper hover={false} className="p-5">
          <div className="flex items-center justify-between">
            <div>
              <div className="font-serif text-lg">Revenue vs target</div>
              <div className="text-xs text-muted">Last 6 months, in thousands</div>
            </div>
            <div className="flex gap-3 text-[11px] text-muted">
              <span className="flex items-center gap-1"><i className="h-0.5 w-4 bg-forest-700" /> Actual</span>
              <span className="flex items-center gap-1"><i className="h-0.5 w-4 border-t-2 border-dashed border-gold-500" /> Target</span>
            </div>
          </div>
          <RevenueChart />
        </Paper>
        <Paper hover={false} className="p-5">
          <div className="font-serif text-lg">Your quota</div>
          <div className="text-xs text-muted">{money(wonV)} of {money(QUOTA)} this quarter</div>
          <Gauge pct={Math.round((wonV / QUOTA) * 100)} />
        </Paper>
      </div>

      <div className="mt-5 grid gap-4 xl:grid-cols-2">
        <Paper hover={false} className="p-5">
          <div className="mb-3 flex items-center justify-between">
            <div className="font-serif text-lg">Closing soon</div>
            <button onClick={() => setPage('pipeline')} className="flex items-center gap-1 text-xs text-forest-700">Pipeline <ArrowUpRight size={12} /></button>
          </div>
          {closing.length === 0 && <p className="font-hand text-xl text-muted">Nothing closing this week.</p>}
          {closing.map((d) => {
            const st = STAGES.find((s) => s.id === d.stage)
            return (
              <button key={d.id} onClick={() => openDeal(d.id)} className="flex w-full items-center gap-3 border-b border-dashed border-[#DCCFBC] py-2.5 text-left last:border-0 hover:bg-gold-300/10">
                <span className="h-2.5 w-2.5 rounded-full" style={{ background: st.color }} />
                <div className="min-w-0 flex-1">
                  <div className="truncate text-sm font-medium">{d.title}</div>
                  <div className="text-xs text-muted">{company(d.companyId)?.name} · {st.label}</div>
                </div>
                <div className="text-right">
                  <div className="font-serif">{money(d.value)}</div>
                  <div className="text-[10px] text-muted">{dayDiff(d.close) <= 0 ? 'today' : `in ${dayDiff(d.close)}d`}</div>
                </div>
              </button>
            )
          })}
        </Paper>
        <Paper hover={false} className="p-5">
          <div className="mb-3 flex items-center justify-between">
            <div className="font-serif text-lg">Pipeline by stage</div>
            <span className="text-xs text-muted">{money(deals.reduce((a, d) => a + d.value, 0))} total</span>
          </div>
          {STAGES.map((s) => {
            const v = deals.filter((d) => d.stage === s.id).reduce((a, d) => a + d.value, 0)
            const max = Math.max(...STAGES.map((x) => deals.filter((d) => d.stage === x.id).reduce((a, d) => a + d.value, 0)))
            return (
              <button key={s.id} onClick={() => setPage('pipeline')} className="mb-3 block w-full text-left">
                <div className="mb-1 flex justify-between text-xs"><span>{s.label}</span><span className="text-muted">{money(v)}</span></div>
                <div className="inset-field h-2.5 overflow-hidden rounded-full">
                  <motion.div className="h-full rounded-full" style={{ background: s.color }} initial={{ width: 0 }} animate={{ width: (v / max) * 100 + '%' }} transition={{ duration: .9 }} />
                </div>
              </button>
            )
          })}
        </Paper>
      </div>
    </div>
  )
}
