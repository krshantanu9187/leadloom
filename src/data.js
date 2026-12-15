// Seed data. Everything is editable in the app and persisted to localStorage.
const p2 = (n) => String(n).padStart(2, '0')
export const isoLocal = (t) => `${t.getFullYear()}-${p2(t.getMonth() + 1)}-${p2(t.getDate())}`
const d = (offset) => { const t = new Date(); t.setDate(t.getDate() + offset); return isoLocal(t) }

export const STAGES = [
  { id: 'lead', label: 'Lead', color: '#B9A58A' },
  { id: 'qualified', label: 'Qualified', color: '#7FA28A' },
  { id: 'proposal', label: 'Proposal', color: '#D4A548' },
  { id: 'negotiation', label: 'Negotiation', color: '#C8794E' },
  { id: 'won', label: 'Closed won', color: '#3A6B52' },
]

// What each stage means (shown in the deal form) and how likely a deal there is to close
export const STAGE_INFO = {
  lead: { prob: .1, hint: 'New interest. You have just started talking.' },
  qualified: { prob: .3, hint: 'Real need and budget confirmed. Worth pursuing.' },
  proposal: { prob: .5, hint: 'You have sent a quote or proposal.' },
  negotiation: { prob: .75, hint: 'Discussing price and terms. Close to a yes.' },
  won: { prob: 1, hint: 'Deal signed. Counts towards your revenue and quota.' },
}

export const companies = [
  { id: 'c1', name: 'Meridian Trust', industry: 'Finance', city: 'Boston, MA', tier: 'Enterprise', health: 83, revenue: 312000 },
  { id: 'c2', name: 'Northwind Freight', industry: 'Logistics', city: 'Chicago, IL', tier: 'Enterprise', health: 72, revenue: 264000 },
  { id: 'c3', name: 'Redwood Robotics', industry: 'Robotics', city: 'San Jose, CA', tier: 'Enterprise', health: 76, revenue: 227400 },
  { id: 'c4', name: 'Tidewater Energy', industry: 'Energy', city: 'Houston, TX', tier: 'Enterprise', health: 81, revenue: 204300 },
  { id: 'c5', name: 'Halcyon Labs', industry: 'Biotech', city: 'Cambridge, MA', tier: 'Growth', health: 64, revenue: 156000 },
  { id: 'c6', name: 'Silverleaf Hotels', industry: 'Hospitality', city: 'Austin, TX', tier: 'Growth', health: 58, revenue: 132500 },
  { id: 'c7', name: 'Brightwater Health', industry: 'Healthcare', city: 'Denver, CO', tier: 'Growth', health: 47, revenue: 118000 },
  { id: 'c8', name: 'Vantage Foods', industry: 'Retail', city: 'Portland, OR', tier: 'Growth', health: 69, revenue: 97400 },
  { id: 'c9', name: 'Green Delivery', industry: 'Logistics', city: 'Seattle, WA', tier: 'Starter', health: 88, revenue: 64000 },
  { id: 'c10', name: 'Oakline Studio', industry: 'Design', city: 'Brooklyn, NY', tier: 'Starter', health: 41, revenue: 38200 },
  { id: 'c11', name: 'Pinecrest Schools', industry: 'Education', city: 'Raleigh, NC', tier: 'Starter', health: 74, revenue: 52800 },
  { id: 'c12', name: 'Cobalt Analytics', industry: 'Software', city: 'Toronto, ON', tier: 'Growth', health: 79, revenue: 141000 },
]

export const deals = [
  { id: 'd1', title: 'Treasury suite rollout', companyId: 'c1', value: 105400, stage: 'negotiation', owner: 'SH', close: d(6) },
  { id: 'd2', title: 'Fleet tracking pilot', companyId: 'c2', value: 48200, stage: 'proposal', owner: 'JM', close: d(12) },
  { id: 'd3', title: 'Warehouse automation', companyId: 'c3', value: 88600, stage: 'qualified', owner: 'SH', close: d(21) },
  { id: 'd4', title: 'Grid analytics renewal', companyId: 'c4', value: 61900, stage: 'won', owner: 'CH', close: d(-3) },
  { id: 'd5', title: 'Lab data platform', companyId: 'c5', value: 54100, stage: 'lead', owner: 'JM', close: d(30) },
  { id: 'd6', title: 'Guest CRM upgrade', companyId: 'c6', value: 36800, stage: 'proposal', owner: 'SH', close: d(9) },
  { id: 'd7', title: 'Patient portal', companyId: 'c7', value: 72300, stage: 'lead', owner: 'CH', close: d(35) },
  { id: 'd8', title: 'POS integration', companyId: 'c8', value: 29400, stage: 'qualified', owner: 'SH', close: d(18) },
  { id: 'd9', title: 'Route optimiser', companyId: 'c9', value: 18900, stage: 'won', owner: 'SH', close: d(-8) },
  { id: 'd10', title: 'Brand portal', companyId: 'c10', value: 12500, stage: 'lead', owner: 'JM', close: d(26) },
  { id: 'd11', title: 'Campus licences', companyId: 'c11', value: 24700, stage: 'negotiation', owner: 'CH', close: d(4) },
  { id: 'd12', title: 'BI seat expansion', companyId: 'c12', value: 46300, stage: 'won', owner: 'SH', close: d(-12) },
  { id: 'd13', title: 'Cold-chain sensors', companyId: 'c2', value: 39800, stage: 'lead', owner: 'SH', close: d(40) },
]

