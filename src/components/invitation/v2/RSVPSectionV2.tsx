'use client'

import { useState } from 'react'
import { sortAdultsFirst, formatShortDate } from '@/lib/utils'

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

const v2 = {
  ivory: '#faf7f1',
  ink: '#3a3a30',
  inkSoft: '#5c5c4f',
  olive: '#7d2838',
  oliveDark: '#5c1a2a',
  gold: '#c9a227',
  border: '#e4ddcc',
  cardBg: '#ffffff',
}

export default function RSVPSectionV2({
  invitation,
  deadline,
  deadlineInvalidationMessage,
}: {
  invitation: InvitationData
  deadline: string | null
  deadlineInvalidationMessage?: string
}) {
  const persons = sortAdultsFirst(invitation.persons)
  const multiPerson = persons.length > 1
  const alreadyResponded = invitation.status === 'ACCEPTED' || invitation.status === 'REJECTED'

  const [selected, setSelected] = useState<Set<string>>(
    () => new Set(persons.filter(p => p.status === 'CONFIRMED').map(p => p.id))
  )
  const [message, setMessage] = useState(invitation.guestMessage || '')
  // Nombre que el invitado escribe para su "+1" — persons ya trae el nombre
  // real si ya lo había llenado antes, así que esto también sirve para
  // editarlo en un reenvío.
  const [companionNames, setCompanionNames] = useState<Record<string, string>>(
    () => Object.fromEntries(persons.filter(p => p.isPlusOne).map(p => [p.id, p.name]))
  )
  // Mientras no venza la fecha límite, el invitado puede volver a editar su
  // respuesta: "thanks" es la pantalla de confirmación con un botón para
  // reabrir el formulario ("form"), en vez de un envío definitivo y sin vuelta.
  const [mode, setMode] = useState<'form' | 'thanks'>(alreadyResponded ? 'thanks' : 'form')
  const [hasResponded, setHasResponded] = useState(alreadyResponded)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  function togglePerson(id: string) {
    setSelected(prev => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  function setAll(attending: boolean) {
    setSelected(attending ? new Set(persons.map(p => p.id)) : new Set())
  }

  async function handleSubmit() {
    const missingCompanionName = persons.some(
      p => p.isPlusOne && selected.has(p.id) && !(companionNames[p.id] || '').trim()
    )
    if (missingCompanionName) {
      setError('Escribe el nombre de tu acompañante antes de enviar.')
      return
    }

    setLoading(true)
    setError('')
    const res = await fetch(`/api/invitations/${invitation.id}/rsvp`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ confirmedPersonIds: Array.from(selected), message, companionNames }),
    })
    if (res.ok) {
      setHasResponded(true)
      setMode('thanks')
    } else {
      const data = await res.json()
      setError(data.error || 'Error al enviar respuesta')
    }
    setLoading(false)
  }

  if (mode === 'thanks') {
    return (
      <section style={{ background: v2.ivory, padding: 'clamp(28px,6vw,44px) 20px clamp(70px,13vw,110px)' }}>
        <div style={{ maxWidth: 440, margin: '0 auto', background: v2.cardBg, border: `1px solid ${v2.border}`, borderRadius: 4, padding: 'clamp(36px,7vw,54px) 28px', textAlign: 'center', boxShadow: '0 14px 36px rgba(60,50,30,0.08)' }}>
          <div style={{ fontFamily: "'Cormorant Garamond', serif", fontStyle: 'italic', fontWeight: 300, fontSize: 'clamp(28px,5vw,38px)', color: v2.oliveDark }}>
            {selected.size > 0 ? 'Gracias por confirmar' : 'Gracias por responder'}
          </div>
          <p style={{ fontFamily: "'Jost', sans-serif", fontWeight: 300, fontSize: 15, color: v2.inkSoft, lineHeight: 1.7, margin: '18px 0 0' }}>
            {selected.size > 0
              ? 'Nos llena de alegría saber que nos acompañarán en este día tan especial.'
              : 'Lamentamos que no puedan acompañarnos. Gracias por avisarnos con tiempo.'}
          </p>
          <p style={{ fontFamily: "'Jost', sans-serif", fontWeight: 300, fontSize: 12, color: '#9a9484', lineHeight: 1.6, margin: '22px 0 0' }}>
            {deadline
              ? <>Puedes editar tu respuesta hasta el <span style={{ fontFamily: "'Times New Roman', Times, serif", fontStyle: 'italic', fontSize: 13 }}>{formatShortDate(deadline)}</span>.</>
              : 'Puedes editar tu respuesta cuando quieras.'}
          </p>
          <button
            onClick={() => setMode('form')}
            style={{
              marginTop: 18, background: 'transparent', color: v2.olive, border: `1px solid ${v2.olive}`,
              borderRadius: 3, fontFamily: "'Jost', sans-serif", fontSize: 12, letterSpacing: '0.1em',
              textTransform: 'uppercase', padding: '10px 22px', cursor: 'pointer',
            }}
          >
            Editar respuesta
          </button>
        </div>
      </section>
    )
  }

  const confirmedCount = selected.size

  return (
    <section style={{ background: v2.ivory, padding: 'clamp(28px,6vw,44px) 20px clamp(70px,13vw,110px)' }}>
      <div style={{ maxWidth: 480, margin: '0 auto', textAlign: 'center' }}>
        <div style={{ fontFamily: "'Jost', sans-serif", fontWeight: 400, fontSize: 11, letterSpacing: '0.24em', textTransform: 'uppercase', color: v2.inkSoft, marginBottom: 14 }}>
          Por favor
        </div>
        <h2 style={{ fontFamily: "'Cormorant Garamond', serif", fontWeight: 600, fontSize: 'clamp(38px,7.5vw,54px)', color: v2.oliveDark, margin: 0, letterSpacing: '0.01em' }}>
          Confirma tu Asistencia
        </h2>
        <p style={{ fontFamily: "'Jost', sans-serif", fontWeight: 300, fontSize: 14, lineHeight: 1.8, color: v2.inkSoft, margin: '18px 0 0', textAlign: 'justify' }}>
          {hasResponded
            ? 'Puedes modificar tu respuesta las veces que quieras antes de la fecha límite.'
            : 'Nos encantaría contar con tu presencia. Ayúdanos a organizar todo con cariño confirmando antes de la fecha indicada.'}
        </p>
        {deadline && (
          <p style={{ fontFamily: "'Jost', sans-serif", fontWeight: 500, fontSize: 12, letterSpacing: '0.04em', color: v2.olive, margin: '20px 0 0' }}>
            Responder antes del <span style={{ fontFamily: "'Times New Roman', Times, serif", fontStyle: 'italic', fontSize: 14 }}>{formatShortDate(deadline)}</span>
          </p>
        )}
        {deadline && deadlineInvalidationMessage && (
          <p style={{ fontFamily: "'Jost', sans-serif", fontWeight: 300, fontSize: 14, lineHeight: 1.8, color: v2.inkSoft, margin: '14px auto 0', maxWidth: 420, textAlign: 'justify' }}>
            {deadlineInvalidationMessage}
          </p>
        )}
      </div>

      <div style={{ maxWidth: 440, margin: 'clamp(36px,7vw,48px) auto 0', background: v2.cardBg, border: `1px solid ${v2.border}`, borderRadius: 4, padding: 'clamp(26px,5vw,38px)', boxShadow: '0 14px 36px rgba(60,50,30,0.06)' }}>
        <div style={{ fontFamily: "'Cormorant Garamond', serif", fontStyle: 'italic', fontSize: 20, color: v2.ink, marginBottom: 26, paddingBottom: 14, borderBottom: `1px solid ${v2.border}` }}>
          {invitation.titularName}
        </div>

        {multiPerson ? (
          <>
            <label style={{ display: 'block', fontFamily: "'Jost', sans-serif", fontWeight: 400, fontSize: 10, letterSpacing: '0.2em', textTransform: 'uppercase', color: '#9a9484', marginBottom: 10 }}>
              ¿Asistirán?
            </label>
            <div style={{ display: 'flex', gap: 10, marginBottom: 22 }}>
              <button
                onClick={() => setAll(true)}
                style={{
                  flex: 1, padding: '12px 0', borderRadius: 3, cursor: 'pointer',
                  fontFamily: "'Jost', sans-serif", fontSize: 13, letterSpacing: '0.05em',
                  border: `1px solid ${v2.olive}`,
                  background: confirmedCount === persons.length ? v2.olive : 'transparent',
                  color: confirmedCount === persons.length ? '#fff' : v2.olive,
                  transition: 'all 0.2s ease',
                }}
              >
                Sí asistiremos
              </button>
              <button
                onClick={() => setAll(false)}
                style={{
                  flex: 1, padding: '12px 0', borderRadius: 3, cursor: 'pointer',
                  fontFamily: "'Jost', sans-serif", fontSize: 13, letterSpacing: '0.05em',
                  border: `1px solid ${v2.border}`,
                  background: confirmedCount === 0 ? '#efebe1' : 'transparent',
                  color: confirmedCount === 0 ? v2.ink : '#9a9484',
                  transition: 'all 0.2s ease',
                }}
              >
                No asistiremos
              </button>
            </div>

            <label style={{ display: 'block', fontFamily: "'Jost', sans-serif", fontWeight: 400, fontSize: 10, letterSpacing: '0.2em', textTransform: 'uppercase', color: '#9a9484', marginBottom: 10 }}>
              ¿Quiénes nos acompañarán?
            </label>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6, marginBottom: 10 }}>
              {persons.map(p => {
                const isSelected = selected.has(p.id)
                return (
                  <div
                    key={p.id}
                    style={{
                      display: 'flex', alignItems: 'center', gap: 10, width: '100%',
                      background: isSelected ? '#f2f4ec' : 'transparent',
                      border: `1px solid ${isSelected ? v2.olive : v2.border}`,
                      borderRadius: 3, padding: '11px 14px',
                      transition: 'all 0.2s ease',
                    }}
                  >
                    <button
                      onClick={() => togglePerson(p.id)}
                      aria-pressed={isSelected}
                      style={{
                        display: 'flex', alignItems: 'center', gap: 0, flex: p.isPlusOne ? '0 0 auto' : 1, minWidth: 0, textAlign: 'left',
                        background: 'transparent', border: 'none', padding: 0, cursor: 'pointer',
                      }}
                    >
                      <span style={{
                        flex: '0 0 18px', width: 18, height: 18, borderRadius: '50%',
                        border: `1px solid ${isSelected ? v2.olive : '#cfc9b8'}`,
                        background: isSelected ? v2.olive : 'transparent',
                        color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 11,
                      }}>
                        {isSelected ? '✓' : ''}
                      </span>
                      {!p.isPlusOne && (
                        <span style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 17, color: v2.ink, opacity: isSelected ? 1 : 0.45, marginLeft: 12 }}>
                          {p.name}
                        </span>
                      )}
                    </button>
                    {p.isPlusOne && (
                      <input
                        value={companionNames[p.id] || ''}
                        onChange={e => setCompanionNames(prev => ({ ...prev, [p.id]: e.target.value }))}
                        onClick={e => e.stopPropagation()}
                        placeholder="Nombre de tu acompañante (+1)"
                        style={{
                          flex: 1, minWidth: 0, fontFamily: "'Cormorant Garamond', serif", fontSize: 16,
                          color: v2.ink, border: 'none', borderBottom: `1px solid ${isSelected ? v2.olive : '#cfc9b8'}`,
                          borderRadius: 0, background: 'transparent',
                          padding: '0 0 4px', outline: 'none',
                        }}
                      />
                    )}
                  </div>
                )
              })}
            </div>
          </>
        ) : (
          <>
            <label style={{ display: 'block', fontFamily: "'Jost', sans-serif", fontWeight: 400, fontSize: 10, letterSpacing: '0.2em', textTransform: 'uppercase', color: '#9a9484', marginBottom: 10 }}>
              ¿Asistirás?
            </label>
            <div style={{ display: 'flex', gap: 10, marginBottom: 10 }}>
              <button
                onClick={() => setAll(true)}
                style={{
                  flex: 1, padding: '12px 0', borderRadius: 3, cursor: 'pointer',
                  fontFamily: "'Jost', sans-serif", fontSize: 13, letterSpacing: '0.05em',
                  border: `1px solid ${v2.olive}`,
                  background: confirmedCount > 0 ? v2.olive : 'transparent',
                  color: confirmedCount > 0 ? '#fff' : v2.olive,
                  transition: 'all 0.2s ease',
                }}
              >
                Sí asistiré
              </button>
              <button
                onClick={() => setAll(false)}
                style={{
                  flex: 1, padding: '12px 0', borderRadius: 3, cursor: 'pointer',
                  fontFamily: "'Jost', sans-serif", fontSize: 13, letterSpacing: '0.05em',
                  border: `1px solid ${v2.border}`,
                  background: confirmedCount === 0 ? '#efebe1' : 'transparent',
                  color: confirmedCount === 0 ? v2.ink : '#9a9484',
                  transition: 'all 0.2s ease',
                }}
              >
                No asistiré
              </button>
            </div>
            {persons[0]?.isPlusOne && (
              <input
                value={companionNames[persons[0].id] || ''}
                onChange={e => setCompanionNames(prev => ({ ...prev, [persons[0].id]: e.target.value }))}
                placeholder="Nombre de tu acompañante (+1)"
                style={{
                  width: '100%', boxSizing: 'border-box', fontFamily: "'Cormorant Garamond', serif", fontSize: 16,
                  color: v2.ink, border: `1px solid ${v2.border}`, borderRadius: 3, background: '#fff',
                  padding: '10px 12px', outline: 'none', marginBottom: 10,
                }}
              />
            )}
          </>
        )}

        <p style={{ fontFamily: "'Jost', sans-serif", fontWeight: 300, fontSize: 12, fontStyle: 'italic', color: '#9a9484', margin: '14px 0 24px', lineHeight: 1.6 }}>
          {multiPerson
            ? `Pases confirmados: ${confirmedCount} de ${persons.length}.`
            : 'Selecciona una opción para confirmar tu respuesta.'}
        </p>

        <label style={{ display: 'block', fontFamily: "'Jost', sans-serif", fontWeight: 400, fontSize: 10, letterSpacing: '0.2em', textTransform: 'uppercase', color: '#9a9484', marginBottom: 10 }}>
          Mensaje (opcional)
        </label>
        <textarea
          value={message}
          onChange={e => setMessage(e.target.value)}
          rows={3}
          placeholder="Déjanos unas palabras..."
          style={{
            width: '100%', boxSizing: 'border-box', fontFamily: "'Cormorant Garamond', serif", fontSize: 16,
            color: v2.ink, border: `1px solid ${v2.border}`, borderRadius: 3, background: v2.ivory,
            padding: 12, outline: 'none', resize: 'vertical', marginBottom: 24,
          }}
        />

        {error && (
          <div style={{ padding: 10, marginBottom: 16, fontSize: 13, borderRadius: 3, background: '#fbf0ee', color: '#9e4a35' }}>{error}</div>
        )}

        <div style={{ display: 'flex', gap: 10 }}>
          {hasResponded && (
            <button
              onClick={() => setMode('thanks')}
              disabled={loading}
              style={{
                flex: '0 0 auto', background: 'transparent', color: v2.inkSoft, border: `1px solid ${v2.border}`, borderRadius: 3,
                fontFamily: "'Jost', sans-serif", fontSize: 13, fontWeight: 500, letterSpacing: '0.08em', textTransform: 'uppercase',
                padding: '0 18px', cursor: loading ? 'default' : 'pointer',
              }}
            >
              Cancelar
            </button>
          )}
          <button
            onClick={handleSubmit}
            disabled={loading}
            style={{
              flex: 1, background: v2.oliveDark, color: '#fdf9ef', border: 'none', borderRadius: 3,
              fontFamily: "'Jost', sans-serif", fontSize: 13, fontWeight: 500, letterSpacing: '0.12em', textTransform: 'uppercase',
              padding: 16, cursor: loading ? 'default' : 'pointer', opacity: loading ? 0.7 : 1,
            }}
          >
            {loading ? 'Enviando...' : hasResponded ? 'Actualizar respuesta' : 'Enviar respuesta'}
          </button>
        </div>
      </div>
    </section>
  )
}
