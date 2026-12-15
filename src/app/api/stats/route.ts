import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { MAX_GUESTS, countPersonSlots, countConfirmedSlots } from '@/lib/utils'

export async function GET() {
  const invitations = await prisma.invitation.findMany({
    include: { persons: true },
  })

  let rejectedCount = 0
  let acceptedCount = 0
  let pendingCount = 0

  for (const inv of invitations) {
    if (inv.status === 'ACCEPTED') acceptedCount++
    else if (inv.status === 'REJECTED') rejectedCount++
    else pendingCount++
  }

  // Los niños son 2x1 a nivel global (todas las invitaciones juntas), no por
  // invitación — dos niños de invitaciones distintas sí forman una pareja.
  // Por eso hay que juntar primero a todas las personas y redondear una sola
  // vez, en vez de sumar un countXSlots ya redondeado invitación por invitación.
  const allPersons = invitations.flatMap(inv => inv.persons)
  const confirmedSlots = countConfirmedSlots(allPersons)
  const pendingSlots = countPersonSlots(allPersons.filter(p => p.status === 'PENDING'))

  const usedSlots = confirmedSlots + pendingSlots
  const available = MAX_GUESTS - usedSlots

  return NextResponse.json({
    total: MAX_GUESTS,
    confirmed: confirmedSlots,
    pending: pendingSlots,
    available: Math.max(0, available),
    invitations: {
      accepted: acceptedCount,
      pending: pendingCount,
      rejected: rejectedCount,
      total: invitations.length,
    },
  })
}
