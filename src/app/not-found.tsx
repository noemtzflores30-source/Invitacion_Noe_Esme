import Link from 'next/link'

const v2 = {
  ivory: '#faf7f1',
  ink: '#33332c',
  inkSoft: '#5c5c4f',
  oliveDark: '#5c1a2a',
  gold: '#c9a227',
  border: '#e4ddcc',
}

const SCRIPT = "'Cormorant Garamond', Georgia, serif"
const SANS = "'Jost', sans-serif"

export default function NotFound() {
  return (
    <div
      style={{
        minHeight: '100dvh',
        background: v2.ivory,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        textAlign: 'center',
        padding: '24px',
      }}
    >
      <div
        style={{
          fontFamily: SANS,
          fontSize: 12,
          letterSpacing: '0.3em',
          textTransform: 'uppercase',
          color: v2.gold,
          marginBottom: 18,
        }}
      >
        Esmeralda &amp; Noe
      </div>
      <div
        style={{
          fontFamily: SCRIPT,
          fontWeight: 400,
          fontSize: 'clamp(72px,18vw,120px)',
          color: v2.oliveDark,
          lineHeight: 1,
        }}
      >
        404
      </div>
      <h1
        style={{
          fontFamily: SCRIPT,
          fontWeight: 400,
          fontSize: 'clamp(26px,5.5vw,34px)',
          color: v2.ink,
          margin: '16px 0 10px',
        }}
      >
        No encontramos esta página
      </h1>
      <p
        style={{
          fontFamily: SANS,
          fontWeight: 300,
          fontSize: 15,
          color: v2.inkSoft,
          maxWidth: 360,
          lineHeight: 1.7,
          margin: '0 0 32px',
        }}
      >
        El enlace que intentaste abrir no existe o ya no está disponible.
      </p>
      <Link
        href="/invite"
        style={{
          fontFamily: SANS,
          fontSize: 13,
          letterSpacing: '0.15em',
          textTransform: 'uppercase',
          color: '#fff',
          background: v2.oliveDark,
          padding: '14px 32px',
          borderRadius: 4,
          textDecoration: 'none',
        }}
      >
        Ir a la invitación
      </Link>
    </div>
  )
}
