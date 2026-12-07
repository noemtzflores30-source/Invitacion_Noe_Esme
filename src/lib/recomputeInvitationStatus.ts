import { prisma } from '@/lib/prisma'

// Re-derives an invitation's aggregate status from its persons' individual
// statuses — same rule used right after any person status change (RSVP
// submission, admin edit, or a person being removed): all rejected ->
// REJECTED, at least one confirmed with nobody left pending -> ACCEPTED,
// anything else -> PENDING. Shared by the admin PUT and the per-person
// DELETE endpoint so they never drift apart.
export async function recomputeInvitationStatus(invitationId: string) {
  const freshPersons = await prisma.invitedPerson.findMany({ where: { invitationId } })
  const allRejected = freshPersons.length > 0 && freshPersons.every(p => p.status === 'REJECTED')
  const anyConfirmed = freshPersons.some(p => p.status === 'CONFIRMED')
  const anyPending = freshPersons.some(p => p.status === 'PENDING')

  let newStatus = 'PENDING'
  if (allRejected) newStatus = 'REJECTED'
  else if (anyConfirmed && !anyPending) newStatus = 'ACCEPTED'
  else if (anyConfirmed) newStatus = 'ACCEPTED'

  return prisma.invitation.update({
    where: { id: invitationId },
    data: { status: newStatus },
    include: { persons: true },
  })
}
