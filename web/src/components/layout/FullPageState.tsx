import type { ReactNode } from 'react'
import { Logo } from './Logo'

/** Écran plein, centré : vérification de session, serveur injoignable, page introuvable. */
export function FullPageState({ title, children }: { title?: string; children?: ReactNode }) {
  return (
    <main className="grid min-h-dvh place-items-center px-6 py-12">
      <div className="flex max-w-md flex-col items-center text-center">
        <Logo className="text-3xl" />
        {title && <h1 className="mt-8 text-3xl font-bold">{title}</h1>}
        {children}
      </div>
    </main>
  )
}

export function SplashScreen() {
  return (
    <main className="grid min-h-dvh place-items-center" aria-busy="true">
      <p className="sr-only">Chargement…</p>
      <span aria-hidden className="font-display text-3xl font-extrabold tracking-[-0.03em]">
        <span className="marker [animation:splash-sweep_1.2s_cubic-bezier(.65,0,.25,1)_infinite_alternate]">
          surligne
        </span>
      </span>
    </main>
  )
}
