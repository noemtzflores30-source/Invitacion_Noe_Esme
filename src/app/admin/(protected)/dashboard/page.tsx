import { prisma } from '@/lib/prisma'
import { MAX_GUESTS, countConfirmedSlots, countPersonSlots } from '@/lib/utils'
import DashboardClient from '@/components/admin/DashboardClient'

// Always fetch fresh data — this page reads live DB state, must never be
// statically prerendered at build time (would freeze admin edits / RSVPs).
export const dynamic = 'force-dynamic'

async function getStats() {
  const invitations = await prisma.invitation.findMany({
    include: { persons: true },
    orderBy: { createdAt: 'desc' },
  })

  // Los niños son 2x1 a nivel global (todas las invitaciones juntas), no por
  // invitación — dos niños de invitaciones distintas sí forman una pareja.
  // Por eso hay que juntar primero a todas las personas y redondear una sola
  // vez, en vez de sumar un countXSlots ya redondeado invitación por invitación.
  const allPersons = invitations.flatMap(inv => inv.persons)
  const confirmedSlots = countConfirmedSlots(allPersons)
  const pendingSlots = countPersonSlots(allPersons.filter(p => p.status === 'PENDING'))

  const usedSlots = confirmedSlots + pendingSlots
  const available = Math.max(0, MAX_GUESTS - usedSlots)

  // Count invitations that have at least one person in each status, not the
  // invitation's aggregate status — a 3-person invite with 2 confirmed and
  // 1 rejected belongs in both the "Aceptaron" and "Rechazaron" buckets.
  const accepted = invitations.filter(i => i.persons.some(p => p.status === 'CONFIRMED')).length
  const pending = invitations.filter(i => i.persons.some(p => p.status === 'PENDING')).length
  const rejected = invitations.filter(i => i.persons.some(p => p.status === 'REJECTED')).length

  return {
    stats: { confirmedSlots, pendingSlots, available, usedSlots, accepted, pending, rejected },
    invitations,
  }
}

export default async function DashboardPage() {
  const { stats, invitations } = await getStats()
  const config = await prisma.eventConfig.findUnique({ where: { id: 'main' } })
  return <DashboardClient stats={stats} invitations={invitations} useV1Design={config?.useV1Design} />
}
