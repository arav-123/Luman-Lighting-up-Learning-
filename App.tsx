import { useEffect, useMemo, useState, type ReactNode } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Area, AreaChart, Bar, BarChart, CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { Atom, BarChart3, Bell, BookOpen, Bot, Calculator, Check, Clock, Crown, Dna, FileText, FlaskConical, Flame, GraduationCap, Languages, LayoutDashboard, Menu, Moon, Play, Search, Send, Settings, Sparkles, Sun, Trophy, User, Users, X, type LucideIcon } from 'lucide-react'

type Page = 'dashboard' | 'learn' | 'social' | 'tutor' | 'courses' | 'exams' | 'quiz' | 'analytics' | 'settings' | 'profile' | 'subject'
type Hist = { s: string; score: number; total: number; xp: number }
type Msg = { r: 'me' | 'ai'; t: string }

const NAV: [Page, string, LucideIcon][] = [['dashboard', 'Dashboard', LayoutDashboard], ['learn', 'Learn', BookOpen], ['social', 'Social', Users], ['tutor', 'AI Tutor', Bot], ['courses', 'My Courses', GraduationCap], ['exams', 'Exam Hub', FileText], ['quiz', 'Quiz Hub', Trophy], ['analytics', 'Analytics', BarChart3], ['settings', 'Settings', Settings], ['profile', 'Profile', User]]
const S = [
  { id: 'math', name: 'Mathematics', icon: Calculator, topics: 12, sub: 48, done: 9, ch: ['Algebra', 'Geometry', 'Trigonometry', 'Calculus'], g: 'from-violet-600 to-indigo-800' },
  { id: 'phy', name: 'Physics', icon: Atom, topics: 10, sub: 40, done: 6, ch: ['Motion', 'Forces', 'Energy', 'Waves'], g: 'from-sky-600 to-blue-900' },
  { id: 'chem', name: 'Chemistry', icon: FlaskConical, topics: 11, sub: 44, done: 4, ch: ['Atoms', 'Bonding', 'Reactions', 'Organic'], g: 'from-emerald-600 to-teal-900' },
  { id: 'bio', name: 'Biology', icon: Dna, topics: 9, sub: 36, done: 7, ch: ['Cells', 'Genetics', 'Evolution', 'Ecology'], g: 'from-lime-600 to-green-900' },
  { id: 'eng', name: 'English', icon: BookOpen, topics: 8, sub: 32, done: 10, ch: ['Grammar', 'Writing', 'Literature', 'Speaking'], g: 'from-fuchsia-600 to-pink-900' },
  { id: 'spa', name: 'Spanish', icon: Languages, topics: 7, sub: 28, done: 3, ch: ['Basics', 'Verbs', 'Vocabulary', 'Conversation'], g: 'from-orange-500 to-red-800' }
]
const BANK: [string, string, string[], number][] = [
  ['math', 'What is the derivative of x²?', ['x', '2x', 'x²', '2'], 1], ['math', 'Solve: 3x + 6 = 15', ['x=2', 'x=3', 'x=5', 'x=7'], 1],
  ['phy', 'SI unit of force?', ['Joule', 'Watt', 'Newton', 'Pascal'], 2], ['phy', 'Speed of light is about…', ['3×10⁸ m/s', '3×10⁶ m/s', '3×10⁵ km/h', '340 m/s'], 0],
  ['chem', 'Chemical symbol for sodium?', ['So', 'Na', 'S', 'Sd'], 1], ['chem', 'pH of a neutral solution?', ['0', '7', '10', '14'], 1],
  ['bio', 'Powerhouse of the cell?', ['Nucleus', 'Ribosome', 'Mitochondria', 'Golgi'], 2], ['bio', 'DNA stands for…', ['Deoxyribonucleic acid', 'Dinitro acid', 'Dual nucleic acid', 'Dynamic acid'], 0],
  ['eng', 'Which word is a noun?', ['Quickly', 'Happiness', 'Run', 'Beautiful'], 1], ['eng', 'Past tense of "go"?', ['Goed', 'Gone', 'Went', 'Going'], 2],
  ['spa', '"Gracias" means…', ['Hello', 'Please', 'Thank you', 'Goodbye'], 2], ['spa', '"Libro" means…', ['Book', 'Free', 'Library', 'Pen'], 0]
]
const EX = [{ s: 'Mathematics', m: 88 }, { s: 'Physics', m: 76 }, { s: 'Chemistry', m: 69 }, { s: 'Biology', m: 91 }, { s: 'English', m: 84 }]
const WEEK = [{ d: 'Mon', h: 2.5 }, { d: 'Tue', h: 3 }, { d: 'Wed', h: 1.5 }, { d: 'Thu', h: 4 }, { d: 'Fri', h: 3.2 }, { d: 'Sat', h: 5 }, { d: 'Sun', h: 2 }]
const TREND = [{ w: 'W1', s: 62 }, { w: 'W2', s: 68 }, { w: 'W3', s: 74 }, { w: 'W4', s: 71 }, { w: 'W5', s: 82 }, { w: 'W6', s: 86 }]
const tip = { contentStyle: { background: 'var(--card)', border: '1px solid var(--line)', borderRadius: 12, color: 'var(--txt)' } }

