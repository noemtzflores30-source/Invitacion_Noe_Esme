// Minimalist line-art icons for the v2 invitation — hand-drawn-style SVGs
// (thin stroke, no fill) matching the olive botanical / wedding-line-art
// aesthetic requested for this view. Kept separate from the main component
// so the orchestrator file stays readable.

type IconProps = { size?: number; color?: string; className?: string }

const base = { fill: 'none', strokeWidth: 1.2, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const }

export function IconChurch({ size = 48, color = '#7d2838', className }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" className={className} style={{ display: 'block' }}>
      <g stroke={color} {...base}>
        <path d="M32 6 L26 14 H38 Z" />
        <line x1="32" y1="6" x2="32" y2="2" />
        <line x1="29" y1="3" x2="35" y2="3" />
        <rect x="24" y="14" y2="14" width="16" height="10" x2="40" />
        <path d="M14 58 V34 L32 20 L50 34 V58" />
        <rect x="27" y="44" width="10" height="14" />
        <line x1="32" y1="44" x2="32" y2="50" />
        <line x1="29" y1="47" x2="35" y2="47" />
        <line x1="10" y1="58" x2="54" y2="58" />
        <circle cx="20" cy="40" r="2" />
        <circle cx="44" cy="40" r="2" />
      </g>
    </svg>
  )
}

export function IconVenue({ size = 48, color = '#7d2838', className }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" className={className} style={{ display: 'block' }}>
      <g stroke={color} {...base}>
        <path d="M32 8 C24 8 18 14 18 22 C18 32 32 48 32 48 C32 48 46 32 46 22 C46 14 40 8 32 8 Z" />
        <circle cx="32" cy="22" r="6" />
        <line x1="20" y1="56" x2="44" y2="56" />
      </g>
    </svg>
  )
}

export function IconRings({ size = 48, color = '#7d2838', className }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" className={className} style={{ display: 'block' }}>
      <g stroke={color} {...base}>
        <circle cx="25" cy="38" r="12" />
        <circle cx="39" cy="38" r="12" />
        <path d="M25 26 L22 18 L28 18 Z" />
        <path d="M39 26 L36 18 L42 18 Z" />
      </g>
    </svg>
  )
}

export function IconGlasses({ size = 48, color = '#7d2838', className }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" className={className} style={{ display: 'block' }}>
      <g stroke={color} {...base}>
        <path d="M20 10 H32 L26 34 C26 40 20 40 20 34 Z" />
        <line x1="26" y1="34" x2="26" y2="54" />
        <line x1="18" y1="54" x2="34" y2="54" />
        <line x1="21" y1="14" x2="31" y2="19" />
        <path d="M40 16 C40 16 36 22 36 30 C36 36 40 38 44 38 C48 38 52 36 52 30 C52 22 48 16 48 16 Z" />
        <line x1="44" y1="38" x2="44" y2="54" />
        <line x1="38" y1="54" x2="50" y2="54" />
      </g>
    </svg>
  )
}

export function IconDinner({ size = 48, color = '#7d2838', className }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" className={className} style={{ display: 'block' }}>
      <g stroke={color} {...base}>
        <circle cx="32" cy="34" r="18" />
        <circle cx="32" cy="34" r="10" />
        <line x1="12" y1="12" x2="12" y2="26" />
        <line x1="8" y1="12" x2="8" y2="22" />
        <path d="M8 22 C8 25 12 25 12 22" />
        <line x1="10" y1="22" x2="10" y2="54" />
        <path d="M54 12 V24 C54 27 51 27 51 24 V12" />
        <line x1="52.5" y1="24" x2="52.5" y2="54" />
      </g>
    </svg>
  )
}

export function IconParty({ size = 48, color = '#7d2838', className }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" className={className} style={{ display: 'block' }}>
      <g stroke={color} {...base}>
        <path d="M14 50 L40 14 C48 18 50 28 46 34 L18 54 Z" />
        <line x1="18" y1="54" x2="14" y2="50" />
        <circle cx="22" cy="20" r="1.6" />
        <circle cx="32" cy="12" r="1.6" />
        <circle cx="42" cy="22" r="1.6" />
        <circle cx="30" cy="30" r="1.6" />
      </g>
    </svg>
  )
}

export function IconHome({ size = 48, color = '#7d2838', className }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" className={className} style={{ display: 'block' }}>
      <g stroke={color} {...base}>
        <path d="M12 32 L32 14 L52 32" />
        <path d="M18 28 V52 H46 V28" />
        <line x1="36" y1="52" x2="36" y2="38" />
        <line x1="28" y1="52" x2="28" y2="38" />
        <line x1="28" y1="38" x2="36" y2="38" />
      </g>
    </svg>
  )
}

export function IconGift({ size = 48, color = '#7d2838', className }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" className={className} style={{ display: 'block' }}>
      <g stroke={color} {...base}>
        <rect x="14" y="26" width="36" height="28" />
        <line x1="14" y1="36" x2="50" y2="36" />
        <line x1="32" y1="26" x2="32" y2="54" />
        <path d="M32 26 C32 26 22 24 22 17 C22 13 26 11 29 14 C32 17 32 26 32 26 Z" />
        <path d="M32 26 C32 26 42 24 42 17 C42 13 38 11 35 14 C32 17 32 26 32 26 Z" />
      </g>
    </svg>
  )
}

