import { Check } from 'lucide-react'
import type { CSSProperties, ReactNode } from 'react'
import { Logo } from '../layout/Logo'
import { ThemeToggle } from '../layout/ThemeToggle'

const DEMO = [
  { title: 'Relire le chapitre sur les volumes Docker', done: true },
  { title: 'Réserver le train pour Lyon', done: true },
  { title: 'Rappeler le plombier', done: true },
  { title: 'Préparer la soutenance', done: false, due: 'Demain' },
]

/** Démonstration : le surligneur passe sur les tâches terminées, une à une. */
function DemoList() {
  return (
    <ul className="mt-12 space-y-5 text-xl xl:text-2xl" aria-hidden>
      {DEMO.map((item, index) => {
        const delay = { animationDelay: `${0.5 + index * 0.55}s` } satisfies CSSProperties
        return (
          <li key={item.title} className="flex items-start gap-4">
            <span
              className="mt-1 grid size-7 shrink-0 place-items-center rounded-full border-2 border-white/40 text-transparent dark:border-line-strong"
              style={item.done ? { ...delay, animation: 'demo-check .3s ease forwards' } : undefined}
            >
              <Check className="size-4" strokeWidth={3.5} />
            </span>
            <span className="leading-snug">
              <span
                className="marker"
                style={item.done ? { ...delay, animation: 'demo-sweep .6s cubic-bezier(.65,0,.25,1) forwards' } : undefined}
              >
                {item.title}
              </span>
              {item.due && (
                <span className="ml-3 inline-block rounded-full border border-white/30 px-2.5 py-0.5 align-middle text-sm font-semibold dark:border-line-strong">
                  {item.due}
                </span>
              )}
            </span>
          </li>
        )
      })}
    </ul>
  )
}

export function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-dvh lg:grid lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]">
      <aside className="relative hidden flex-col justify-between overflow-hidden bg-[#23308f] p-12 text-white [--demo-done-color:#161b3d] [--marker-wash:var(--marker)] lg:flex xl:p-16 dark:bg-sunken dark:text-text dark:[--demo-done-color:var(--text)] dark:[--marker-wash:rgb(255_228_92/0.26)]">
        <Logo className="text-2xl" />
        <div className="max-w-xl">
          <h2 className="text-5xl leading-[1.02] font-bold tracking-[-0.035em] xl:text-6xl">Ce qui est fait se voit.</h2>
          <DemoList />
        </div>
        <p className="max-w-sm text-[0.9375rem] text-white/70 dark:text-muted">
          Une liste de tâches sans détour : des priorités, des échéances, et le plaisir de surligner ce qui est terminé.
        </p>
      </aside>

      <main className="flex min-h-dvh flex-col px-5 pt-5 pb-10 sm:px-10">
        <div className="flex items-center justify-between">
          <Logo className="lg:invisible" />
          <ThemeToggle />
        </div>
        <div className="flex flex-1 items-center justify-center pt-10 lg:pt-0">
          <div className="w-full max-w-[25rem]">{children}</div>
        </div>
      </main>
    </div>
  )
}
