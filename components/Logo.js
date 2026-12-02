import Link from 'next/link'
import Image from 'next/image'

// Brand mark: the neon-brain artwork (public/logo-mark.png) — a brain drawn
// as a neural network with Spanish characters (¡ ¿ ñ) lighting up its
// neurons. The artwork carries its own dark background, so it sits on any
// page as a rounded tile; the wordmark beside it stays live text so it
// follows the light/dark theme.

// Brand red, sampled from the logo artwork.
export const RED = '#FF2A2A'

// Left-facing brain silhouette: frontal lobe at left, gyri bumps across the
// top, occipital curve at right, cerebellum + brain-stem notch bottom-left.
const BRAIN_OUTLINE =
  'M17 38 C11 36 9 28 14 24 C12 19 17 15 23 17 C25 12 31 12 33 16 ' +
  'C36 12 42 12 44 17 C50 15 55 20 52 26 C56 30 53 36 48 36 ' +
  'C50 41 45 45 40 43 C38 47 32 47 30 43 C28 46 22 46 22 41 ' +
  'C19 43 16 42 17 38 Z'
// Central fissure — the crease down the middle of a brain.
const BRAIN_SULCUS = 'M33 16 C30 22 34 26 31 31 C28 35 33 39 30 43'

export function LogoMark({ className = 'size-10' }) {
  return (
    <Image
      src="/logo-mark.png"
      alt=""
      width={512}
      height={512}
      className={`${className} shrink-0 rounded-xl`}
    />
  )
}

// Plain brain silhouette (just the outline + central fissure, no neon
// network/badge) — a small hand-drawn-feeling accent, e.g. standing in for
// the dot on a headline "i". Colored via `currentColor`, so set text color
// on the element or an ancestor.
export function BrainOutline({ className = 'size-4' }) {
  return (
    <svg viewBox="0 0 64 64" className={className} fill="none" stroke="currentColor" aria-hidden="true">
      <path d={BRAIN_OUTLINE} strokeWidth="3" strokeLinejoin="round" />
      <path d={BRAIN_SULCUS} strokeWidth="2.4" strokeLinecap="round" />
    </svg>
  )
}

// Full lockup: mark + wordmark. Use on the landing card and login page.
export default function Logo({ className = '' }) {
  return (
    <div className={`flex items-center gap-2.5 ${className}`}>
      <LogoMark className="size-10" />
      <span className="text-lg tracking-tight text-foreground leading-none">
        Lingo<span className="font-bold uppercase" style={{ color: RED }}>Rewired</span>
      </span>
    </div>
  )
}

// Clickable logo that navigates home — the persistent top-left brand/home
// button on every interior page.
export function LogoLink({ className = '' }) {
  return (
    <Link
      href="/"
      aria-label="LingoRewired home"
      className={`inline-flex w-fit rounded-xl transition-opacity hover:opacity-80 ${className}`}>
      <Logo />
    </Link>
  )
}
