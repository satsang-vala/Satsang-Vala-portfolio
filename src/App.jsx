import { lazy, Suspense, useEffect, useState } from 'react'
import { AnimatePresence, MotionConfig, motion, useMotionValue, useMotionValueEvent, useScroll, useSpring, useTransform } from 'framer-motion'
import Lenis from 'lenis'
import { ArrowDownToLine, ArrowUpRight, Mail, Menu, X } from 'lucide-react'
import { EMAIL, GITHUB, LINKEDIN, LEETCODE, skills, projects, education, certifications, experience } from './data.js'
import { GithubIcon, LinkedinIcon, LeetcodeIcon } from './icons.jsx'

const Scene = lazy(() => import('./Scene.jsx'))
const resumeHref = `${import.meta.env.BASE_URL}resume.pdf`
const navItems = ['About', 'Skills', 'Projects', 'Education', 'Certifications', 'Experience', 'Contact']
const stages = ['Raw, noisy data', 'A pattern found', 'A neural network', 'Embeddings and answers']
const display = 'font-display font-bold leading-[.98] tracking-tight'
const wrap = 'mx-auto max-w-7xl px-5 sm:px-8'

function Preloader({ onDone }) {
  const [n, setN] = useState(0)
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { onDone(); return }
    let v = 0
    const id = setInterval(() => { v = Math.min(100, v + 4 + Math.random() * 6); setN(Math.round(v)); if (v >= 100) { clearInterval(id); setTimeout(onDone, 250) } }, 50)
    return () => clearInterval(id)
  }, [])
  return (
    <motion.div exit={{ y: '-100%' }} transition={{ duration: 0.9, ease: [0.7, 0, 0.2, 1] }} className="fixed inset-0 z-[90] flex items-end justify-between bg-bg p-6 sm:p-10">
      <p className="font-serif text-2xl italic text-sky">Satsang Vala</p>
      <p className="font-display text-7xl font-bold tabular-nums sm:text-9xl" aria-label="Loading">{n}</p>
    </motion.div>
  )
}

function Cursor() {
  const x = useMotionValue(-100), y = useMotionValue(-100)
  const sx = useSpring(x, { stiffness: 420, damping: 38 }), sy = useSpring(y, { stiffness: 420, damping: 38 })
  const [t, setT] = useState(null)
  useEffect(() => {
    if (!window.matchMedia('(pointer: fine)').matches) return
    const mv = (e) => { x.set(e.clientX); y.set(e.clientY); const el = e.target.closest?.('a,button,[data-cursor]'); setT(el ? el.dataset.cursor || '' : null) }
    window.addEventListener('pointermove', mv)
    return () => window.removeEventListener('pointermove', mv)
  }, [])
  const size = t === null ? 10 : t ? 84 : 44
  return (
    <motion.div aria-hidden style={{ x: sx, y: sy }} className="pointer-events-none fixed left-0 top-0 z-[80] hidden [@media(pointer:fine)]:block">
      <motion.div animate={{ width: size, height: size }} transition={{ duration: 0.25 }} className="-translate-x-1/2 -translate-y-1/2 grid place-items-center rounded-full border border-ink/70 text-xs text-ink">{t}</motion.div>
    </motion.div>
  )
}

function Stage() {
  const [k, setK] = useState(0)
  useEffect(() => { const h = (e) => setK(e.detail); window.addEventListener('stage', h); return () => window.removeEventListener('stage', h) }, [])
  const { scrollYProgress } = useScroll()
  const bar = useSpring(scrollYProgress, { stiffness: 120, damping: 28 })
  return (
    <>
      <motion.div aria-hidden style={{ scaleX: bar }} className="pointer-events-none fixed inset-x-0 top-0 z-[60] h-[2px] origin-left bg-sky" />
      <div aria-hidden className="pointer-events-none fixed bottom-6 right-6 z-20 hidden items-center gap-4 md:flex">
        <p className="text-right text-xs leading-relaxed text-mute"><span className="text-sky">{k + 1} / 4</span><br />{stages[k]}</p>
        <div className="relative flex flex-col items-center gap-3">
          <span className="absolute inset-y-1 w-px bg-line" />
          {stages.map((_, i) => <span key={i} className={`relative h-2 w-2 rounded-full border transition-all duration-500 ${i === k ? 'scale-150 border-amber bg-amber' : i < k ? 'border-sky bg-sky' : 'border-line bg-bg'}`} />)}
        </div>
      </div>
    </>
  )
}

