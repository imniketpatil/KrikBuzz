import { Activity, ArrowLeft, Sparkles } from 'lucide-react'
import { Link } from 'react-router-dom'

function AuthShell({ eyebrow, title, description, children, footer, backTo = '/' }) {
  return (
    <main className="relative min-h-screen overflow-hidden bg-[#071412] text-[#edf4f0]">
      <div className="pointer-events-none absolute -left-40 top-24 size-96 rounded-full bg-emerald-400/[0.08] blur-[110px]" />
      <div className="pointer-events-none absolute -bottom-52 right-[-8rem] size-[34rem] rounded-full bg-lime-300/[0.06] blur-[120px]" />
      <div className="relative mx-auto flex min-h-screen max-w-7xl flex-col px-5 py-6 sm:px-8 lg:px-12">
        <header className="flex items-center justify-between">
          <Link to="/" className="flex items-center gap-3" aria-label="Krikbuzz Live home">
            <span className="grid size-10 place-items-center rounded-xl bg-lime-300 text-[#102017]"><Activity size={21} /></span>
            <span className="text-lg font-bold tracking-tight">Krikbuzz<span className="text-lime-300"> Live</span></span>
          </Link>
          <Link to={backTo} className="inline-flex items-center gap-2 text-sm text-emerald-50/55 transition hover:text-white"><ArrowLeft size={15} /> <span className="hidden sm:inline">Back to home</span></Link>
        </header>

        <div className="grid flex-1 items-center gap-12 py-12 lg:grid-cols-[1fr_460px] lg:gap-24 lg:py-16">
          <section className="hidden max-w-xl lg:block">
            <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-lime-200/15 bg-lime-200/[0.06] px-3 py-1.5 text-xs font-semibold uppercase tracking-[0.16em] text-lime-200"><Sparkles size={14} /> Built for the big moments</div>
            <h1 className="text-6xl font-semibold leading-[1.04] tracking-[-0.055em] xl:text-7xl">Cricket, closer<br />than ever<span className="text-lime-300">.</span></h1>
            <p className="mt-6 max-w-md text-lg leading-8 text-emerald-50/55">Get closer to every match with a live experience made for the people who love the game.</p>
            <div className="mt-14 flex items-center gap-3 text-sm text-emerald-50/45"><span className="flex -space-x-2"><span className="grid size-8 place-items-center rounded-full border-2 border-[#071412] bg-[#244236] text-[10px] font-bold text-lime-200">KB</span><span className="grid size-8 place-items-center rounded-full border-2 border-[#071412] bg-[#314b3c] text-[10px] font-bold text-lime-100">LIVE</span></span> The game is always on.</div>
          </section>

          <section className="mx-auto w-full max-w-md rounded-[1.75rem] border border-white/[0.09] bg-[#0c1a16]/90 p-6 shadow-2xl shadow-black/30 backdrop-blur sm:p-9">
            <div className="mb-8">
              <p className="mb-2 text-xs font-semibold uppercase tracking-[0.18em] text-lime-300">{eyebrow}</p>
              <h2 className="text-3xl font-semibold tracking-tight text-white">{title}</h2>
              <p className="mt-2 text-sm leading-6 text-emerald-50/50">{description}</p>
            </div>
            {children}
            <div className="mt-7 border-t border-white/[0.08] pt-6 text-center text-sm text-emerald-50/50">{footer}</div>
          </section>
        </div>
        <footer className="text-xs text-emerald-50/30">© Krikbuzz Live</footer>
      </div>
    </main>
  )
}

export default AuthShell