export const tasks = [
  { id: 't1', text: 'Re-scope follow-up for Oakline', due: d(-2), priority: 'high', done: false, companyId: 'c10' },
  { id: 't2', text: 'Send redlined MSA back to Meridian', due: d(-1), priority: 'high', done: false, companyId: 'c1' },
  { id: 't3', text: 'Call Caleb about final sign-off', due: d(0), priority: 'med', done: false, companyId: 'c11' },
  { id: 't4', text: 'Book scope workshop with Redwood', due: d(0), priority: 'med', done: false, companyId: 'c3' },
  { id: 't5', text: 'Follow up on pricing for Halcyon', due: d(0), priority: 'low', done: true, companyId: 'c5' },
  { id: 't6', text: 'Security questionnaire for Brightwater', due: d(1), priority: 'med', done: false, companyId: 'c7' },
  { id: 't7', text: 'Demo prep for Northwind fleet pilot', due: d(1), priority: 'high', done: false, companyId: 'c2' },
  { id: 't8', text: 'Discovery call with Green Delivery', due: d(4), priority: 'low', done: false, companyId: 'c9' },
  { id: 't9', text: 'Quarterly review deck', due: d(5), priority: 'med', done: false, companyId: null },
]

export const contacts = [
  { id: 'p1', name: 'Julian Mercer', role: 'CFO', companyId: 'c1', email: 'julian@meridian.co', phone: '+1 617 555 0142', last: '2 days ago' },
  { id: 'p2', name: 'Caleb Hughes', role: 'Head of IT', companyId: 'c11', email: 'caleb@pinecrest.edu', phone: '+1 919 555 0110', last: 'Today' },
  { id: 'p3', name: 'Priya Natarajan', role: 'VP Operations', companyId: 'c2', email: 'priya@northwind.io', phone: '+1 312 555 0178', last: 'Yesterday' },
  { id: 'p4', name: 'Marcus Bell', role: 'CTO', companyId: 'c3', email: 'marcus@redwood.ai', phone: '+1 408 555 0191', last: '4 days ago' },
  { id: 'p5', name: 'Elena Ruiz', role: 'Procurement', companyId: 'c4', email: 'elena@tidewater.com', phone: '+1 713 555 0133', last: '1 week ago' },
  { id: 'p6', name: 'Noah Kim', role: 'Founder', companyId: 'c10', email: 'noah@oakline.studio', phone: '+1 718 555 0165', last: '3 weeks ago' },
  { id: 'p7', name: 'Grace Okafor', role: 'COO', companyId: 'c9', email: 'grace@greendelivery.co', phone: '+1 206 555 0104', last: 'Today' },
]

export const inbox = [
  { id: 'm1', from: 'Julian Mercer', subject: 'Redlines on the MSA', preview: 'Attached our comments on sections 4 and 9, mostly liability caps…', time: '9:42 AM', unread: true },
  { id: 'm2', from: 'Grace Okafor', subject: 'Excited to get started', preview: 'Team loved the route demo. Can we do a discovery call next week?', time: '8:15 AM', unread: true },
  { id: 'm3', from: 'Priya Natarajan', subject: 'Pilot scope', preview: 'We would like to start with 40 trucks in the Midwest region…', time: 'Yesterday', unread: false },
  { id: 'm4', from: 'Noah Kim', subject: 'Re: Brand portal', preview: 'Budget is tight this quarter, could we revisit pricing tiers?', time: 'Mon', unread: false },
]

// Won revenue (in thousands of ₹) for the 5 months before this one; the current month is live.
export const history = [58, 71, 64, 82, 90]

export const QUOTA = 220000

export const team = [
  { id: 'SH', name: 'Shaan', role: 'Sales Director', you: true },
  { id: 'JM', name: 'Julian', role: 'Account Executive' },
  { id: 'CH', name: 'Caleb', role: 'Account Executive' },
]