const Card = ({ className = '', children }: { className?: string; children: ReactNode }) => <div className={`rounded-2xl border border-line bg-card p-5 ${className}`}>{children}</div>
const Prog = ({ v }: { v: number }) => <div className="h-2 overflow-hidden rounded-full bg-line"><motion.div className="h-full rounded-full bg-gradient-to-r from-violet-500 to-fuchsia-500" initial={{ width: 0 }} animate={{ width: `${v}%` }} /></div>
const Btn = ({ children, onClick, ghost }: { children: ReactNode; onClick?: () => void; ghost?: boolean }) => <button onClick={onClick} className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-medium transition ${ghost ? 'border border-line hover:bg-line/50' : 'bg-violet-600 text-white hover:bg-violet-500'}`}>{children}</button>
const H = ({ children, sub }: { children: ReactNode; sub?: string }) => <div className="mb-4"><h2 className="text-xl font-semibold">{children}</h2>{sub && <p className="text-sm text-mut">{sub}</p>}</div>

async function answer(q: string, subj: string, book: string): Promise<string> {
  const ep = import.meta.env.VITE_AI_ENDPOINT as string | undefined
  if (ep) { try { const r = await fetch(ep, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ message: q, subject: subj, textbook: book }) }); return (await r.json()).reply } catch { /* fall back to demo */ } }
  await new Promise(r => setTimeout(r, 700))
  const t = q.trim()
  if (/^[\d\s+\-*/().^]+$/.test(t)) { try { return `Step 1: Read the expression ${t}.\nStep 2: Apply order of operations (brackets, then × ÷, then + −).\nAnswer: ${Function(`"use strict";return (${t.replace(/\^/g, '**')})`)()}` } catch { /* ignore */ } }
  if (/summar/i.test(t)) return `Summary of your ${subj} topic (${book}):\n• Core idea: start from the definition, then the key formula or rule.\n• Common mistake: skipping units or signs.\n• Quick check: can you explain it in one sentence?`
  if (/quiz|practice|question/i.test(t)) return `Practice questions for ${subj}:\n1. State the main definition in your own words.\n2. Solve one worked example without notes.\n3. Explain where the concept is used in real life.`
  return `Here's a step-by-step explanation for "${t}" in ${subj}:\n1. Identify what is asked.\n2. Recall the relevant rule from ${book}.\n3. Apply it to a simple example.\n4. Check the result.\nConnect an AI endpoint (see README) for full answers.`
}

function Leaderboard({ xp, name }: { xp: number; name: string }) {
  const rows = [{ n: 'Priya Nair', x: 3120 }, { n: 'Rohan Mehta', x: 2890 }, { n: 'Sara Khan', x: 2610 }, { n: 'Liam Chen', x: 2200 }, { n: name, x: xp, me: true }].sort((a, b) => b.x - a.x)
  return <Card><H sub="This week">Leaderboard</H>{rows.map((r, i) => <div key={r.n} className={`mb-2 flex items-center justify-between rounded-xl px-3 py-2 ${'me' in r ? 'bg-violet-600/20' : ''}`}><span>{i + 1}. {r.n}</span><span className="text-sm text-mut">{r.x} XP</span></div>)}</Card>
}