function Backdrop() {
  const { scrollYProgress } = useScroll()
  const dim = useTransform(scrollYProgress, [0, 0.08], [0, 0.55])
  return (
    <>
      <div className="fixed inset-0 z-0" role="img" aria-label="Interactive 3D particle field: noisy data points that line up around a best-fit plane, then form a neural network and clusters as you scroll. Points move away from your cursor.">
        <Suspense fallback={null}><Scene /></Suspense>
      </div>
      <div aria-hidden className="orb orb-a" />
      <motion.div style={{ opacity: dim }} className="pointer-events-none fixed inset-0 z-0 bg-bg" />
    </>
  )
}

function Nav() {
  const [open, setOpen] = useState(false)
  const [current, setCurrent] = useState('')
  const [hidden, setHidden] = useState(false)
  const [solid, setSolid] = useState(false)
  const { scrollY } = useScroll()
  useMotionValueEvent(scrollY, 'change', (y) => {
    setHidden(y > scrollY.getPrevious() && y > 160 && !open)
    setSolid(y > 40)
  })
  useEffect(() => {
    const io = new IntersectionObserver((es) => es.forEach((e) => e.isIntersecting && setCurrent(e.target.id)), { rootMargin: '-45% 0px -50% 0px' })
    navItems.forEach((n) => { const el = document.getElementById(n.toLowerCase()); el && io.observe(el) })
    return () => io.disconnect()
  }, [])
  return (
    <header className="fixed inset-x-0 top-0 z-50">
      <motion.div animate={{ y: hidden ? '-110%' : 0 }} transition={{ duration: 0.4, ease: [0.2, 0.7, 0.2, 1] }} className={`transition-colors duration-300 ${solid ? 'border-b border-line/60 bg-bg/90' : ''}`}>
      <nav aria-label="Primary" className={`${wrap} flex h-20 items-center justify-between`}>
        <a href="#top" className="font-serif text-2xl italic">Satsang Vala</a>
        <ul className="hidden items-center gap-7 text-sm text-mute lg:flex">
          {navItems.map((n) => (
            <li key={n}><a href={`#${n.toLowerCase()}`} aria-current={current === n.toLowerCase() ? 'true' : undefined} className={`transition-colors hover:text-ink ${current === n.toLowerCase() ? 'text-ink' : ''}`}>{n}</a></li>
          ))}
        </ul>
        <div className="flex items-center gap-2">
          <a href={resumeHref} download className="btn hidden border border-line bg-bg/80 hover:border-sky hover:text-sky sm:inline-flex !py-2">Resume</a>
          <button className="rounded-full p-2 lg:hidden" aria-label={open ? 'Close menu' : 'Open menu'} aria-expanded={open} onClick={() => setOpen(!open)}>{open ? <X size={24} /> : <Menu size={24} />}</button>
        </div>
      </nav>
      </motion.div>
      <AnimatePresence>
        {open && (
          <motion.ul initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 -z-10 flex flex-col justify-center gap-2 bg-bg px-8 lg:hidden">
            {navItems.map((n) => <li key={n}><a onClick={() => setOpen(false)} href={`#${n.toLowerCase()}`} className={`${display} block py-1 text-5xl`}>{n}</a></li>)}
            <li><a href={resumeHref} download className="block pt-4 text-lg text-sky">Download resume</a></li>
          </motion.ul>
        )}
      </AnimatePresence>
    </header>
  )
}

