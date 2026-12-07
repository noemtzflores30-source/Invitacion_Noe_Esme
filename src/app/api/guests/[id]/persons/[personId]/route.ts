import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { recomputeInvitationStatus } from '@/lib/recomputeInvitationStatus'

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string; personId: string }> }
) {
  const { id, personId } = await params

  const persons = await prisma.invitedPerson.findMany({ where: { invitationId: id } })
  const target = persons.find(p => p.id === personId)
  if (!target) return NextResponse.json({ error: 'No encontrado' }, { status: 404 })

  // Removing the only remaining person leaves an invitation with nobody in
  // it, which doesn't make sense to keep around — delete the whole
  // invitation instead (cascade already removes the person with it).
  if (persons.length === 1) {
    await prisma.invitation.delete({ where: { id } })
    return NextResponse.json({ invitationDeleted: true })
  }

  await prisma.invitedPerson.delete({ where: { id: personId } })
  const updated = await recomputeInvitationStatus(id)
  return NextResponse.json(updated)
}