function Quiz({ xp, name, hist, onDone }: { xp: number; name: string; hist: Hist[]; onDone: (h: Hist) => void }) {
  const [sub, setSub] = useState<string | null>(null)
  const [i, setI] = useState(0), [sc, setSc] = useState(0), [pick, setPick] = useState<number | null>(null), [t, setT] = useState(15), [end, setEnd] = useState(false)
  const qs = useMemo(() => sub === 'daily' ? BANK.filter((_, k) => k % 2 === 0) : BANK.filter(b => b[0] === sub), [sub])
  useEffect(() => { if (!sub || end || pick !== null) return; if (t <= 0) { setPick(-1); return } const id = setTimeout(() => setT(t - 1), 1000); return () => clearTimeout(id) }, [sub, end, pick, t])
  const reset = () => { setSub(null); setI(0); setSc(0); setPick(null); setT(15); setEnd(false) }
  const next = () => { if (i + 1 < qs.length) { setI(i + 1); setPick(null); setT(15) } else { setEnd(true); onDone({ s: sub === 'daily' ? 'Daily Mix' : S.find(x => x.id === sub)!.name, score: sc, total: qs.length, xp: sc * 20 }) } }
  if (sub && end) return <Card className="mx-auto max-w-md text-center"><Trophy className="mx-auto mb-3 text-violet-400" size={40} /><h3 className="text-2xl font-semibold">{sc} / {qs.length} correct</h3><p className="my-2 text-mut">You earned {sc * 20} XP</p><Btn onClick={reset}>Back to Quiz Hub</Btn></Card>
  if (sub) return <Card className="mx-auto max-w-xl"><div className="mb-4 flex justify-between text-sm text-mut"><span>Question {i + 1} of {qs.length}</span><span className={`flex items-center gap-1 ${t <= 5 ? 'text-red-400' : ''}`}><Clock size={14} />{t}s</span></div>
    <h3 className="mb-4 text-lg font-medium">{qs[i][1]}</h3>
    <div className="space-y-2">{qs[i][2].map((o, k) => { const ok = k === qs[i][3]; const cls = pick === null ? 'hover:bg-line/50' : ok ? 'border-emerald-500 bg-emerald-500/15' : pick === k ? 'border-red-500 bg-red-500/15' : 'opacity-60'; return <button key={o} onClick={() => { if (pick === null) { setPick(k); if (ok) setSc(s => s + 1) } }} className={`w-full rounded-xl border border-line px-4 py-3 text-left transition ${cls}`}>{o}</button> })}</div>
    {pick !== null && <div className="mt-4 flex items-center justify-between"><span className="text-sm">{pick === qs[i][3] ? 'Correct! +20 XP' : pick === -1 ? "Time's up." : `Not quite. Answer: ${qs[i][2][qs[i][3]]}`}</span><Btn onClick={next}>{i + 1 < qs.length ? 'Next question' : 'Finish quiz'}</Btn></div>}</Card>
  return <div className="grid gap-5 lg:grid-cols-3"><div className="space-y-5 lg:col-span-2">
    <Card><H sub="6 mixed questions, 15 seconds each">Daily quiz</H><Btn onClick={() => setSub('daily')}><Play size={16} />Start daily quiz</Btn></Card>
    <Card><H>Subject quizzes</H><div className="grid grid-cols-2 gap-3 sm:grid-cols-3">{S.map(s => <button key={s.id} onClick={() => setSub(s.id)} className="flex items-center gap-2 rounded-xl border border-line p-3 text-left hover:bg-line/50"><s.icon size={18} className="text-violet-400" />{s.name}</button>)}</div></Card>
    <Card><H>Quiz history</H>{hist.length === 0 ? <p className="text-sm text-mut">No quizzes yet. Start one above.</p> : hist.map((h, k) => <div key={k} className="flex justify-between border-b border-line py-2 text-sm last:border-0"><span>{h.s}</span><span className="text-mut">{h.score}/{h.total} · +{h.xp} XP</span></div>)}</Card></div>
    <div className="space-y-5"><Leaderboard xp={xp} name={name} /><Card><H>Achievements</H><div className="flex flex-wrap gap-2 text-sm">{[['7-day streak', true], ['First quiz', hist.length > 0], ['Perfect score', hist.some(h => h.score === h.total)]].map(([l, u]) => <span key={String(l)} className={`rounded-full px-3 py-1 ${u ? 'bg-violet-600 text-white' : 'border border-line text-mut'}`}>{String(l)}</span>)}</div></Card></div></div>
}

