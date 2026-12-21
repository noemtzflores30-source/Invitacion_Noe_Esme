'use client'

import { useState } from 'react'
import Link from 'next/link'
import { Pencil, ExternalLink, MessageCircle } from 'lucide-react'

const SITE_URL = 'https://pmmd-esmeraldaynoe.com'

interface Person {
  id: string
  name: string
  isChild: boolean
  status: string
}

interface Invitation {
  id: string
  titularName: string
  invitedBy: string
  status: string
  createdAt: string | Date
  messageSent: boolean
  persons: Person[]
}

// Filter codes map to the person-level status they represent — an
// invitation matches a status filter if ANY of its people are in that
// status, not based on the invitation's own aggregate status.
const PERSON_STATUS_BY_FILTER: Record<string, string> = {
  ACCEPTED: 'CONFIRMED',
  PENDING: 'PENDING',
  REJECTED: 'REJECTED',
}

export default function GuestsListClient({ invitations, guestMessageTemplate }: { invitations: Invitation[]; guestMessageTemplate?: string }) {
  const [rows, setRows] = useState(invitations)
  const [search, setSearch] = useState('')
  const [filterStatus, setFilterStatus] = useState('ALL')
  const [filterInvitedBy, setFilterInvitedBy] = useState('ALL')
  const [sortOrder, setSortOrder] = useState<'current' | 'createdAsc'>('current')
  const [messageInv, setMessageInv] = useState<Invitation | null>(null)
  const [messageCopied, setMessageCopied] = useState(false)

  async function handleToggleSent(invId: string, sent: boolean) {
    setRows(prev => prev.map(inv => inv.id === invId ? { ...inv, messageSent: sent } : inv))
    try {
      await fetch(`/api/guests/${invId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messageSent: sent }),
      })
    } catch {
      setRows(prev => prev.map(inv => inv.id === invId ? { ...inv, messageSent: !sent } : inv))
    }
  }

  const filledMessage = messageInv
    ? (guestMessageTemplate ?? '')
        .replace(/{nombre}/g, messageInv.titularName)
        .replace(/{link}/g, `${SITE_URL}/invite/${messageInv.id}`)
    : ''

  async function handleCopyMessage() {
    try {
      await navigator.clipboard.writeText(filledMessage)
      setMessageCopied(true)
      setTimeout(() => setMessageCopied(false), 2000)
    } catch {
      // clipboard access denied — the textarea with the message is still visible to copy manually
    }
  }

  const personStatus = PERSON_STATUS_BY_FILTER[filterStatus] || null

  const filtered = rows.filter(inv => {
    const matchSearch = !search ||
      inv.titularName.toLowerCase().includes(search.toLowerCase()) ||
      inv.persons.some(p => p.name.toLowerCase().includes(search.toLowerCase()))
    const matchStatus = personStatus === null || inv.persons.some(p => p.status === personStatus)
    const matchInvitedBy = filterInvitedBy === 'ALL' || inv.invitedBy === filterInvitedBy
    return matchSearch && matchStatus && matchInvitedBy
  })

  const sorted = sortOrder === 'createdAsc'
    ? [...filtered].sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime())
    : filtered

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-serif text-3xl" style={{ color: 'var(--brown-dark)' }}>Invitados</h1>
          <p className="text-sm mt-1" style={{ color: 'var(--brown-mid)' }}>
            {rows.length} invitaciones registradas
          </p>
        </div>
        <Link
          href="/admin/guests/new"
          className="px-5 py-2.5 rounded-lg text-sm font-semibold text-white hover:opacity-90 transition-all"
          style={{ background: 'var(--gold-dark)' }}
        >
          + Nuevo invitado
        </Link>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-2xl p-4 flex flex-wrap gap-4" style={{ border: '1px solid var(--border)' }}>
        <input
          type="text"
          placeholder="Buscar por titular o persona..."
          value={search}
          onChange={e => setSearch(e.target.value)}
          className="flex-1 min-w-40 px-4 py-2 rounded-lg text-sm outline-none"
          style={{ background: 'var(--cream)', border: '1px solid var(--gold-light)', color: 'var(--brown-dark)' }}
        />
        <select
          value={filterStatus}
          onChange={e => setFilterStatus(e.target.value)}
          className="px-4 py-2 rounded-lg text-sm outline-none"
          style={{ background: 'var(--cream)', border: '1px solid var(--gold-light)', color: 'var(--brown-dark)' }}
        >
          <option value="ALL">Todos los estados</option>
          <option value="ACCEPTED">Aceptaron</option>
          <option value="PENDING">Pendientes</option>
          <option value="REJECTED">Rechazaron</option>
        </select>
        <select
          value={filterInvitedBy}
          onChange={e => setFilterInvitedBy(e.target.value)}
          className="px-4 py-2 rounded-lg text-sm outline-none"
          style={{ background: 'var(--cream)', border: '1px solid var(--gold-light)', color: 'var(--brown-dark)' }}
        >
          <option value="ALL">Todos los novios</option>
          <option value="NOE">Invitados de Noe</option>
          <option value="ESME">Invitados de Esme</option>
        </select>
        <select
          value={sortOrder}
          onChange={e => setSortOrder(e.target.value as 'current' | 'createdAsc')}
          className="px-4 py-2 rounded-lg text-sm outline-none"
          style={{ background: 'var(--cream)', border: '1px solid var(--gold-light)', color: 'var(--brown-dark)' }}
        >
          <option value="current">Orden actual</option>
          <option value="createdAsc">Orden de creación</option>
        </select>
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl shadow-sm overflow-hidden" style={{ border: '1px solid var(--border)' }}>
        {filtered.length === 0 ? (
          <div className="py-12 text-center text-sm" style={{ color: 'var(--brown-mid)' }}>
            No se encontraron invitados
          </div>
        ) : (
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr style={{ borderBottom: '1px solid var(--border)', background: 'var(--cream)' }}>
                {['Titular', 'Personas', personStatus === null ? 'Confirmados' : 'Coinciden', 'Invitado por', 'Estado', 'Enviada', 'Acciones'].map(h => (
                  <th key={h} className="text-left text-xs font-semibold uppercase tracking-wider px-6 py-3" style={{ color: 'var(--brown-mid)' }}>
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y" style={{ borderColor: 'var(--border)' }}>
              {sorted.map(inv => {
                  const total = inv.persons.length
                  const matchCount = personStatus === null
                    ? inv.persons.filter(p => p.status === 'CONFIRMED').length
                    : inv.persons.filter(p => p.status === personStatus).length
                  const editHref = personStatus === null
                    ? `/admin/guests/${inv.id}`
                    : `/admin/guests/${inv.id}?status=${personStatus}`
                  return (
                    <tr key={inv.id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-6 py-4">
                        <p className="font-medium text-sm whitespace-nowrap" style={{ color: 'var(--brown-dark)' }}>{inv.titularName}</p>
                      </td>
                      <td className="px-6 py-4 text-sm whitespace-nowrap" style={{ color: 'var(--brown-mid)' }}>{total}</td>
                      <td className="px-6 py-4 text-sm font-medium whitespace-nowrap" style={{ color: 'var(--brown-dark)' }}>
                        {matchCount}/{total}
                      </td>
                      <td className="px-6 py-4">
                        <span
                          className="text-xs px-2 py-0.5 rounded-full whitespace-nowrap"
                          style={{
                            background: inv.invitedBy === 'NOE' ? '#eff6ff' : '#fdf4ff',
                            color: inv.invitedBy === 'NOE' ? '#1d4ed8' : '#7e22ce',
                          }}
                        >
                          {inv.invitedBy === 'NOE' ? 'Noe' : 'Esme'}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <StatusBadge status={personStatus === null ? inv.status : filterStatus} />
                      </td>
                      <td className="px-6 py-4">
                        <input
                          type="checkbox"
                          checked={inv.messageSent}
                          onChange={e => handleToggleSent(inv.id, e.target.checked)}
                          title="Marcar si ya le enviamos la invitación"
                          className="w-4 h-4 rounded cursor-pointer"
                          style={{ accentColor: 'var(--gold-dark)' }}
                        />
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex gap-2 whitespace-nowrap">
                          <Link
                            href={editHref}
                            title="Editar"
                            aria-label="Editar"
                            className="flex items-center justify-center p-2 rounded-lg transition-all hover:opacity-80"
                            style={{ background: 'var(--cream-dark)', color: 'var(--brown-mid)' }}
                          >
                            <Pencil size={15} />
                          </Link>
                          <Link
                            href={`/invite/${inv.id}`}
                            target="_blank"
                            title="Ver invitación"
                            aria-label="Ver invitación"
                            className="flex items-center justify-center p-2 rounded-lg transition-all hover:opacity-80"
                            style={{ background: 'var(--gold-light)', color: 'var(--brown-dark)' }}
                          >
                            <ExternalLink size={15} />
                          </Link>
                          <button
                            onClick={() => { setMessageInv(inv); setMessageCopied(false) }}
                            title="Ver mensaje"
                            aria-label="Ver mensaje"
                            className="flex items-center justify-center p-2 rounded-lg transition-all hover:opacity-80"
                            style={{ background: 'var(--cream-dark)', color: 'var(--brown-dark)' }}
                          >
                            <MessageCircle size={15} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  )
              })}
            </tbody>
          </table>
        </div>
        )}
      </div>

      {messageInv && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ background: 'rgba(0,0,0,0.45)' }}>
          <div className="bg-white rounded-2xl p-6 max-w-lg w-full space-y-4" style={{ border: '1px solid var(--border)' }}>
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-semibold" style={{ color: 'var(--brown-dark)' }}>Mensaje para {messageInv.titularName}</h3>
              <button
                onClick={() => setMessageInv(null)}
                className="text-sm hover:opacity-70 transition-opacity"
                style={{ color: 'var(--brown-mid)', background: 'transparent', border: 'none', cursor: 'pointer' }}
              >
                ✕
              </button>
            </div>
            <textarea
              readOnly
              value={filledMessage}
              rows={6}
              className="w-full px-4 py-2.5 rounded-lg text-sm outline-none resize-none"
              style={{ background: 'var(--cream)', border: '1px solid var(--gold-light)', color: 'var(--brown-dark)' }}
            />
            <p className="text-xs" style={{ color: 'var(--brown-mid)', opacity: 0.7 }}>
              Para editarlo antes de copiarlo, entra al detalle del invitado.
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setMessageInv(null)}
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

function StatusBadge({ status }: { status: string }) {
  const map: Record<string, { label: string; bg: string; color: string }> = {
    ACCEPTED: { label: 'Aceptó', bg: '#f0fdf4', color: '#16a34a' },
    PENDING: { label: 'Pendiente', bg: '#fffbeb', color: '#d97706' },
    REJECTED: { label: 'Rechazó', bg: '#fef2f2', color: '#dc2626' },
  }
  const s = map[status] || map.PENDING
  return (
    <span className="text-xs px-2.5 py-1 rounded-full font-medium" style={{ background: s.bg, color: s.color }}>
      {s.label}
    </span>
  )
}
