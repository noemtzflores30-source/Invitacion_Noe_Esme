'use client'

import { useEffect, useRef, useState, type ReactNode } from 'react'
import { formatShortDate, isDeadlinePassed, sortAdultsFirst } from '@/lib/utils'
import RSVPSectionV2 from './RSVPSectionV2'
import {
  IconChurch, IconRings, IconGlasses, IconDinner, IconParty,
  IconHome, IconGift, IconCamera, IconBranch, WaxSeal,
} from './icons'

interface Person {
  id: string
  name: string
  isChild: boolean
  isPlusOne?: boolean
  status: string
}

interface InvitationData {
  id: string
  titularName: string
  status: string
  guestMessage?: string | null
  persons: Person[]
}

interface ItineraryItem {
  time: string
  event: string
  note?: string
  imageUrl?: string
}

interface ProhibitedColor {
  name: string
  hex: string
}

interface ConfigV2 {
  eventDate: string
  venueName: string
  venueAddress: string
  venueMapUrl: string
  venueLat: string
  venueLng: string
  ceremonyTime: string
  receptionTime: string
  itinerary: ItineraryItem[]
  coverImageUrl: string
  galleryImages: string[]
  venuePhotoUrl: string
  galleryImagesV2: string[]
  dressCode: string
  dressCodeDetail: string
  prohibitedColors: ProhibitedColor[]
  deadline: string | null
  blessingText: string
  brideFatherName: string
  brideMotherName: string
  groomFatherName: string
  groomMotherName: string
  giftMessage: string
  noticeTitle: string
  noticeText: string
  noticeTextAdults: string
  deadlineInvalidationMessage: string
  godparentsText: string
  formalInviteText: string
  adultsOnlyText: string
  giftTableUrl: string
  bankAccountInfo: string
  sharedAlbumUrl: string
  countdownQuoteText: string
  backgroundMusicUrl?: string
}

// Olive / ivory / gold palette — intentionally distinct from the original
// cream+brown invitation so the two views never get confused visually.
const v2 = {
  ivory: '#faf7f1',
  ivorySoft: '#f1ece0',
  ink: '#33332c',
  inkSoft: '#5c5c4f',
  olive: '#7d2838',
  oliveDark: '#5c1a2a',
  oliveSoft: '#a9707c',
  gold: '#c9a227',
  goldSoft: '#d9bd6a',
  cardBg: '#ffffff',
  border: '#e4ddcc',
  shadow: '0 14px 36px rgba(60,50,30,0.07)',
}

// Blanco translúcido compartido por ambas caras de la tarjeta volteable de
// "Lugar del evento", para que no cambie de tono al voltearse.
const CARD_FACE_BG = 'rgba(255,255,255,0.78)'

// Misma tipografía que la vista original (v1): Cormorant Garamond para
// títulos/texto elegante, Jost para etiquetas, y Times New Roman
// específicamente para fechas sueltas y el contador — igual que allá.
const SCRIPT = "'Cormorant Garamond', Georgia, serif"
const SERIF = "'Cormorant Garamond', Georgia, serif"
const SANS = "'Jost', sans-serif"
const TIMES = "'Times New Roman', Times, serif"

// Fades a section up into place the first time it scrolls into view —
// subtle, one-shot (no replay on scroll back up), matches the "discrete
// animation" requirement without anything flashy.
function Reveal({ children, delay = 0 }: { children: ReactNode; delay?: number }) {
  const ref = useRef<HTMLDivElement>(null)
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const obs = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true)
          obs.disconnect()
        }
      },
      { threshold: 0.12 }
    )
    obs.observe(el)
    return () => obs.disconnect()
  }, [])

  return (
    <div
      ref={ref}
      style={{
        opacity: visible ? 1 : 0,
        transform: visible ? 'translateY(0)' : 'translateY(18px)',
        transition: `opacity 0.8s ease ${delay}ms, transform 0.8s ease ${delay}ms`,
      }}
    >
      {children}
    </div>
  )
}