function Hero({ ready }) {
  const line = { hidden: { y: '110%' }, show: { y: 0, transition: { duration: 1, ease: [0.2, 0.7, 0.2, 1] } } }
  const fade = { hidden: { opacity: 0, y: 16 }, show: { opacity: 1, y: 0, transition: { duration: 0.8 } } }
  return (
    <section id="top" className="relative flex min-h-[100svh] items-end pb-14 pt-28">
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-bg via-transparent to-transparent" />
      <motion.div initial="hidden" animate={ready ? 'show' : 'hidden'} transition={{ staggerChildren: 0.14 }} className={`${wrap} pointer-events-none relative w-full`}>
        <motion.p variants={fade} className="mb-6 text-sm text-sky">Entry-level Data Scientist, growing toward AI/ML engineering</motion.p>
        <h1 className={`${display} text-[clamp(3.4rem,13vw,12rem)] !leading-[.9] tracking-tighter`}>
          <span className="block overflow-hidden pb-[.06em]"><motion.span variants={line} className="block">Satsang Vala</motion.span></span>
          <span className="it block overflow-hidden pb-[.1em] text-[clamp(2rem,6.4vw,5.6rem)] !leading-none"><motion.span variants={line} className="block">turning data into answers.</motion.span></span>
        </h1>
        <div className="mt-8 grid gap-8 md:grid-cols-2 md:items-end">
          <motion.p variants={fade} className="max-w-md text-lg leading-relaxed text-mute">Computer Engineering graduate from Vsitr Kadi. I build practical projects in Python and SQL, from a housing price model to a RAG system that answers questions about course videos.</motion.p>
          <motion.div variants={fade} className="pointer-events-auto flex flex-wrap gap-3 md:justify-start">
            <a href="#projects" className="btn bg-ink text-bg hover:bg-sky">View projects <ArrowUpRight size={18} /></a>
            <a href={resumeHref} download className="btn border border-line bg-bg/80 hover:border-sky hover:text-sky"><ArrowDownToLine size={18} /> Download resume</a>
          </motion.div>
        </div>
      </motion.div>
    </section>
  )
}

function Marquee() {
  const items = skills.flatMap((g) => g.items)
  return (
    <div className="overflow-hidden border-y border-line/70 bg-bg/75 py-6" aria-hidden="true">
      <div className="marquee flex w-max gap-14 whitespace-nowrap font-display text-4xl text-mute sm:text-5xl">
        {[...items, ...items].map((s, i) => <span key={i} className={i % 2 ? 'it' : ''}>{s}</span>)}
      </div>
    </div>
  )
}

function Section({ id, n, label, title, children }) {
  return (
    <section id={id} className={`${wrap} py-24 md:py-36`}>
      <p className="mb-6 text-sm text-mute">{n} / {label}</p>
      <motion.h2 initial={{ opacity: 0, y: 40 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.4 }} transition={{ duration: 0.8, ease: [0.2, 0.7, 0.2, 1] }} className={`${display} mb-14 max-w-4xl text-[clamp(2.4rem,6vw,5.5rem)]`}>{title}</motion.h2>
      <motion.div initial={{ opacity: 0, y: 40 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.1 }} transition={{ duration: 0.8, delay: 0.1, ease: [0.2, 0.7, 0.2, 1] }}>{children}</motion.div>
    </section>
  )
}