export function IconCamera({ size = 48, color = '#7d2838', className }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" className={className} style={{ display: 'block' }}>
      <g stroke={color} {...base}>
        <rect x="10" y="20" width="44" height="30" rx="2" />
        <path d="M22 20 L26 14 H38 L42 20" />
        <circle cx="32" cy="35" r="9" />
        <circle cx="46" cy="26" r="1.4" />
      </g>
    </svg>
  )
}

export function IconManSuit({ size = 90, color = '#7d2838', className }: IconProps) {
  return (
    <svg width={size} height={size * 1.5} viewBox="0 0 64 96" className={className} style={{ display: 'block' }}>
      <g stroke={color} {...base}>
        <circle cx="32" cy="12" r="8" />
        <path d="M18 92 V50 C18 38 24 32 32 32 C40 32 46 38 46 50 V92" />
        <path d="M24 32 L32 44 L40 32" />
        <line x1="32" y1="44" x2="32" y2="60" />
        <line x1="27" y1="40" x2="22" y2="92" />
        <line x1="37" y1="40" x2="42" y2="92" />
        <path d="M18 50 L10 68" />
        <path d="M46 50 L54 68" />
      </g>
    </svg>
  )
}

export function IconWomanDress({ size = 90, color = '#7d2838', className }: IconProps) {
  return (
    <svg width={size} height={size * 1.5} viewBox="0 0 64 96" className={className} style={{ display: 'block' }}>
      <g stroke={color} {...base}>
        <circle cx="32" cy="12" r="8" />
        <path d="M24 30 C24 30 26 36 32 36 C38 36 40 30 40 30" />
        <path d="M24 30 L12 92 H52 L40 30" />
        <line x1="24" y1="30" x2="40" y2="30" />
        <path d="M18 60 C24 56 40 56 46 60" />
      </g>
    </svg>
  )
}

// A thin, irregular botanical branch — used as a section divider / corner
// flourish. Drawn once and reusable scaled/flipped via CSS transform.
export function IconBranch({ size = 60, color = '#a9707c', className }: IconProps) {
  return (
    <svg width={size} height={size * 0.5} viewBox="0 0 120 60" className={className} style={{ display: 'block' }}>
      <g stroke={color} {...base}>
        <path d="M2 50 C30 46 60 36 118 10" />
        <path d="M24 44 C22 38 18 35 12 34" />
        <path d="M40 38 C40 31 37 27 31 24" />
        <path d="M58 30 C59 23 57 18 52 14" />
        <path d="M76 23 C78 17 77 12 73 8" />
        <path d="M94 17 C97 12 97 8 94 4" />
        <path d="M24 44 C27 41 32 40 37 41" />
        <path d="M40 38 C44 36 49 36 53 38" />
        <path d="M58 30 C62 29 67 30 70 32" />
        <path d="M76 23 C80 22 84 23 87 26" />
      </g>
    </svg>
  )
}

export function IconHeart({ size = 16, color = '#5c1a2a', className }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" className={className} style={{ display: 'block' }}>
      <path
        d="M12 20.5 C 6 15.8 2.5 12.3 2.5 8.4 2.5 5.6 4.7 3.5 7.4 3.5 9 3.5 10.6 4.3 12 5.8 13.4 4.3 15 3.5 16.6 3.5 19.3 3.5 21.5 5.6 21.5 8.4 21.5 12.3 18 15.8 12 20.5 Z"
        fill={color}
      />
    </svg>
  )
}

// Circular gold wax-seal with an engraved-looking monogram. `label` is the
// couple's initials, e.g. "E & N".
export function WaxSeal({ size = 88, label = 'E & N' }: { size?: number; label?: string }) {
  const id = 'waxseal-grad'
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" style={{ display: 'block', filter: 'drop-shadow(0 6px 10px rgba(130,100,20,0.28))' }}>
      <defs>
        <radialGradient id={id} cx="38%" cy="32%" r="75%">
          <stop offset="0%" stopColor="#f3d98a" />
          <stop offset="55%" stopColor="#c9a227" />
          <stop offset="100%" stopColor="#8a6a14" />
        </radialGradient>
      </defs>
      <path
        d="M50 4 C54 10 60 6 65 11 C70 16 67 22 72 26 C78 30 76 37 80 42 C84 48 79 53 80 59 C81 66 74 67 72 73 C70 79 63 77 58 82 C53 87 48 82 42 84 C36 86 34 79 28 77 C22 75 23 68 18 64 C13 60 17 54 15 48 C13 42 20 40 20 34 C20 28 15 25 19 20 C23 15 29 18 34 14 C39 10 38 4 44 4 C47 3.5 48 4 50 4 Z"
        fill={`url(#${id})`}
        stroke="#7a5e12"
        strokeWidth="0.6"
      />
      <circle cx="50" cy="50" r="33" fill="none" stroke="#7a5e12" strokeWidth="0.5" opacity={0.6} />
      <text
        x="50"
        y="58"
        textAnchor="middle"
        style={{ fontFamily: "'Cormorant Garamond', serif", fontStyle: 'italic', fontSize: 30, fill: '#5a4208', opacity: 0.85 }}
      >
        {label}
      </text>
    </svg>
  )
}