export default function InvitationViewV2({
  invitation,
  config,
}: {
  invitation: InvitationData | null
  config: ConfigV2 | null
}) {
  const eventDate = config?.eventDate || '2027-01-30'
  const ceremonyTime = config?.ceremonyTime || '16:30'
  const deadlinePassed = isDeadlinePassed(config?.deadline)
  const isPersonalized = !!invitation
  const isResponded = invitation?.status === 'ACCEPTED' || invitation?.status === 'REJECTED'
  const hasChild = !!invitation?.persons.some(p => p.isChild)
  const noticeText = hasChild ? config?.noticeText : config?.noticeTextAdults

  return (
    <div className="v2-bg" style={{ minHeight: '100vh', color: v2.ink }}>
      <Hero eventDate={eventDate} config={config} />
      <Countdown eventDate={eventDate} ceremonyTime={ceremonyTime} quoteText={config?.countdownQuoteText} />

      {config && (config.brideFatherName || config.groomFatherName) && (
        <Reveal><Padres config={config} /></Reveal>
      )}

      {config?.formalInviteText && (
        <Reveal>
          <section style={{ background: v2.ivory, padding: 'clamp(40px,8vw,64px) 24px' }}>
            <p style={{ maxWidth: 480, margin: '0 auto', fontFamily: SERIF, fontStyle: 'italic', fontSize: 'clamp(17px,2.6vw,20px)', lineHeight: 1.9, color: v2.inkSoft, textAlign: 'justify' }}>
              {config.formalInviteText}
            </p>
          </section>
        </Reveal>
      )}

      {config?.venueName && (
        <Reveal>
          <CeremoniaRecepcion
            photoSrc={config.venuePhotoUrl || config.galleryImages?.[1] || config.galleryImages?.[0]}
            venueName={config.venueName}
            venueLat={config.venueLat}
            venueLng={config.venueLng}
            venueAddress={config.venueAddress}
          />
        </Reveal>
      )}

      {config?.itinerary && config.itinerary.length > 0 && (
        <Reveal><Itinerario items={config.itinerary} /></Reveal>
      )}

      {config?.galleryImagesV2 && config.galleryImagesV2.length > 0 && (
        <Reveal><GaleriaV2 images={config.galleryImagesV2} /></Reveal>
      )}

      {config?.dressCode && (
        <Reveal><Vestimenta config={config} /></Reveal>
      )}

      {config?.adultsOnlyText && (
        <Reveal><AdultsOnly text={config.adultsOnlyText} /></Reveal>
      )}

      {config && (config.giftMessage || config.giftTableUrl || config.bankAccountInfo) && (
        <Reveal><Gifts config={config} /></Reveal>
      )}

      {config?.sharedAlbumUrl && (
        <Reveal><SharePhotos url={config.sharedAlbumUrl} /></Reveal>
      )}

      {isPersonalized && invitation && (
        <Reveal><InvitadoCard invitation={invitation} /></Reveal>
      )}

      {isPersonalized && invitation && config?.deadline && deadlinePassed && (
        <section style={{ maxWidth: 480, margin: '0 auto', padding: 'clamp(50px,10vw,80px) 24px' }}>
          <div style={{ textAlign: 'center', padding: 'clamp(26px,5vw,40px)', background: '#fbf0ee', border: '1px solid #e3c3b7', borderRadius: 4 }}>
            <div style={{ fontFamily: SANS, fontSize: 11, letterSpacing: '0.2em', textTransform: 'uppercase', color: '#9e4a35', fontWeight: 500 }}>Fecha límite vencida</div>
            <p style={{ fontFamily: SERIF, fontStyle: 'italic', fontSize: 16, lineHeight: 1.7, color: v2.inkSoft, margin: '14px 0 0' }}>
              El plazo para confirmar concluyó el <strong style={{ fontFamily: TIMES, fontStyle: 'normal' }}>{formatShortDate(config.deadline)}</strong>. Sus lugares han sido cedidos a otras personas.
            </p>
          </div>
        </section>
      )}

      {isPersonalized && invitation && !deadlinePassed && (
        <RSVPSectionV2
          invitation={invitation}
          deadline={config?.deadline || null}
          deadlineInvalidationMessage={config?.deadlineInvalidationMessage}
        />
      )}

      {isPersonalized && invitation && deadlinePassed && isResponded && (
        <section style={{ background: v2.ivory, padding: 'clamp(60px,12vw,100px) 20px' }}>
          <div style={{ maxWidth: 440, margin: '0 auto', background: v2.oliveDark, color: '#fdf9ef', padding: '48px 28px', textAlign: 'center', borderRadius: 4 }}>
            <div style={{ fontFamily: SCRIPT, fontSize: 'clamp(30px,6vw,40px)' }}>
              {invitation.status === 'ACCEPTED' ? '¡Gracias por confirmar!' : 'Gracias por responder'}
            </div>
            <p style={{ fontFamily: SANS, fontWeight: 300, fontSize: 14, margin: '16px 0 0', lineHeight: 1.7, color: '#e3e8da' }}>
              {invitation.status === 'ACCEPTED'
                ? 'Estamos muy felices de contar con su presencia.'
                : 'Lamentamos que no puedan acompañarnos. Los tendremos en el corazón.'}
            </p>
          </div>
        </section>
      )}

      {isPersonalized && noticeText && (
        <Reveal><VenueCare title={config?.noticeTitle} text={noticeText} /></Reveal>
      )}

      <FooterV2 eventDate={eventDate} />

      {config?.backgroundMusicUrl && <MusicPlayerV2 url={config.backgroundMusicUrl} />}
    </div>
  )
}

function MusicPlayerV2({ url }: { url: string }) {
  const [playing, setPlaying] = useState(false)
  const [audioEl, setAudioEl] = useState<HTMLAudioElement | null>(null)

  function toggle() {
    if (!audioEl) return
    if (playing) {
      audioEl.pause()
    } else {
      audioEl.play().catch(() => {})
    }
    setPlaying(!playing)
  }

  return (
    <>
      <audio ref={setAudioEl} src={url} loop />
      <button
        onClick={toggle}
        aria-label={playing ? 'Pausar música' : 'Reproducir música'}
        style={{
          position: 'fixed', bottom: 22, right: 22, zIndex: 50,
          width: 52, height: 52, borderRadius: '50%',
          background: v2.oliveDark, color: '#fdf9ef', border: 'none',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: 20, cursor: 'pointer', boxShadow: '0 6px 18px rgba(0,0,0,0.25)',
        }}
      >
        {playing ? '❚❚' : '♪'}
      </button>
    </>
  )
}

const MONTHS_ES = [
  'ENERO', 'FEBRERO', 'MARZO', 'ABRIL', 'MAYO', 'JUNIO',
  'JULIO', 'AGOSTO', 'SEPTIEMBRE', 'OCTUBRE', 'NOVIEMBRE', 'DICIEMBRE',
]

function formatHeroDate(dateStr: string): string {
  const [y, m, d] = dateStr.split('-')
  return `${Number(d)} . ${MONTHS_ES[Number(m) - 1]} . ${y}`
}