function About() {
  const facts = [['Education', 'B.E. in Computer Engineering, Vsitr Kadi'], ['Looking for', 'Entry-level Data Scientist roles'], ['Long term', 'AI/ML Engineer'], ['Also interested in', 'Data analytics and data engineering']]
  return (
    <Section id="about" n="02" label="About" title={<>I like questions that <span className="it">data can answer.</span></>}>
      <div className="max-w-2xl space-y-5 text-xl leading-relaxed text-ink/90">
        <p>I studied Computer Engineering at Vsitr Kadi and found my direction in data. Python and SQL got me started, and machine learning and AI keep giving me new things to build.</p>
        <p>I learn by building. Courses give me the vocabulary, and projects show me what I have not understood yet. When something breaks, I shrink the problem, change one thing at a time and check the result.</p>
      </div>
      <dl className="mt-14 grid gap-px overflow-hidden rounded-2xl border border-line bg-line sm:grid-cols-2 lg:grid-cols-4">
        {facts.map(([k, v]) => <div key={k} className="bg-bg/85 p-6"><dt className="text-sm text-mute">{k}</dt><dd className="mt-2 font-medium">{v}</dd></div>)}
      </dl>
    </Section>
  )
}

function Skills() {
  return (
    <Section id="skills" n="03" label="Skills" title={<>The tools I <span className="it">work with.</span></>}>
      {skills.map((g) => (
        <div key={g.group} className="grid gap-4 border-t border-line py-8 last:border-b md:grid-cols-12">
          <h3 className="font-display text-2xl font-bold md:col-span-4">{g.group}</h3>
          <ul className="flex flex-wrap gap-2 md:col-span-8">{g.items.map((i) => <li key={i} className="chip transition-colors hover:border-sky hover:text-sky">{i}</li>)}</ul>
        </div>
      ))}
    </Section>
  )
}

function Tilt({ children }) {
  const x = useMotionValue(0), y = useMotionValue(0)
  const rx = useSpring(useTransform(y, [-0.5, 0.5], [4, -4]), { stiffness: 150, damping: 18 })
  const ry = useSpring(useTransform(x, [-0.5, 0.5], [-5, 5]), { stiffness: 150, damping: 18 })
  const move = (e) => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const r = e.currentTarget.getBoundingClientRect()
    x.set((e.clientX - r.left) / r.width - 0.5); y.set((e.clientY - r.top) / r.height - 0.5)
  }
  const glow = useTransform([x, y], ([a, b]) => `radial-gradient(500px circle at ${(a + 0.5) * 100}% ${(b + 0.5) * 100}%, rgba(143,162,255,0.16), transparent 60%)`)
  return (
    <motion.div style={{ rotateX: rx, rotateY: ry, transformPerspective: 1200 }} onPointerMove={move} onPointerLeave={() => { x.set(0); y.set(0) }} className="relative">
      {children}
      <motion.div aria-hidden style={{ background: glow }} className="pointer-events-none absolute inset-0 rounded-[2rem]" />
    </motion.div>
  )
}

function Pipeline({ steps }) {
  return (
    <ol className="rounded-2xl border border-line bg-bg/60 p-5 sm:p-6" aria-label="Project pipeline">
      {steps.map(([name, note], i) => (
        <li key={name} className="relative flex gap-4 pb-5 last:pb-0">
          {i < steps.length - 1 && <span aria-hidden className="flow absolute left-[7px] top-5 h-full w-px" />}
          <span aria-hidden className={`relative mt-1.5 h-[15px] w-[15px] shrink-0 rounded-full border-2 ${i === steps.length - 1 ? 'border-amber bg-amber/30' : 'border-sky bg-bg'}`} />
          <div><p className="font-medium">{name}</p><p className="text-sm text-mute">{note}</p></div>
        </li>
      ))}
    </ol>
  )
}

