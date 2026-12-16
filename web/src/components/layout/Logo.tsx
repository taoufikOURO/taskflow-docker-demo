import { cn } from '../../lib/cn'

/** Mot-symbole : « surligne », surligné. */
export function Logo({ className }: { className?: string }) {
  return (
    <span className={cn('font-display text-xl font-extrabold tracking-[-0.03em]', className)}>
      <span className="marker marker-static [--marker-wash:var(--marker)] text-[#161b3d]">surligne</span>
    </span>
  )
}