function Hero({ eventDate, config }: { eventDate: string; config: ConfigV2 | null }) {
  // Usa la imagen de portada si está configurada; si no, cae en la primera
  // foto ya subida a la galería para que la Portada nunca quede vacía.
  const photoSrc = config?.coverImageUrl || config?.galleryImages?.[0]
  const hasPhoto = !!photoSrc
  return (
    <section style={{ position: 'relative', height: '100vh', overflow: 'hidden' }}>
      {hasPhoto && (
        // En escritorio la foto (vertical, pensada para móvil) se ve completa
        // y centrada sobre un fondo de la misma foto desenfocada, en vez de
        // recortada o estirada a todo lo ancho. El fondo usa background-image
        // (no <img> + filter) porque algunos navegadores no aplican bien el
        // blur a un <img> con object-fit.
        <div aria-hidden className="v2-hero-backdrop" style={{ backgroundImage: `url(${photoSrc})` }} />
      )}

      {/* El "marco" siempre tiene el mismo ancho que la foto realmente
          mostrada (a pantalla completa en móvil, o el ancho natural de la
          foto en escritorio). Todo el texto vive dentro de este marco y usa
          unidades de container query (cqw), así que nunca puede ser más
          ancho que la foto, en cualquier tamaño de pantalla. */}
      <div className={hasPhoto ? 'v2-hero-frame' : 'v2-hero-frame v2-hero-frame--full'}>
        {hasPhoto ? (
          <img src={photoSrc} alt="" className="v2-hero-photo" />
        ) : (
          // TODO (admin): sube una fotografía vertical de los novios en
          // exteriores desde Configuración → Imágenes → "Imagen de portada".
          // Mientras no haya una, se muestra este degradado como marcador.
          <div style={{ position: 'absolute', inset: 0, background: `linear-gradient(165deg, #e3c3c9 0%, #b06d7c 45%, #5c1a2a 100%)`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <div style={{ opacity: 0.5, transform: 'scale(2.2)' }}><IconBranch size={120} color="#fff" /></div>
          </div>
        )}
        <div style={{ position: 'absolute', inset: 0, zIndex: 2, background: 'linear-gradient(to bottom, rgba(15,15,8,0.45) 0%, rgba(15,15,8,0.02) 22%, rgba(15,15,8,0.05) 55%, rgba(15,15,8,0.6) 100%)' }} />

        {/* Contenedor de medición aparte del marco: el marco ya resolvió su
            ancho (igual al de la foto) ajustándose a su contenido, y un
            elemento no puede a la vez definir unidades cqw para sus hijos Y
            que su propio tamaño dependa de ese contenido (sería un ciclo) —
            por eso container-type vive aquí, en un hijo de tamaño 100%. */}
        <div className="v2-hero-cq" style={{ position: 'absolute', inset: 0, zIndex: 3, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', justifyContent: 'center', padding: 'clamp(40px,9cqw,64px) 24px 0' }}>
            {/* Monograma diagonal: la E ocupa el cuadrante superior-izquierdo
                y la N el cuadrante inferior-derecho de un cuadrado imaginario.
                El tamaño del cuadro se define en "em" (relativo al propio
                tamaño de letra) para que la proporción entre ambos nunca
                cambie y las letras no se encimen, sin importar el ancho. */}
            <div
              style={{
                position: 'relative',
                width: '1.5em',
                height: '1.5em',
                fontFamily: SERIF,
                fontWeight: 500,
                fontSize: 'clamp(64px,20cqw,120px)',
                lineHeight: 1,
                color: '#fff',
                textShadow: '0 2px 16px rgba(0,0,0,0.4)',
              }}
            >
              <span style={{ position: 'absolute', top: 0, left: 0 }}>E</span>
              <span style={{ position: 'absolute', bottom: 0, right: 0 }}>N</span>
            </div>
          </div>

          <div style={{ color: '#fff', textAlign: 'center', padding: '0 24px clamp(56px,12cqw,84px)' }}>
            <h1 style={{ margin: 0, fontFamily: SCRIPT, fontWeight: 400, fontSize: 'clamp(24px,11cqw,80px)', lineHeight: 1.05, whiteSpace: 'nowrap', textShadow: '0 2px 18px rgba(0,0,0,0.35)' }}>
              Esmeralda &amp; Noe
            </h1>
            <p style={{ fontFamily: TIMES, fontWeight: 400, fontSize: 'clamp(13px,3cqw,16px)', letterSpacing: '0.1em', margin: '22px 0 0', opacity: 0.95, whiteSpace: 'nowrap' }}>
              {formatHeroDate(eventDate)}
            </p>
            {config?.venueAddress && (
              <p style={{ fontFamily: SANS, fontWeight: 300, fontSize: 'clamp(12px,2.6cqw,14px)', letterSpacing: '0.14em', textTransform: 'uppercase', margin: '10px 0 0', opacity: 0.85, whiteSpace: 'nowrap' }}>
                {config.venueAddress.split(',')[0]}
              </p>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}

function Countdown({ eventDate, ceremonyTime, quoteText }: { eventDate: string; ceremonyTime: string; quoteText?: string }) {
  const [now, setNow] = useState(() => Date.now())

  useEffect(() => {
    const tick = () => setNow(Date.now())
    const t = setInterval(tick, 1000)
    document.addEventListener('visibilitychange', tick)
    window.addEventListener('focus', tick)
    return () => {
      clearInterval(t)
      document.removeEventListener('visibilitychange', tick)
      window.removeEventListener('focus', tick)
    }
  }, [])

  // -06:00 fija (Ciudad de México ya no aplica horario de verano desde 2022),
  // para que la cuenta regresiva sea la misma para cualquier invitado sin
  // importar la zona horaria de su propio dispositivo.
  const target = new Date(`${eventDate}T${ceremonyTime}:00-06:00`).getTime()
  const diff = Math.max(0, target - now)
  const sec = Math.floor(diff / 1000)
  const days = Math.floor(sec / 86400)
  const hours = Math.floor((sec % 86400) / 3600)
  const mins = Math.floor((sec % 3600) / 60)
  const secs = sec % 60
  const pad = (n: number) => String(n).padStart(2, '0')

  const cells = [
    { label: 'Días', value: String(days) },
    { label: 'Horas', value: pad(hours) },
    { label: 'Min', value: pad(mins) },
    { label: 'Seg', value: pad(secs) },
  ]

  return (
    <section style={{ background: v2.ivory, padding: 'clamp(48px,10vw,76px) 24px clamp(56px,11vw,88px)', textAlign: 'center' }}>
      <h2 style={{ margin: '0 0 28px', fontFamily: SCRIPT, fontWeight: 400, fontSize: 'clamp(34px,7vw,46px)', color: v2.oliveDark }}>Faltan</h2>
      <div style={{ display: 'flex', justifyContent: 'center', gap: 'clamp(20px,6vw,48px)', padding: 'clamp(18px,4vw,28px) 0', maxWidth: 460, margin: 'clamp(20px,5vw,32px) auto' }}>
        {cells.map(u => (
          <div key={u.label}>
            <div suppressHydrationWarning style={{ fontFamily: TIMES, fontWeight: 400, fontSize: 'clamp(44px,11vw,68px)', color: v2.ink, lineHeight: 1 }}>{u.value}</div>
            <div style={{ fontFamily: SANS, fontSize: 10, letterSpacing: '0.16em', textTransform: 'uppercase', color: v2.oliveSoft, marginTop: 8 }}>{u.label}</div>
          </div>
        ))}
      </div>
      {quoteText && (
        <p style={{ fontFamily: SERIF, fontStyle: 'italic', fontSize: 'clamp(17px,3.2vw,20px)', lineHeight: 1.7, color: v2.inkSoft, maxWidth: 360, margin: 'clamp(36px,7vw,52px) auto 0' }}>
          {quoteText}
        </p>
      )}
    </section>
  )
}

function Padres({ config }: { config: ConfigV2 }) {
  return (
    <section style={{ background: v2.ivory, padding: '0 20px clamp(56px,11vw,88px)' }}>
      <div style={{ maxWidth: 440, margin: '0 auto', background: v2.cardBg, borderRadius: 4, boxShadow: v2.shadow, padding: 'clamp(40px,8vw,56px) clamp(24px,5vw,40px) clamp(32px,6vw,44px)', textAlign: 'center', position: 'relative' }}>
        <div style={{ position: 'absolute', top: -34, left: '50%', transform: 'translateX(-50%)' }}>
          <img src="/SelloMD.png" alt="" style={{ width: 76, height: 76, objectFit: 'contain', display: 'block' }} />
        </div>
        <p style={{ fontFamily: SERIF, fontStyle: 'italic', fontSize: 15, color: v2.inkSoft, margin: '20px 0 30px' }}>
          Con la bendición de Dios y nuestros padres
        </p>

        <div style={{ fontFamily: SANS, fontSize: 10, letterSpacing: '0.18em', textTransform: 'uppercase', color: v2.gold, marginBottom: 8 }}>Padres de la novia</div>
        <p style={{ fontFamily: SCRIPT, fontSize: 22, color: v2.ink, margin: '0 0 26px', lineHeight: 1.5 }}>
          {config.brideFatherName}<br />{config.brideMotherName}
        </p>

        <div style={{ fontFamily: SANS, fontSize: 10, letterSpacing: '0.18em', textTransform: 'uppercase', color: v2.gold, marginBottom: 8 }}>Padres del novio</div>
        <p style={{ fontFamily: SCRIPT, fontSize: 22, color: v2.ink, margin: 0, lineHeight: 1.5 }}>
          {config.groomFatherName}<br />{config.groomMotherName}
        </p>

        {config.godparentsText && (
          <>
            <div style={{ width: 32, height: 1, background: v2.border, margin: '28px auto 20px' }} />
            <p style={{ fontFamily: SANS, fontWeight: 300, fontSize: 13, color: v2.inkSoft, margin: 0 }}>Acompañados de sus padrinos</p>
            <p style={{ fontFamily: SCRIPT, fontSize: 20, color: v2.ink, margin: '8px 0 0' }}>{config.godparentsText}</p>
          </>
        )}
      </div>
    </section>
  )
}

function CeremoniaRecepcion({
  photoSrc, venueName, venueLat, venueLng, venueAddress,
}: {
  photoSrc?: string
  venueName: string
  venueLat: string
  venueLng: string
  venueAddress: string
}) {
  const [flipped, setFlipped] = useState(false)

  // Ruta (origen = ubicación actual del invitado, que Google Maps pide
  // cuando no se indica) vs. solo el pin, sin trazar cómo llegar.
  const gmapsDirections = venueLat && venueLng
    ? `https://www.google.com/maps/dir/?api=1&destination=${venueLat},${venueLng}`
    : `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(venueAddress || venueName)}`
  const gmapsPin = venueLat && venueLng
    ? `https://www.google.com/maps/search/?api=1&query=${venueLat},${venueLng}`
    : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(venueAddress || venueName)}`
  const hasPhoto = !!photoSrc

  return (
    <section style={{ position: 'relative', height: 'clamp(440px,60vw,620px)', overflow: 'hidden' }}>
      {hasPhoto && (
        <div aria-hidden className="v2-hero-backdrop" style={{ backgroundImage: `url(${photoSrc})` }} />
      )}
      <div className={hasPhoto ? 'v2-hero-frame' : 'v2-hero-frame v2-hero-frame--full'}>
        {hasPhoto ? (
          <img src={photoSrc} alt="" className="v2-hero-photo" />
        ) : (
          <div style={{ position: 'absolute', inset: 0, background: `linear-gradient(165deg, #e3c3c9 0%, #b06d7c 45%, #5c1a2a 100%)`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <div style={{ opacity: 0.5, transform: 'scale(2.2)' }}><IconBranch size={120} color="#fff" /></div>
          </div>
        )}

        <div style={{ position: 'absolute', inset: 0, zIndex: 2, display: 'flex', alignItems: 'flex-start', justifyContent: 'center', padding: 20, paddingTop: 'clamp(40px,10vw,64px)', perspective: 1200 }}>
          <div
            role="button"
            tabIndex={0}
            aria-label="Opciones de ubicación del evento"
            onClick={() => setFlipped(f => !f)}
            onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setFlipped(f => !f) } }}
            style={{
              position: 'relative',
              width: '100%',
              maxWidth: 300,
              cursor: 'pointer',
              transformStyle: 'preserve-3d',
              transition: 'transform 0.7s cubic-bezier(.4,.1,.2,1)',
              transform: flipped ? 'rotateY(180deg)' : 'rotateY(0deg)',
            }}
          >
            {/* Cara frontal */}
            <div style={{
              backfaceVisibility: 'hidden',
              background: CARD_FACE_BG,
              backdropFilter: 'blur(6px)',
              borderRadius: 4,
              boxShadow: '0 16px 40px rgba(0,0,0,0.22)',
              padding: 'clamp(22px,5vw,28px) clamp(18px,4vw,22px)',
              textAlign: 'center',
            }}>
              <div style={{ fontFamily: SANS, fontSize: 10, letterSpacing: '0.2em', textTransform: 'uppercase', color: v2.ink, marginBottom: 10 }}>
                Lugar del evento
              </div>
              <p style={{ fontFamily: SERIF, fontStyle: 'italic', fontSize: 'clamp(24px,6vw,28px)', color: v2.ink, margin: 0 }}>{venueName}</p>
              <div style={{ fontFamily: SANS, fontSize: 11, letterSpacing: '0.14em', textTransform: 'uppercase', color: v2.oliveDark, marginTop: 4 }}>Jardín de eventos</div>

              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8, marginTop: 20 }}>
                <span className="v2-tap-ring" />
                <span style={{ fontFamily: SANS, fontWeight: 500, fontSize: 10, letterSpacing: '0.12em', textTransform: 'uppercase', color: v2.oliveDark }}>
                  Toca la tarjeta
                </span>
              </div>
            </div>

            {/* Cara trasera — mismo fondo que la cara frontal */}
            <div style={{
              position: 'absolute',
              inset: 0,
              backfaceVisibility: 'hidden',
              transform: 'rotateY(180deg)',
              background: CARD_FACE_BG,
              backdropFilter: 'blur(6px)',
              borderRadius: 4,
              boxShadow: '0 16px 40px rgba(0,0,0,0.22)',
              padding: 'clamp(22px,5vw,28px) clamp(18px,4vw,22px)',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'center',
              alignItems: 'center',
              gap: 12,
            }}>
              <p style={{ fontFamily: SERIF, fontStyle: 'italic', fontSize: 17, color: v2.ink, margin: '0 0 4px' }}>{venueName}</p>
              <a
                href={gmapsDirections}
                target="_blank"
                rel="noopener noreferrer"
                onClick={e => e.stopPropagation()}
                style={{ width: '100%', textAlign: 'center', fontFamily: SANS, fontSize: 11, letterSpacing: '0.14em', fontWeight: 500, textTransform: 'uppercase', color: '#fdf9ef', background: v2.oliveDark, padding: '13px 18px', borderRadius: 2, textDecoration: 'none' }}
              >
                Cómo llegar
              </a>
              <a
                href={gmapsPin}
                target="_blank"
                rel="noopener noreferrer"
                onClick={e => e.stopPropagation()}
                style={{ width: '100%', textAlign: 'center', fontFamily: SANS, fontSize: 11, letterSpacing: '0.14em', fontWeight: 500, textTransform: 'uppercase', color: v2.oliveDark, background: 'transparent', border: `1px solid ${v2.oliveDark}`, padding: '12px 18px', borderRadius: 2, textDecoration: 'none' }}
              >
                Ver ubicación
              </a>
              <span style={{ fontFamily: SANS, fontSize: 9, letterSpacing: '0.08em', color: v2.inkSoft, marginTop: 6 }}>Toca la tarjeta para regresar</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

function iconForEvent(label: string) {
  const l = label.toLowerCase()
  if (l.includes('religios') || l.includes('iglesia')) return IconChurch
  if (l.includes('civil') || l.includes('anillo')) return IconRings
  if (l.includes('recepci') || l.includes('cóctel') || l.includes('coctel')) return IconGlasses
  if (l.includes('cena') || l.includes('comida') || l.includes('banquete')) return IconDinner
  if (l.includes('fiesta') || l.includes('baile')) return IconParty
  if (l.includes('casa') || l.includes('vamos')) return IconHome
  return IconRings
}

function Itinerario({ items }: { items: ItineraryItem[] }) {
  // Timeline fijo: el ícono/foto de cada evento siempre va a la izquierda de
  // la línea central y el título+hora siempre a la derecha, marcados con un
  // círculo liso color vino (sin alternar lados, sin leyendas/notas).
  return (
    <section style={{ background: v2.ivory, padding: 'clamp(56px,11vw,88px) 20px' }}>
      <div style={{ textAlign: 'center', marginBottom: 48 }}>
        <h2 style={{ margin: 0, fontFamily: SCRIPT, fontWeight: 400, fontSize: 'clamp(32px,7vw,44px)', color: v2.oliveDark }}>Itinerario</h2>
      </div>
      <div style={{ maxWidth: 440, margin: '0 auto', position: 'relative' }}>
        <div style={{ position: 'absolute', left: '50%', top: 8, bottom: 8, width: 1, background: v2.oliveSoft, transform: 'translateX(-50%)' }} />
        {items.map((it, i) => {
          const Icon = iconForEvent(it.event)
          const label = (
            <div style={{ textAlign: 'left' }}>
              <div style={{ fontFamily: SERIF, fontStyle: 'italic', fontSize: 'clamp(19px,4.6vw,23px)', color: v2.ink, lineHeight: 1.3 }}>{it.event}</div>
              <div style={{ fontFamily: TIMES, fontSize: 17, color: v2.inkSoft, marginTop: 6 }}>{it.time}</div>
            </div>
          )
          // Si el admin subió una imagen de referencia para esta actividad se
          // usa esa; si no, se conserva el ícono automático de siempre.
          const icon = it.imageUrl ? (
            <img
              src={it.imageUrl}
              alt=""
              style={{ width: 48, height: 48, borderRadius: '50%', objectFit: 'cover', border: `1px solid ${v2.border}` }}
            />
          ) : (
            <Icon size={42} color={v2.olive} />
          )
          return (
            <div key={i} style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative', padding: 'clamp(22px,5vw,30px) 0' }}>
              <div style={{ flex: 1, display: 'flex', justifyContent: 'flex-end', paddingRight: 22 }}>
                {icon}
              </div>
              <div style={{ flex: '0 0 auto', width: 14, height: 14, borderRadius: '50%', background: v2.ivory, border: `2px solid ${v2.oliveDark}`, zIndex: 1 }} />
              <div style={{ flex: 1, display: 'flex', justifyContent: 'flex-start', paddingLeft: 22 }}>
                {label}
              </div>
            </div>
          )
        })}
      </div>
    </section>
  )
}

// Si hay más de una imagen, se reproducen en carrusel automático con un
// cruce de desvanecido (fade out/in) cada 2.8s; con una sola imagen se
// muestra fija, sin temporizador.
function GaleriaV2({ images }: { images: string[] }) {
  const [index, setIndex] = useState(0)

  useEffect(() => {
    if (images.length < 2) return
    const id = setInterval(() => {
      setIndex(i => (i + 1) % images.length)
    }, 2800)
    return () => clearInterval(id)
  }, [images.length])

  return (
    <section style={{ background: v2.ivory, padding: 'clamp(56px,11vw,88px) 20px clamp(28px,5vw,40px)' }}>
      <div style={{ textAlign: 'center', marginBottom: 32 }}>
        <h2 style={{ margin: 0, fontFamily: SCRIPT, fontWeight: 400, fontSize: 'clamp(32px,7vw,44px)', color: v2.oliveDark }}>Galería</h2>
      </div>
      <div style={{ maxWidth: 525, margin: '0 auto', position: 'relative', height: 'clamp(420px,58vw,560px)', overflow: 'hidden', borderRadius: 18, background: v2.ivorySoft }}>
        {images.map((src, i) => (
          <div
            key={i}
            style={{ position: 'absolute', inset: 0, opacity: i === index ? 1 : 0, transition: 'opacity 1.2s ease' }}
          >
            <div aria-hidden className="v2-hero-backdrop" style={{ backgroundImage: `url(${src})` }} />
            <div className="v2-hero-frame">
              <img src={src} alt="" loading="lazy" className="v2-hero-photo" />
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}

function Vestimenta({ config }: { config: ConfigV2 }) {
  return (
    <section style={{ background: v2.ivory, padding: 'clamp(28px,5vw,40px) 20px clamp(56px,11vw,88px)', textAlign: 'center' }}>
      <h2 style={{ margin: 0, fontFamily: SCRIPT, fontWeight: 400, fontSize: 'clamp(32px,7vw,44px)', color: v2.oliveDark }}>Código de Vestimenta</h2>
      <div style={{ fontFamily: SANS, fontSize: 11, letterSpacing: '0.2em', textTransform: 'uppercase', color: v2.gold, marginTop: 10 }}>{config.dressCode}</div>

      <img
        src="/VestimentaFormal.png"
        alt="Código de vestimenta"
        style={{ width: 115, height: 'auto', margin: '36px auto 0', display: 'block' }}
      />

      {config.dressCodeDetail && (() => {
        const { mujeres, hombres, rest } = parseDressCodeDetail(config.dressCodeDetail)
        const paragraphs = rest.split(/\n\s*\n/).map(p => p.trim()).filter(Boolean)
        const closing = paragraphs.length > 1 ? paragraphs[paragraphs.length - 1] : null
        const bodyText = paragraphs.length > 1 ? paragraphs.slice(0, -1).join('\n\n') : rest
        return (
          <>
            {mujeres && hombres && (
              <div style={{ display: 'flex', justifyContent: 'center', gap: 'clamp(36px,10vw,80px)', marginTop: 32 }}>
                <div>
                  <div style={{ fontFamily: SANS, fontSize: 11, letterSpacing: '0.14em', textTransform: 'uppercase', color: v2.gold, marginBottom: 6 }}>Hombres</div>
                  <div style={{ fontFamily: SERIF, fontStyle: 'italic', fontSize: 16, color: v2.inkSoft }}>{hombres}</div>
                </div>
                <div>
                  <div style={{ fontFamily: SANS, fontSize: 11, letterSpacing: '0.14em', textTransform: 'uppercase', color: v2.gold, marginBottom: 6 }}>Mujeres</div>
                  <div style={{ fontFamily: SERIF, fontStyle: 'italic', fontSize: 16, color: v2.inkSoft }}>{mujeres}</div>
                </div>
              </div>
            )}
            {bodyText && (
              <p style={{ fontFamily: SERIF, fontStyle: 'italic', fontSize: 16, lineHeight: 1.8, color: v2.inkSoft, margin: mujeres && hombres ? '28px auto 0' : '32px auto 0', maxWidth: 420, whiteSpace: 'pre-line', textAlign: 'justify' }}>
                {bodyText}
              </p>
            )}

            {config.prohibitedColors.length > 0 && (
              <div style={{ display: 'flex', justifyContent: 'center', gap: 13, marginTop: 28, flexWrap: 'wrap' }}>
                {config.prohibitedColors.map((pc, i) => (
                  <span key={i} style={{ display: 'inline-flex', alignItems: 'center', gap: 11, fontFamily: SANS, fontSize: 18, color: v2.inkSoft, background: 'transparent', borderRadius: 32, padding: '10px 22px' }}>
                    <span style={{ width: 18, height: 18, borderRadius: '50%', background: pc.hex, border: '1px solid rgba(0,0,0,0.12)' }} />
                    {pc.name}
                  </span>
                ))}
              </div>
            )}

            {closing && (
              <p style={{ fontFamily: SERIF, fontStyle: 'italic', fontSize: 16, lineHeight: 1.8, color: v2.inkSoft, margin: '28px auto 0', maxWidth: 420, whiteSpace: 'pre-line', textAlign: 'justify' }}>
                {closing}
              </p>
            )}
          </>
        )
      })()}
    </section>
  )
}

// Si el texto arranca con las dos líneas "Mujeres: ..." / "Hombres: ...",
// se extraen para mostrarlas en dos columnas (mujeres izquierda, hombres
// derecha); el resto del texto libre se conserva como párrafo normal debajo.
function parseDressCodeDetail(text: string): { mujeres: string | null; hombres: string | null; rest: string } {
  const lines = text.split('\n')
  const mujeresMatch = lines[0]?.match(/^mujeres:\s*(.*)$/i)
  const hombresMatch = lines[1]?.match(/^hombres:\s*(.*)$/i)
  if (mujeresMatch && hombresMatch) {
    const rest = lines.slice(2).join('\n').replace(/^\n+/, '')
    return { mujeres: mujeresMatch[1], hombres: hombresMatch[1], rest }
  }
  return { mujeres: null, hombres: null, rest: text }
}

function AdultsOnly({ text }: { text: string }) {
  return (
    <section style={{ background: v2.ivory, padding: '0 20px clamp(56px,11vw,88px)' }}>
      <div style={{ maxWidth: 440, margin: '0 auto', background: v2.cardBg, borderRadius: 4, boxShadow: v2.shadow, padding: 'clamp(34px,7vw,46px) clamp(24px,5vw,36px)', textAlign: 'center' }}>
        <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 18 }}><WaxSeal size={52} /></div>
        <h3 style={{ margin: 0, fontFamily: SCRIPT, fontWeight: 400, fontSize: 'clamp(26px,5.5vw,32px)', color: v2.oliveDark }}>Solo Adultos</h3>
        <p style={{ fontFamily: SANS, fontWeight: 300, fontSize: 14, lineHeight: 1.8, color: v2.inkSoft, margin: '18px 0 0', textAlign: 'justify' }}>{text}</p>
      </div>
    </section>
  )
}

function VenueCare({ title, text }: { title?: string; text: string }) {
  return (
    <section style={{ background: v2.ivory, padding: '0 20px clamp(56px,11vw,88px)' }}>
      <div style={{ maxWidth: 440, margin: '0 auto', background: v2.cardBg, borderRadius: 4, boxShadow: v2.shadow, padding: 'clamp(34px,7vw,46px) clamp(24px,5vw,36px)', textAlign: 'center' }}>
        <div style={{ fontFamily: SANS, fontSize: 10, letterSpacing: '0.2em', textTransform: 'uppercase', color: v2.gold, marginBottom: 14 }}>Aviso importante</div>
        <h3 style={{ margin: 0, fontFamily: SCRIPT, fontWeight: 400, fontSize: 'clamp(26px,5.5vw,32px)', color: v2.oliveDark }}>{title || 'Cuidado del recinto'}</h3>
        <p style={{ fontFamily: SANS, fontWeight: 300, fontSize: 14, lineHeight: 1.8, color: v2.inkSoft, margin: '18px 0 0', textAlign: 'justify' }}>{text}</p>
      </div>
    </section>
  )
}

function Gifts({ config }: { config: ConfigV2 }) {
  return (
    <section style={{ background: v2.ivory, padding: 'clamp(56px,11vw,88px) 20px', textAlign: 'center' }}>
      <h2 style={{ margin: 0, fontFamily: SCRIPT, fontWeight: 400, fontSize: 'clamp(32px,7vw,44px)', color: v2.oliveDark }}>Sugerencia de Regalos</h2>
      {config.giftMessage && (
        <p style={{ fontFamily: SERIF, fontStyle: 'italic', fontSize: 16, lineHeight: 1.8, color: v2.inkSoft, margin: '18px auto 0', maxWidth: 420, textAlign: 'justify' }}>{config.giftMessage}</p>
      )}

      <div style={{ display: 'flex', justifyContent: 'center', gap: 20, marginTop: 36, flexWrap: 'wrap' }}>
        {config.giftTableUrl && (
          <div style={{ width: 220, background: v2.cardBg, border: `1px solid ${v2.border}`, borderRadius: 4, padding: '30px 20px' }}>
            <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 14 }}><IconGift size={40} color={v2.olive} /></div>
            <a
              href={config.giftTableUrl}
              target="_blank"
              rel="noopener noreferrer"
              style={{ display: 'inline-block', fontFamily: SANS, fontSize: 11, letterSpacing: '0.12em', fontWeight: 500, color: '#fdf9ef', background: v2.oliveDark, padding: '12px 22px', borderRadius: 2, textDecoration: 'none' }}
            >
              VER MESA DE REGALOS
            </a>
          </div>
        )}
        {config.bankAccountInfo && (
          <div style={{ width: 220, background: v2.cardBg, border: `1px solid ${v2.border}`, borderRadius: 4, padding: '30px 20px' }}>
            <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 14 }}><IconRings size={40} color={v2.olive} /></div>
            <img
              src={`https://api.qrserver.com/v1/create-qr-code/?size=140x140&margin=0&data=${encodeURIComponent(config.bankAccountInfo)}`}
              alt="Código QR cuenta bancaria"
              width={110}
              height={110}
              style={{ display: 'block', margin: '0 auto 12px' }}
            />
            <div style={{ fontFamily: SANS, fontSize: 10, letterSpacing: '0.16em', textTransform: 'uppercase', color: v2.gold, marginBottom: 6 }}>Cuenta Bancaria</div>
            <p style={{ fontFamily: SANS, fontWeight: 300, fontSize: 12, color: v2.inkSoft, margin: 0, wordBreak: 'break-word' }}>{config.bankAccountInfo}</p>
          </div>
        )}
      </div>
    </section>
  )
}