function Projects() {
  return (
    <Section id="projects" n="04" label="Selected work" title={<>Things I have <span className="it">built.</span></>}>
      <div className="space-y-8">
        {projects.map((p, i) => (
          <Tilt key={p.title}>
            <article className="grid gap-10 rounded-[2rem] border border-line bg-panel/90 p-6 sm:p-10 lg:grid-cols-5">
              <div className="lg:col-span-3">
                <p className="mb-4 text-sm text-mute">{String(i + 1).padStart(2, '0')} / {String(projects.length).padStart(2, '0')}</p>
                <h3 className={`${display} text-3xl sm:text-5xl`}>{p.title}</h3>
                <p className="mt-5 max-w-xl text-lg leading-relaxed text-ink/90">{p.summary}</p>
                <ul className="mt-5 list-disc space-y-1.5 pl-5 text-mute marker:text-sky">{p.features.map((f) => <li key={f}>{f}</li>)}</ul>
                <ul className="mt-6 flex flex-wrap gap-2" aria-label="Technologies">{p.stack.map((s) => <li key={s} className="chip">{s}</li>)}</ul>
                <div className="mt-8 flex flex-wrap gap-3">
                  <a data-cursor="Open" href={p.repo} target="_blank" rel="noopener noreferrer" className="btn bg-ink text-bg hover:bg-sky"><GithubIcon width={18} height={18} /> View repository</a>
                  {p.demo && <a data-cursor="Open" href={p.demo} target="_blank" rel="noopener noreferrer" className="btn border border-line hover:border-sky hover:text-sky">Live demo <ArrowUpRight size={18} /></a>}
                </div>
              </div>
              <div className="lg:col-span-2"><Pipeline steps={p.pipeline} /></div>
            </article>
          </Tilt>
        ))}
      </div>
    </Section>
  )
}

function Education() {
  return (
    <Section id="education" n="05" label="Education" title={<>Where I <span className="it">studied.</span></>}>
      <ol className="relative space-y-10 border-l border-line pl-8">
        {[...education].reverse().map((e) => (
          <li key={e.title} className="relative">
            <span aria-hidden className="absolute -left-[37px] top-3 h-2.5 w-2.5 rounded-full bg-sky" />
            <h3 className={`${display} text-2xl sm:text-4xl`}>{e.detail}</h3>
            <p className="mt-1 text-lg text-mute">{e.title}</p>
          </li>
        ))}
      </ol>
    </Section>
  )
}

function Certifications() {
  return (
    <Section id="certifications" n="06" label="Certifications" title={<>Courses and <span className="it">certifications.</span></>}>
      <ul>
        {certifications.map((c) => (
          <li key={c.title + c.org} className="flex flex-wrap items-baseline justify-between gap-2 border-t border-line py-6 transition-colors last:border-b hover:text-sky">
            <h3 className="font-display text-xl font-bold sm:text-3xl">{c.title}</h3>
            <p className="text-mute">{c.org}</p>
          </li>
        ))}
      </ul>
    </Section>
  )
}

function Experience() {
  return (
    <Section id="experience" n="07" label="Experience" title={<>Where I have <span className="it">worked.</span></>}>
      {experience.map((x) => (
        <div key={x.role} className="rounded-[2rem] border border-line bg-panel/90 p-6 sm:p-10">
          <h3 className={`${display} text-3xl sm:text-5xl`}>{x.role}</h3>
          <p className="mt-2 text-lg text-mute">{x.org}{x.period ? `, ${x.period}` : ''}</p>
          {x.points.length > 0 && <ul className="mt-5 list-disc space-y-1.5 pl-5 marker:text-sky">{x.points.map((p) => <li key={p}>{p}</li>)}</ul>}
        </div>
      ))}
    </Section>
  )
}