function Chat({ initial }: { initial: string }) {
  const first: Msg[] = [{ r: 'ai', t: "Hi! I'm your AI tutor. Ask about a chapter, paste a problem like 12*(4+3), or use a quick action." }]
  const [subj, setSubj] = useState(initial), [book, setBook] = useState('Standard Textbook'), [msgs, setMsgs] = useState<Msg[]>(first), [text, setText] = useState('')
  const [busy, setBusy] = useState(false), [und, setUnd] = useState(60), [past, setPast] = useState<{ t: string; m: Msg[] }[]>([])
  const name = S.find(s => s.id === subj)!.name
  const send = async (v = text) => { if (!v.trim() || busy) return; setText(''); setMsgs(m => [...m, { r: 'me', t: v }]); setBusy(true); const a = await answer(v, name, book); setMsgs(m => [...m, { r: 'ai', t: a }]); setBusy(false) }
  const fresh = () => { if (msgs.length > 1) setPast(p => [{ t: msgs[1].t.slice(0, 26), m: msgs }, ...p]); setMsgs(first) }
  return <div className="grid gap-5 lg:grid-cols-[220px_1fr]">
    <Card className="h-fit"><Btn onClick={fresh}><Sparkles size={16} />New session</Btn><p className="mb-2 mt-4 text-sm text-mut">Chat history</p>{past.length === 0 && <p className="text-xs text-mut">Past sessions appear here.</p>}{past.map((p, k) => <button key={k} onClick={() => setMsgs(p.m)} className="mb-1 block w-full truncate rounded-lg px-2 py-1 text-left text-sm hover:bg-line/50">{p.t}</button>)}
      <p className="mb-1 mt-4 text-sm text-mut">Understanding: {und}%</p><Prog v={und} /></Card>
    <Card className="flex h-[70vh] flex-col"><div className="mb-3 flex flex-wrap gap-2">
      <select value={subj} onChange={e => setSubj(e.target.value)} className="rounded-lg border border-line bg-card px-3 py-1.5 text-sm">{S.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}</select>
      <select value={book} onChange={e => setBook(e.target.value)} className="rounded-lg border border-line bg-card px-3 py-1.5 text-sm">{['Standard Textbook', 'Concise Guide', 'Exam Workbook'].map(b => <option key={b}>{b}</option>)}</select></div>
      <div className="flex-1 space-y-3 overflow-y-auto pr-1">{msgs.map((m, k) => <div key={k} className={`flex ${m.r === 'me' ? 'justify-end' : ''}`}><div className={`max-w-[85%] whitespace-pre-line rounded-2xl px-4 py-2 text-sm ${m.r === 'me' ? 'bg-violet-600 text-white' : 'bg-line/60'}`}>{m.t}{m.r === 'ai' && k === msgs.length - 1 && k > 0 && <div className="mt-2 flex gap-2"><button onClick={() => setUnd(u => Math.min(100, u + 5))} className="rounded-lg border border-line px-2 py-0.5 text-xs">Got it</button><button onClick={() => { setUnd(u => Math.max(0, u - 5)); send('Explain that more simply') }} className="rounded-lg border border-line px-2 py-0.5 text-xs">Still confused</button></div>}</div></div>)}{busy && <p className="text-sm text-mut">Thinking…</p>}</div>
      <div className="my-3 flex flex-wrap gap-2 text-xs">{['Summarize this chapter', 'Generate practice questions', 'Explain a difficult concept'].map(c => <button key={c} onClick={() => send(c)} className="rounded-full border border-line px-3 py-1 hover:bg-line/50">{c}</button>)}</div>
      <div className="flex gap-2"><input value={text} onChange={e => setText(e.target.value)} onKeyDown={e => e.key === 'Enter' && send()} placeholder={`Ask about ${name}…`} className="flex-1 rounded-xl border border-line bg-transparent px-4 py-2 text-sm" /><Btn onClick={() => send()}><Send size={16} />Send</Btn></div></Card></div>
}