function SharePhotos({ url }: { url: string }) {
  return (
    <section style={{ background: v2.ivorySoft, padding: 'clamp(50px,10vw,76px) 20px', textAlign: 'center' }}>
      <div style={{ maxWidth: 360, margin: '0 auto' }}>
        <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 16 }}><IconCamera size={40} color={v2.olive} /></div>
        <p style={{ fontFamily: SERIF, fontStyle: 'italic', fontSize: 17, color: v2.ink, margin: '0 0 22px' }}>
          Comparte las fotografías y recuerdos de nuestra celebración
        </p>
        <a
          href={url}
          target="_blank"
          rel="noopener noreferrer"
          style={{ display: 'inline-block', fontFamily: SANS, fontSize: 11, letterSpacing: '0.14em', fontWeight: 500, color: '#fdf9ef', background: v2.oliveDark, padding: '14px 28px', borderRadius: 2, textDecoration: 'none' }}
        >
          COMPARTIR FOTOS
        </a>
      </div>
    </section>
  )
}

function InvitadoCard({ invitation }: { invitation: InvitationData }) {
  const persons = sortAdultsFirst(invitation.persons)
  return (
    <section style={{ background: v2.ivory, padding: '0 20px clamp(24px,5vw,36px)' }}>
      <div style={{ maxWidth: 440, margin: '0 auto', background: v2.cardBg, borderRadius: 4, boxShadow: v2.shadow, padding: 'clamp(40px,8vw,54px) clamp(24px,5vw,36px) clamp(32px,6vw,44px)', textAlign: 'center', position: 'relative' }}>
        <div style={{ position: 'absolute', top: -34, left: '50%', transform: 'translateX(-50%)' }}>
          <img src="/SelloMD.png" alt="" style={{ width: 76, height: 76, objectFit: 'contain', display: 'block' }} />
        </div>
        <p style={{ fontFamily: SANS, fontSize: 11, letterSpacing: '0.18em', textTransform: 'uppercase', color: v2.gold, margin: '26px 0 16px' }}>
          Esta invitación es para
        </p>
        <h3 style={{ margin: 0, fontFamily: SCRIPT, fontWeight: 400, fontSize: 'clamp(30px,7vw,40px)', color: v2.ink }}>{invitation.titularName}</h3>

        {persons.length > 1 && (
          <div style={{ marginTop: 20, display: 'flex', flexDirection: 'column', gap: 4 }}>
            {persons.map(p => (
              <span key={p.id} style={{ fontFamily: SCRIPT, fontSize: 17, color: v2.ink, fontStyle: p.isPlusOne && !p.name ? 'italic' : 'normal' }}>
                {p.isPlusOne && !p.name ? 'Tu acompañante (+1)' : p.name}
              </span>
            ))}
          </div>
        )}

        <div style={{ width: 32, height: 1, background: v2.border, margin: '24px auto 18px' }} />
        <p style={{ fontFamily: SANS, fontWeight: 300, fontSize: 13, color: v2.inkSoft, margin: 0 }}>
          Reservamos <strong style={{ color: v2.oliveDark, fontWeight: 600 }}>{persons.length}</strong> {persons.length === 1 ? 'pase' : 'pases'} para ti
        </p>
      </div>
    </section>
  )
}

function FooterV2({ eventDate }: { eventDate: string }) {
  return (
    <footer style={{ background: v2.oliveDark, color: '#fdf9ef', textAlign: 'center', padding: 'clamp(56px,12vw,76px) 24px' }}>
      <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 20 }}>
        <img src="/SelloMD.png" alt="" style={{ width: 64, height: 'auto', display: 'block' }} />
      </div>
      <p style={{ margin: 0, fontFamily: SCRIPT, fontSize: 'clamp(28px,6vw,36px)' }}>Esmeralda &amp; Noe</p>
      <p style={{ fontFamily: TIMES, fontStyle: 'italic', fontSize: 13, margin: '10px 0 0', opacity: 0.85 }}>{formatShortDate(eventDate)}</p>
      <p style={{ fontFamily: SANS, fontWeight: 300, fontSize: 11, letterSpacing: '0.08em', margin: '18px 0 0', opacity: 0.7 }}>Les esperamos con todo nuestro amor.</p>
    </footer>
  )
}
