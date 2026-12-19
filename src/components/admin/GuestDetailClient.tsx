'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { countPersonSlots } from '@/lib/utils'

interface TableAssignment {
  table: { tableNumber: number; name?: string | null }
}

interface Person {
  id: string
  name: string
  isChild: boolean
  isPlusOne?: boolean
  status: string
  rejectionReason?: string | null
  tableAssignment?: TableAssignment | null
}

interface Invitation {
  id: string
  titularName: string
  invitedBy: string
  status: string
  deadlineType: string
  notes?: string | null
  guestMessage?: string | null
  persons: Person[]
}

const STATUS_FILTER_LABEL: Record<string, string> = {
  CONFIRMED: 'aceptaron',
  PENDING: 'están pendientes',
  REJECTED: 'rechazaron',
}

function newTempId() {
  return `temp-${Math.random().toString(36).slice(2)}${Date.now()}`
}

export default function GuestDetailClient({
  invitation,
  availableSlots,
  statusFilter,
  guestMessageTemplate,
}: {
  invitation: Invitation
  availableSlots: number
  statusFilter?: string
  guestMessageTemplate?: string
}) {
  const router = useRouter()
  const [titularName, setTitularName] = useState(invitation.titularName)
  const [invitedBy, setInvitedBy] = useState(invitation.invitedBy)
  const [deadlineType, setDeadlineType] = useState(invitation.deadlineType)
  const [notes, setNotes] = useState(invitation.notes || '')
  const [invStatus, setInvStatus] = useState(invitation.status)
  const [initialStatus] = useState(invitation.status)
  const [persons, setPersons] = useState(invitation.persons.map(p => ({ ...p })))
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [deleting, setDeleting] = useState(false)
  const [deleteTarget, setDeleteTarget] = useState<Person | null>(null)
  const [deletingPerson, setDeletingPerson] = useState(false)
  const [messageCopied, setMessageCopied] = useState(false)
  const [customMessage, setCustomMessage] = useState<string | null>(null)
  const [showMessageModal, setShowMessageModal] = useState(false)
  const [origin] = useState(() => typeof window !== 'undefined' ? window.location.origin : '')

  const isNew = (p: { id: string }) => p.id.startsWith('temp-')
  const realPersons = persons.filter(p => !isNew(p))
  const newCount = persons.length - realPersons.length
  const slotsNeeded = countPersonSlots(persons.filter(p => p.name.trim() || p.isPlusOne))
  const slotsOk = slotsNeeded <= availableSlots

  function updatePersonStatus(id: string, status: string) {
    setPersons(prev => prev.map(p => p.id === id ? { ...p, status } : p))
  }

  function updatePersonField(id: string, field: 'name' | 'isChild', value: string | boolean) {
    setPersons(prev => prev.map(p => p.id === id ? { ...p, [field]: value } : p))
  }

  function addPerson() {
    setError('')
    setPersons(prev => [...prev, { id: newTempId(), name: '', isChild: false, isPlusOne: false, status: 'PENDING' }])
  }

  function addPlusOne() {
    setError('')
    setPersons(prev => [...prev, { id: newTempId(), name: '', isChild: false, isPlusOne: true, status: 'PENDING' }])
  }

  function removeNewPerson(id: string) {
    setPersons(prev => prev.filter(p => p.id !== id))
  }

  async function handleSave() {
    if (newCount > 0 && !slotsOk) {
      setError(`Superas el límite de lugares disponibles (${availableSlots}).`)
      return
    }

    setLoading(true)
    setError('')
    setSuccess('')

    const res = await fetch(`/api/guests/${invitation.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        titularName,
        invitedBy,
        deadlineType,
        notes,
        // Only send an explicit status override when the admin actually
        // touched the "Estado general" select. Otherwise the server
        // recomputes it from the person statuses below — sending the
        // untouched (stale) value here would clobber that recomputation.
        status: invStatus !== initialStatus ? invStatus : undefined,
        persons: realPersons.map(p => ({
          id: p.id,
          status: p.status,
          name: p.name,
          isChild: p.isChild,
        })),
        newPersons: persons.filter(isNew).map(p => ({
          name: p.name,
          isChild: p.isChild,
          isPlusOne: p.isPlusOne,
        })),
      }),
    })

    if (res.ok) {
      if (newCount > 0) {
        // The new people now have real database ids that this component's
        // local state doesn't know about — reload so everything (ids,
        // available slots) comes fresh from the server instead of trying
        // to reconcile temp- ids by hand.
        window.location.reload()
        return
      }
      const data = await res.json()
      setInvStatus(data.status)
      setSuccess('Guardado correctamente')
      router.refresh()
    } else {
      const data = await res.json()
      setError(data.error || 'Error al guardar')
    }
    setLoading(false)
  }

  async function handleDelete() {
    if (!confirm('¿Eliminar esta invitación permanentemente?')) return
    setDeleting(true)
    await fetch(`/api/guests/${invitation.id}`, { method: 'DELETE' })
    router.push('/admin/guests')
  }

  async function confirmDeletePerson() {
    if (!deleteTarget) return
    if (isNew(deleteTarget)) {
      removeNewPerson(deleteTarget.id)
      setDeleteTarget(null)
      return
    }
    setDeletingPerson(true)
    const res = await fetch(`/api/guests/${invitation.id}/persons/${deleteTarget.id}`, { method: 'DELETE' })
    const data = await res.json()
    setDeletingPerson(false)
    if (data.invitationDeleted) {
      router.push('/admin/guests')
      return
    }
    setPersons(prev => prev.filter(p => p.id !== deleteTarget.id))
    setSuccess('Persona eliminada correctamente')
    setDeleteTarget(null)
    router.refresh()
  }

  const confirmed = persons.filter(p => p.status === 'CONFIRMED').length
  const total = persons.length

  const isValidFilter = statusFilter === 'CONFIRMED' || statusFilter === 'PENDING' || statusFilter === 'REJECTED'
  const displayedPersons = isValidFilter ? persons.filter(p => p.status === statusFilter) : persons

  const messageTemplate = customMessage ?? guestMessageTemplate ?? ''
  const personalizedLink = `${origin}/invite/${invitation.id}`
  const filledMessage = messageTemplate
    .replace(/{nombre}/g, titularName)
    .replace(/{link}/g, personalizedLink)

  async function handleCopyMessage() {
    try {
      await navigator.clipboard.writeText(filledMessage)
      setMessageCopied(true)
      setTimeout(() => setMessageCopied(false), 2000)
    } catch {
      setError('No se pudo copiar el mensaje. Selecciónalo y cópialo manualmente.')
    }
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
        <div className="min-w-0">
          <button
            onClick={() => router.back()}
            className="text-sm hover:opacity-70 transition-opacity"
            style={{ color: 'var(--gold-dark)', background: 'transparent', border: 'none', padding: 0, cursor: 'pointer' }}
          >
            ← Volver
          </button>
          <h1 className="font-serif text-3xl mt-2 break-words" style={{ color: 'var(--brown-dark)' }}>
            {invitation.titularName}
          </h1>
          <p className="text-sm mt-1" style={{ color: 'var(--brown-mid)' }}>
            {isValidFilter
              ? `${displayedPersons.length}/${total} personas ${STATUS_FILTER_LABEL[statusFilter!]}`
              : `${confirmed}/${total} personas confirmadas`}
          </p>
        </div>
        <div className="flex gap-2">
          <Link
            href={`/invite/${invitation.id}`}
            target="_blank"
            className="px-4 py-2 rounded-lg text-sm font-medium hover:opacity-80 transition-all whitespace-nowrap"
            style={{ background: 'var(--gold-light)', color: 'var(--brown-dark)' }}
          >
            Ver invitación ↗
          </Link>
          <button
            onClick={() => setShowMessageModal(true)}
            className="px-4 py-2 rounded-lg text-sm font-medium hover:opacity-80 transition-all whitespace-nowrap"
            style={{ background: 'var(--cream-dark)', color: 'var(--brown-dark)' }}
          >
            Mensaje
          </button>
        </div>
      </div>

      {/* Form */}
      <div className="bg-white rounded-2xl p-6 space-y-5" style={{ border: '1px solid var(--border)' }}>
        <h2 className="font-semibold" style={{ color: 'var(--brown-dark)' }}>Datos generales</h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium mb-1.5" style={{ color: 'var(--brown-mid)' }}>Titular</label>
            <input
              value={titularName}
              onChange={e => setTitularName(e.target.value)}
              className="w-full px-4 py-2.5 rounded-lg text-sm outline-none"
              style={{ background: 'var(--cream)', border: '1px solid var(--gold-light)', color: 'var(--brown-dark)' }}
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1.5" style={{ color: 'var(--brown-mid)' }}>Estado general</label>
            <select
              value={invStatus}
              onChange={e => setInvStatus(e.target.value)}
              className="w-full px-4 py-2.5 rounded-lg text-sm outline-none"
              style={{ background: 'var(--cream)', border: '1px solid var(--gold-light)', color: 'var(--brown-dark)' }}
            >
              <option value="PENDING">Pendiente</option>
              <option value="ACCEPTED">Aceptado</option>
              <option value="REJECTED">Rechazado</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1.5" style={{ color: 'var(--brown-mid)' }}>Invitado por</label>
            <select
              value={invitedBy}
              onChange={e => setInvitedBy(e.target.value)}
              className="w-full px-4 py-2.5 rounded-lg text-sm outline-none"
              style={{ background: 'var(--cream)', border: '1px solid var(--gold-light)', color: 'var(--brown-dark)' }}
            >
              <option value="NOE">Noe</option>
              <option value="ESME">Esme</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1.5" style={{ color: 'var(--brown-mid)' }}>Tipo de fecha límite</label>
            <select
              value={deadlineType}
              onChange={e => setDeadlineType(e.target.value)}
              className="w-full px-4 py-2.5 rounded-lg text-sm outline-none"
              style={{ background: 'var(--cream)', border: '1px solid var(--gold-light)', color: 'var(--brown-dark)' }}
            >
              <option value="PRIMARY">Fecha principal</option>
              <option value="SECONDARY">Fecha secundaria</option>
            </select>
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium mb-1.5" style={{ color: 'var(--brown-mid)' }}>Notas</label>
          <textarea
            value={notes}
            onChange={e => setNotes(e.target.value)}
            rows={2}
            className="w-full px-4 py-2.5 rounded-lg text-sm outline-none resize-none"
            style={{ background: 'var(--cream)', border: '1px solid var(--gold-light)', color: 'var(--brown-dark)' }}
          />
        </div>
      </div>

      {invitation.guestMessage && (
        <div className="bg-white rounded-2xl p-6" style={{ border: '1px solid var(--border)' }}>
          <h2 className="font-semibold mb-2" style={{ color: 'var(--brown-dark)' }}>Mensaje del invitado</h2>
          <p className="text-sm italic" style={{ color: 'var(--brown-mid)' }}>&ldquo;{invitation.guestMessage}&rdquo;</p>
        </div>
      )}

      {/* Persons */}
      <div className="bg-white rounded-2xl p-6 space-y-4" style={{ border: '1px solid var(--border)' }}>
        <div className="flex items-center justify-between flex-wrap gap-2">
          <h2 className="font-semibold" style={{ color: 'var(--brown-dark)' }}>Personas invitadas</h2>
          <div className="flex items-center gap-3">
            {isValidFilter && (
              <Link
                href={`/admin/guests/${invitation.id}`}
                className="text-xs hover:opacity-70 transition-opacity"
                style={{ color: 'var(--gold-dark)' }}
              >
                Ver todos ({total})
              </Link>
            )}
            <span className="text-xs whitespace-nowrap" style={{ color: slotsOk ? 'var(--gold-dark)' : '#dc2626' }}>
              {slotsNeeded} / {availableSlots} lugares
            </span>
          </div>
        </div>
        {isValidFilter && (
          <p className="text-xs -mt-2" style={{ color: 'var(--brown-mid)' }}>
            Mostrando solo quienes {STATUS_FILTER_LABEL[statusFilter!]}.
          </p>
        )}
        {!slotsOk && (
          <div className="p-3 rounded-lg text-xs" style={{ background: '#fef2f2', color: '#dc2626' }}>
            ⚠ Superas los {availableSlots} lugares disponibles. Recuerda: 2 niños = 1 lugar.
          </div>
        )}
        <div className="space-y-3">
          {displayedPersons.length === 0 && (
            <p className="text-sm text-center py-4" style={{ color: 'var(--brown-mid)' }}>
              Nadie en esta categoría.
            </p>
          )}
          {displayedPersons.map(p => (
            <div
              key={p.id}
              className="flex flex-wrap items-center gap-3 p-4 rounded-xl"
              style={{ background: 'var(--cream)', border: '1px solid var(--gold-light)' }}
            >
              <div className="flex-1 min-w-[180px] space-y-1.5">
                <div className="flex items-center gap-2">
                  <input
                    value={p.name}
                    onChange={e => updatePersonField(p.id, 'name', e.target.value)}
                    placeholder={p.isPlusOne ? 'El invitado escribirá el nombre' : 'Nombre'}
                    className="flex-1 min-w-[140px] px-3 py-2 rounded-lg text-sm outline-none"
                    style={{ background: 'white', border: '1px solid var(--gold-light)', color: 'var(--brown-dark)' }}
                  />
                  {p.isPlusOne && (
                    <span className="text-xs px-2 py-0.5 rounded-full whitespace-nowrap shrink-0" style={{ background: 'var(--sage-light)', color: 'var(--brown-dark)' }}>
                      +1
                    </span>
                  )}
                  {isNew(p) && (
                    <span className="text-xs px-2 py-0.5 rounded-full whitespace-nowrap shrink-0" style={{ background: '#e0f2fe', color: '#0369a1' }}>
                      nuevo
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-3">
                  {!p.isPlusOne && (
                    <label className="flex items-center gap-2 text-xs cursor-pointer whitespace-nowrap" style={{ color: 'var(--brown-mid)' }}>
                      <input
                        type="checkbox"
                        checked={p.isChild}
                        onChange={e => updatePersonField(p.id, 'isChild', e.target.checked)}
                        className="w-3.5 h-3.5 rounded"
                        style={{ accentColor: 'var(--gold)' }}
                      />
                      Menor 8 años
                    </label>
                  )}
                  {p.tableAssignment && (
                    <span className="text-xs" style={{ color: 'var(--brown-mid)' }}>
                      Mesa {p.tableAssignment.table.tableNumber}
                    </span>
                  )}
                </div>
              </div>
              <select
                value={p.status}
                onChange={e => updatePersonStatus(p.id, e.target.value)}
                className="px-3 py-1.5 rounded-lg text-xs outline-none shrink-0"
                style={{ background: 'white', border: '1px solid var(--gold-light)', color: 'var(--brown-dark)' }}
              >
                <option value="PENDING">Pendiente</option>
                <option value="CONFIRMED">Confirmado</option>
                <option value="REJECTED">Rechazado</option>
              </select>
              <button
                type="button"
                onClick={() => setDeleteTarget(p)}
                className="w-8 h-8 rounded-lg flex items-center justify-center text-sm hover:opacity-80 transition-opacity shrink-0"
                style={{ background: '#fef2f2', color: '#dc2626' }}
                title="Eliminar persona"
              >
                ✕
              </button>
            </div>
          ))}
        </div>

        <div className="flex flex-wrap gap-4 pt-1">
          <button
            type="button"
            onClick={addPerson}
            className="flex items-center gap-2 text-sm font-medium transition-all hover:opacity-80"
            style={{ color: 'var(--gold-dark)' }}
          >
            + Agregar persona
          </button>
          <button
            type="button"
            onClick={addPlusOne}
            className="flex items-center gap-2 text-sm font-medium transition-all hover:opacity-80"
            style={{ color: 'var(--gold-dark)' }}
          >
            + Agregar un +1 (sin nombre)
          </button>
        </div>
      </div>

      {error && <div className="p-4 rounded-lg text-sm" style={{ background: '#fef2f2', color: '#dc2626' }}>{error}</div>}
      {success && <div className="p-4 rounded-lg text-sm" style={{ background: '#f0fdf4', color: '#16a34a' }}>{success}</div>}

      <div className="flex gap-3">
        <button
          onClick={handleDelete}
          disabled={deleting}
          className="px-5 py-3 rounded-lg text-sm font-semibold transition-all hover:opacity-80 disabled:opacity-60"
          style={{ background: '#fef2f2', color: '#dc2626' }}
        >
          {deleting ? 'Eliminando...' : 'Eliminar'}
        </button>
        <div className="flex-1" />
        <button
          onClick={handleSave}
          disabled={loading}
          className="px-8 py-3 rounded-lg text-sm font-semibold text-white transition-all hover:opacity-90 disabled:opacity-60"
          style={{ background: 'var(--gold-dark)' }}
        >
          {loading ? 'Guardando...' : 'Guardar cambios'}
        </button>
      </div>

      {deleteTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ background: 'rgba(0,0,0,0.45)' }}>
          <div className="bg-white rounded-2xl p-6 max-w-sm w-full space-y-4" style={{ border: '1px solid var(--border)' }}>
            {realPersons.length <= 1 && !isNew(deleteTarget) ? (
              <>
                <h3 className="font-semibold" style={{ color: '#dc2626' }}>Esto eliminará toda la invitación</h3>
                <p className="text-sm" style={{ color: 'var(--brown-mid)' }}>
                  {deleteTarget.name || 'Esta persona (+1)'} es la única persona en esta invitación. Al eliminarla
                  se eliminará la invitación completa, no solo a esta persona. Esta acción no se puede deshacer.
                </p>
              </>
            ) : (
              <>
                <h3 className="font-semibold" style={{ color: 'var(--brown-dark)' }}>
                  ¿Eliminar a {deleteTarget.name || 'esta persona (+1)'}?
                </h3>
                <p className="text-sm" style={{ color: 'var(--brown-mid)' }}>
                  Esta acción no se puede deshacer.
                </p>
              </>
            )}
            <div className="flex gap-3">
              <button
                onClick={() => setDeleteTarget(null)}
                className="flex-1 py-2.5 rounded-lg text-sm font-semibold transition-all hover:opacity-80"
                style={{ background: 'var(--cream-dark)', color: 'var(--brown-mid)' }}
              >
                Cancelar
              </button>
              <button
                onClick={confirmDeletePerson}
                disabled={deletingPerson}
                className="flex-1 py-2.5 rounded-lg text-sm font-semibold text-white transition-all hover:opacity-90 disabled:opacity-60"
                style={{ background: '#dc2626' }}
              >
                {deletingPerson ? 'Eliminando...' : 'Eliminar'}
              </button>
            </div>
          </div>
        </div>
      )}

      {showMessageModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ background: 'rgba(0,0,0,0.45)' }}>
          <div className="bg-white rounded-2xl p-6 max-w-lg w-full space-y-4" style={{ border: '1px solid var(--border)' }}>
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-semibold" style={{ color: 'var(--brown-dark)' }}>Mensaje para el invitado</h3>
              <button
                onClick={() => setShowMessageModal(false)}
                className="text-sm hover:opacity-70 transition-opacity"
                style={{ color: 'var(--brown-mid)', background: 'transparent', border: 'none', cursor: 'pointer' }}
              >
                ✕
              </button>
            </div>
            <textarea
              suppressHydrationWarning
              value={filledMessage}
              onChange={e => setCustomMessage(e.target.value)}
              rows={6}
              className="w-full px-4 py-2.5 rounded-lg text-sm outline-none resize-none"
              style={{ background: 'var(--cream)', border: '1px solid var(--gold-light)', color: 'var(--brown-dark)' }}
            />
            <p className="text-xs" style={{ color: 'var(--brown-mid)', opacity: 0.7 }}>
              Puedes editarlo libremente antes de copiarlo. La plantilla general se define en Configuración.
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setShowMessageModal(false)}
                className="flex-1 py-2.5 rounded-lg text-sm font-semibold transition-all hover:opacity-80"
                style={{ background: 'var(--cream-dark)', color: 'var(--brown-mid)' }}
              >
                Cerrar
              </button>
              <button
                onClick={handleCopyMessage}
                className="flex-1 py-2.5 rounded-lg text-sm font-semibold transition-all hover:opacity-90"
                style={{ background: messageCopied ? '#16a34a' : 'var(--gold-dark)', color: '#fff' }}
              >
                {messageCopied ? '✓ Copiado' : 'Copiar mensaje'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