function Contact() {
  const [f, setF] = useState({ name: '', message: '' })
  const gmailComposeUrl = (subject = '', body = '') =>
    `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(EMAIL)}&su=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`
  const send = (e) => {
    e.preventDefault()
    window.open(
      gmailComposeUrl(`Portfolio enquiry from ${f.name}`, f.message),
      '_blank',
      'noopener,noreferrer',
    )
  }
  const field = 'mt-2 w-full rounded-xl border border-line bg-panel/80 px-4 py-3 text-ink placeholder:text-mute/70'
  return (
    <section id="contact" className={`${wrap} py-24 md:py-36`}>
      <p className="mb-6 text-sm text-mute">08 / Contact</p>
      <h2 className={`${display} max-w-5xl text-[clamp(2.6rem,8vw,7.5rem)]`}>Have a role or project <span className="it">in mind?</span></h2>
      <a data-cursor="Email" href={gmailComposeUrl()} target="_blank" rel="noopener noreferrer" className="mt-8 inline-block break-all font-serif text-[clamp(1.6rem,4vw,3.2rem)] italic text-sky underline decoration-line underline-offset-8 transition-colors hover:decoration-sky">{EMAIL}</a>
      <ul className="mt-8 flex flex-wrap gap-3">
        <li><a href={LINKEDIN} target="_blank" rel="noopener noreferrer" className="btn border border-line hover:border-sky hover:text-sky"><LinkedinIcon width={18} height={18} /> LinkedIn</a></li>
        <li><a href={GITHUB} target="_blank" rel="noopener noreferrer" className="btn border border-line hover:border-sky hover:text-sky"><GithubIcon width={18} height={18} /> GitHub</a></li>
        <li><a href={LEETCODE} target="_blank" rel="noopener noreferrer" className="btn border border-line hover:border-sky hover:text-sky"><LeetcodeIcon width={18} height={18} /> LeetCode</a></li>
        <li><a href={gmailComposeUrl()} target="_blank" rel="noopener noreferrer" className="btn border border-line hover:border-sky hover:text-sky"><Mail size={18} /> Email</a></li>
      </ul>
      <form onSubmit={send} className="mt-12 max-w-xl space-y-5">
        <label className="block text-sm text-mute">Your name<input required className={field} value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} autoComplete="name" /></label>
        <label className="block text-sm text-mute">Message<textarea required rows={5} className={field} value={f.message} onChange={(e) => setF({ ...f, message: e.target.value })} placeholder="Include your email so I can reply" /></label>
        <button type="submit" className="btn bg-ink text-bg hover:bg-sky">Open in Gmail <ArrowUpRight size={18} /></button>
      </form>
    </section>
  )
}

export default function App() {
  const [ready, setReady] = useState(false)
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const lenis = new Lenis({ lerp: 0.1, anchors: true })
    let id
    const raf = (t) => { lenis.raf(t); id = requestAnimationFrame(raf) }
    id = requestAnimationFrame(raf)
    return () => { cancelAnimationFrame(id); lenis.destroy() }
  }, [])
  return (
    <MotionConfig reducedMotion="user">
      <AnimatePresence>{!ready && <Preloader key="p" onDone={() => setReady(true)} />}</AnimatePresence>
      <a href="#about" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[95] focus:rounded-full focus:bg-ink focus:px-4 focus:py-2 focus:text-bg">Skip to content</a>
      <Cursor /><Backdrop /><Nav /><Stage />
      <main className="relative z-10">
        <Hero ready={ready} /><Marquee /><About /><Skills /><Projects /><Education /><Certifications /><Experience /><Contact />
      </main>
      <footer className="relative z-10 overflow-hidden border-t border-line bg-bg">
        <p aria-hidden className="select-none whitespace-nowrap text-center font-display text-[clamp(3rem,17vw,16rem)] font-bold leading-none tracking-tighter text-ink/[0.06]">Satsang Vala</p>
        <div className={`${wrap} flex flex-wrap items-center justify-between gap-3 py-8 text-sm text-mute`}>
          <p>© {new Date().getFullYear()} Satsang Vala</p>
          <ul className="flex gap-5">
            <li><a href={LINKEDIN} target="_blank" rel="noopener noreferrer" className="transition-colors hover:text-sky">LinkedIn</a></li>
            <li><a href={GITHUB} target="_blank" rel="noopener noreferrer" className="transition-colors hover:text-sky">GitHub</a></li>
            <li><a href={LEETCODE} target="_blank" rel="noopener noreferrer" className="transition-colors hover:text-sky">LeetCode</a></li>
          </ul>
        </div>
      </footer>
    </MotionConfig>
  )
}