export default function App() {
  const [page, setPage] = useState<Page>('dashboard'), [sid, setSid] = useState('math'), [dark, setDark] = useState(true), [open, setOpen] = useState(false)
  const [q, setQ] = useState(''), [tsid, setTsid] = useState('math'), [xp, setXp] = useState(2450), [pro, setPro] = useState(false), [name, setName] = useState('Aarav Sharma'), [goal, setGoal] = useState(3)
  const [notes, setNotes] = useState(['Physics quiz is ready', 'Chemistry exam on Friday', 'You hit a 7-day streak'] as string[]), [showN, setShowN] = useState(false), [emailOn, setEmailOn] = useState(true)
  const [done, setDone] = useState<Set<string>>(() => new Set(S.flatMap(s => Array.from({ length: s.done }, (_, i) => `${s.id}:${i}`))))
  const [last, setLast] = useState({ sid: 'phy', i: 6 }), [hist, setHist] = useState<Hist[]>([{ s: 'Biology', score: 4, total: 5, xp: 80 }])
  useEffect(() => { document.documentElement.classList.toggle('dark', dark) }, [dark])
  const pct = (id: string) => Math.round([...Array(12)].filter((_, i) => done.has(`${id}:${i}`)).length / 12 * 100)
  const go = (p: Page) => { setPage(p); setOpen(false) }
  const sub = S.find(s => s.id === sid)!
  const list = S.filter(s => s.name.toLowerCase().includes(q.toLowerCase()) && (page !== 'courses' || pct(s.id) > 0))
  const weak = [...EX].sort((a, b) => a.m - b.m).slice(0, 2)
  const lessonName = (s: typeof S[number], i: number) => `${s.ch[Math.floor(i / 3)]} – Part ${(i % 3) + 1}`
  const toggle = (i: number) => { const k = `${sid}:${i}`; setDone(d => { const n = new Set(d); if (n.has(k)) n.delete(k); else { n.add(k); setXp(x => x + 10); setLast({ sid, i }) } return n }) }
  const openSub = (id: string) => { setSid(id); setPage('subject') }

  const grid = () => list.length === 0 ? <p className="text-mut">No subjects match "{q}".</p> : <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">{list.map(s => <Card key={s.id} className="overflow-hidden !p-0 transition hover:-translate-y-1"><div className={`flex h-28 items-center justify-center bg-gradient-to-br ${s.g}`}><s.icon size={44} className="text-white/90" /></div><div className="p-5"><h3 className="font-semibold">{s.name}</h3><p className="mb-3 text-xs text-mut">{s.topics} topics · {s.sub} subtopics</p><div className="mb-1 flex justify-between text-xs"><span>Completion</span><span>{pct(s.id)}%</span></div><Prog v={pct(s.id)} /><div className="mt-4"><Btn onClick={() => openSub(s.id)}>Continue learning</Btn></div></div></Card>)}</div>

  const lastS = S.find(s => s.id === last.sid)!
  const body: Record<Page, ReactNode> = {
    dashboard: <div className="space-y-6">
      <div><h1 className="text-2xl font-semibold">Welcome back, {name.split(' ')[0]}</h1><p className="text-mut">You've studied 21 hours this week. Keep the streak going.</p></div>
      <Card className="bg-gradient-to-r from-violet-700/30 to-transparent"><H>Continue where you left off</H><div className="flex flex-wrap items-center justify-between gap-4"><div><p className="font-medium">{lastS.name}</p><p className="text-sm text-mut">Last completed: {lessonName(lastS, Math.max(0, last.i - 1))}<br />Current lesson: {lessonName(lastS, last.i)}</p></div><div className="w-48"><p className="mb-1 text-xs">{pct(lastS.id)}% complete</p><Prog v={pct(lastS.id)} /></div><Btn onClick={() => openSub(lastS.id)}><Play size={16} />Resume learning</Btn></div></Card>
      <div><H sub="Pick a subject to open its chapters">Your subjects</H>{grid()}</div>
      <Card><H sub="Based on your exam scores">AI study recommendations</H><div className="grid gap-4 md:grid-cols-3"><div><p className="mb-1 text-sm font-medium">Weak subjects</p>{weak.map(w => <p key={w.s} className="text-sm text-mut">{w.s} · {w.m}%</p>)}</div><div><p className="mb-1 text-sm font-medium">Revise next</p><p className="text-sm text-mut">{weak[0].s}: core formulas<br />{weak[1].s}: last chapter</p></div><div><p className="mb-1 text-sm font-medium">Study plan</p><p className="text-sm text-mut">Mon–Tue: {weak[0].s} (1h)<br />Wed–Thu: {weak[1].s} (1h)<br />Fri: practice quiz</p><div className="mt-2"><Btn ghost onClick={() => go('quiz')}>Take practice quiz</Btn></div></div></div></Card></div>,
    learn: <div><H sub="All subjects">Learn</H>{grid()}</div>,
    courses: <div><H sub="Courses you've started">My courses</H>{grid()}</div>,
    subject: <div className="space-y-5"><div className={`rounded-2xl bg-gradient-to-br ${sub.g} p-6 text-white`}><sub.icon size={32} /><h1 className="mt-2 text-2xl font-semibold">{sub.name}</h1><p className="mb-3 text-sm opacity-80">{pct(sub.id)}% complete · {sub.topics} topics</p><Prog v={pct(sub.id)} /></div>
      {sub.ch.map((c, ci) => <Card key={c}><h3 className="mb-3 font-medium">Chapter {ci + 1}: {c}</h3>{[0, 1, 2].map(j => { const i = ci * 3 + j, d = done.has(`${sid}:${i}`); return <div key={i} className="flex items-center justify-between border-b border-line py-2 last:border-0"><span className={d ? 'text-mut line-through' : ''}>{lessonName(sub, i)}</span><div className="flex gap-2"><Btn ghost onClick={() => { setTsid(sid); setPage('tutor') }}>Notes & AI</Btn><button onClick={() => toggle(i)} className={`flex h-8 w-8 items-center justify-center rounded-lg border ${d ? 'border-violet-500 bg-violet-600 text-white' : 'border-line'}`} aria-label="Mark complete"><Check size={16} /></button></div></div> })}</Card>)}</div>,
    quiz: <div><H sub="Earn XP and climb the leaderboard">Quiz hub</H><Quiz xp={xp} name={name} hist={hist} onDone={h => { setHist(x => [h, ...x]); setXp(x => x + h.xp) }} /></div>,
    exams: <div className="space-y-5"><H sub="Your performance this term">Exam hub</H><div className="grid gap-4 sm:grid-cols-3"><Card><p className="text-sm text-mut">Exams completed</p><p className="text-3xl font-semibold">14</p></Card><Card><p className="text-sm text-mut">Average score</p><p className="text-3xl font-semibold">{Math.round(EX.reduce((a, b) => a + b.m, 0) / EX.length)}%</p></Card><Card><p className="text-sm text-mut">Upcoming</p><p className="text-3xl font-semibold">3</p></Card></div>
      <div className="grid gap-5 lg:grid-cols-2"><Card><H>Subject-wise marks</H>{EX.map(e => <div key={e.s} className="mb-3"><div className="mb-1 flex justify-between text-sm"><span>{e.s}</span><span>{e.m}/100</span></div><Prog v={e.m} /></div>)}</Card>
        <div className="space-y-5"><Card><H>Upcoming examinations</H>{[['Chemistry', 'Fri, 12 Dec'], ['Physics', 'Tue, 16 Dec'], ['Mathematics', 'Fri, 19 Dec']].map(u => <div key={u[0]} className="flex justify-between border-b border-line py-2 text-sm last:border-0"><span>{u[0]}</span><span className="text-mut">{u[1]}</span></div>)}</Card>
          <Card><H>Exam history</H>{[['Biology', '91', 'Nov 28'], ['Mathematics', '88', 'Nov 20'], ['English', '84', 'Nov 12']].map(u => <div key={u[0]} className="flex justify-between border-b border-line py-2 text-sm last:border-0"><span>{u[0]}</span><span className="text-mut">{u[1]}% · {u[2]}</span></div>)}</Card></div></div></div>,
    analytics: <div className="space-y-5"><H sub="Last 7 days">Analytics</H><div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{[['Study hours', '21.2h'], ['Avg performance', '82%'], ['Overall progress', `${Math.round(S.reduce((a, s) => a + pct(s.id), 0) / S.length)}%`], ['Consistency', '6/7 days']].map(s => <Card key={s[0]}><p className="text-sm text-mut">{s[0]}</p><p className="text-2xl font-semibold">{s[1]}</p></Card>)}</div>
      <div className="grid gap-5 lg:grid-cols-2"><Card><H>Weekly study activity</H><ResponsiveContainer width="100%" height={220}><AreaChart data={WEEK}><CartesianGrid stroke="var(--line)" vertical={false} /><XAxis dataKey="d" stroke="var(--mut)" /><YAxis stroke="var(--mut)" /><Tooltip {...tip} /><Area dataKey="h" stroke="#8b5cf6" fill="#8b5cf6" fillOpacity={0.3} /></AreaChart></ResponsiveContainer></Card>
        <Card><H>Subject-wise performance</H><ResponsiveContainer width="100%" height={220}><BarChart data={EX}><CartesianGrid stroke="var(--line)" vertical={false} /><XAxis dataKey="s" stroke="var(--mut)" tick={{ fontSize: 11 }} /><YAxis stroke="var(--mut)" domain={[0, 100]} /><Tooltip {...tip} /><Bar dataKey="m" fill="#a78bfa" radius={[6, 6, 0, 0]} /></BarChart></ResponsiveContainer></Card>
        <Card><H>Quiz performance</H><ResponsiveContainer width="100%" height={220}><LineChart data={TREND}><CartesianGrid stroke="var(--line)" vertical={false} /><XAxis dataKey="w" stroke="var(--mut)" /><YAxis stroke="var(--mut)" domain={[50, 100]} /><Tooltip {...tip} /><Line dataKey="s" stroke="#d946ef" strokeWidth={2} /></LineChart></ResponsiveContainer></Card>
        <Card><H>Recent activity</H><table className="w-full text-sm"><tbody>{[['Completed lesson', 'Physics', 'Today'], ['Quiz 4/5', 'Biology', 'Yesterday'], ['Exam 88%', 'Mathematics', '2 days ago'], ['Study 2h', 'English', '3 days ago']].map(r => <tr key={r[0] + r[2]} className="border-b border-line last:border-0">{r.map((c, k) => <td key={k} className={`py-2 ${k > 0 ? 'text-mut' : ''}`}>{c}</td>)}</tr>)}</tbody></table></Card></div></div>,
    tutor: <div><H sub="Ask questions, get step-by-step help">AI tutor</H><Chat key={tsid} initial={tsid} /></div>,
    social: <div className="grid gap-5 lg:grid-cols-2"><Leaderboard xp={xp} name={name} /><Card><H>Study groups</H>{['Physics Problem Solvers', 'Spanish Practice', 'Exam Sprint Club'].map(g => <div key={g} className="flex items-center justify-between border-b border-line py-2 last:border-0"><span>{g}</span><Btn ghost>Join</Btn></div>)}</Card></div>,
    settings: <Card className="max-w-xl space-y-4"><H>Settings</H><label className="block text-sm">Display name<input value={name} onChange={e => setName(e.target.value)} className="mt-1 w-full rounded-xl border border-line bg-transparent px-3 py-2" /></label>
      <label className="block text-sm">Daily study goal: {goal}h<input type="range" min={1} max={8} value={goal} onChange={e => setGoal(+e.target.value)} className="w-full" /></label>
      <div className="flex items-center justify-between text-sm"><span>Dark mode</span><Btn ghost onClick={() => setDark(!dark)}>{dark ? 'On' : 'Off'}</Btn></div><div className="flex items-center justify-between text-sm"><span>Email reminders</span><Btn ghost onClick={() => setEmailOn(!emailOn)}>{emailOn ? 'On' : 'Off'}</Btn></div></Card>,
    profile: <Card className="max-w-xl"><div className="flex items-center gap-4"><div className="flex h-16 w-16 items-center justify-center rounded-full bg-violet-600 text-xl font-semibold text-white">{name[0]}</div><div><h2 className="text-xl font-semibold">{name}</h2><p className="text-sm text-mut">{pro ? 'Pro member' : 'Free plan'} · Grade 11</p></div></div><div className="mt-5 grid grid-cols-3 gap-3 text-center">{[['XP', xp], ['Quizzes', hist.length], ['Streak', '7d']].map(s => <div key={s[0]} className="rounded-xl bg-line/40 p-3"><p className="text-lg font-semibold">{s[1]}</p><p className="text-xs text-mut">{s[0]}</p></div>)}</div><div className="mt-4"><Btn ghost onClick={() => go('settings')}>Edit settings</Btn></div></Card>
  }

  const side = <nav className="flex h-full flex-col gap-1 p-4"><div className="mb-4 flex items-center gap-2 px-2 text-lg font-semibold"><span className="flex h-8 w-8 items-center justify-center rounded-lg bg-violet-600 text-white"><GraduationCap size={18} /></span>Lumen</div>
    {NAV.map(([p, l, Icon]) => <button key={p} onClick={() => go(p)} className={`flex items-center gap-3 rounded-xl px-3 py-2 text-sm transition ${page === p || (p === 'learn' && page === 'subject') ? 'bg-violet-600 text-white' : 'text-mut hover:bg-line/50 hover:text-txt'}`}><Icon size={18} />{l}</button>)}</nav>

  return <div className="min-h-screen">
    <aside className="fixed inset-y-0 left-0 hidden w-60 border-r border-line bg-card lg:block">{side}</aside>
    <AnimatePresence>{open && <><motion.div className="fixed inset-0 z-30 bg-black/60 lg:hidden" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setOpen(false)} /><motion.aside className="fixed inset-y-0 left-0 z-40 w-60 bg-card lg:hidden" initial={{ x: -240 }} animate={{ x: 0 }} exit={{ x: -240 }}>{side}</motion.aside></>}</AnimatePresence>
    <div className="lg:pl-60"><header className="sticky top-0 z-20 flex flex-wrap items-center gap-3 border-b border-line bg-bg/80 px-4 py-3 backdrop-blur">
      <button className="lg:hidden" onClick={() => setOpen(true)} aria-label="Open menu"><Menu /></button>
      <div className="relative min-w-[160px] flex-1 sm:max-w-sm"><Search size={16} className="absolute left-3 top-2.5 text-mut" /><input value={q} onChange={e => { setQ(e.target.value); if (!['dashboard', 'learn', 'courses'].includes(page)) setPage('learn') }} placeholder="Search subjects…" className="w-full rounded-xl border border-line bg-card py-2 pl-9 pr-3 text-sm" /></div>
      <div className="ml-auto flex items-center gap-3"><span className="hidden items-center gap-1 text-sm sm:flex"><Flame size={16} className="text-orange-400" />7</span>
        <div className="hidden w-28 sm:block"><p className="text-xs text-mut">{xp} XP</p><Prog v={(xp % 1000) / 10} /></div>
        <button onClick={() => setPro(true)} className="flex items-center gap-1 rounded-xl bg-gradient-to-r from-violet-600 to-fuchsia-600 px-3 py-1.5 text-sm font-medium text-white"><Crown size={14} />{pro ? 'Pro' : 'Go Pro'}</button>
        <div className="relative"><button onClick={() => setShowN(!showN)} aria-label="Notifications" className="relative"><Bell size={20} />{notes.length > 0 && <span className="absolute -right-1 -top-1 h-2 w-2 rounded-full bg-fuchsia-500" />}</button>
          {showN && <div className="absolute right-0 mt-3 w-64 rounded-xl border border-line bg-card p-3 text-sm shadow-xl">{notes.length === 0 ? <p className="text-mut">You're all caught up.</p> : notes.map(n => <p key={n} className="border-b border-line py-2 last:border-0">{n}</p>)}{notes.length > 0 && <button onClick={() => setNotes([])} className="mt-2 flex items-center gap-1 text-xs text-violet-400"><X size={12} />Clear all</button>}</div>}</div>
        <button onClick={() => setDark(!dark)} aria-label="Toggle theme">{dark ? <Sun size={20} /> : <Moon size={20} />}</button>
        <button onClick={() => go('profile')} className="flex h-9 w-9 items-center justify-center rounded-full bg-violet-600 text-sm font-semibold text-white" aria-label="Profile">{name[0]}</button></div></header>
      <main className="p-4 sm:p-6"><AnimatePresence mode="wait"><motion.div key={page + sid} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.18 }}>{body[page]}</motion.div></AnimatePresence></main></div></div>
}
