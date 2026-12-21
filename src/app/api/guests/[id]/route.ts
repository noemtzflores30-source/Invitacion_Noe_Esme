import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { MAX_GUESTS } from '@/lib/utils'
import { recomputeInvitationStatus } from '@/lib/recomputeInvitationStatus'

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  const invitation = await prisma.invitation.findUnique({
    where: { id },
    include: { persons: { include: { tableAssignment: { include: { table: true } } } } },
  })
  if (!invitation) return NextResponse.json({ error: 'No encontrado' }, { status: 404 })
  return NextResponse.json(invitation)
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  const body = await request.json()
  const { titularName, invitedBy, deadlineType, notes, status, persons, newPersons } = body

  // Adding people to an already-created invitation must respect the same
  // 190-guest / "2 children = 1 slot" rule as creating one from scratch —
  // only the slots used by OTHER invitations count against the limit, so
  // editing this one never gets blocked by its own existing people.
  if (newPersons?.length) {
    const own = await prisma.invitedPerson.findMany({ where: { invitationId: id } })
    const others = await prisma.invitedPerson.findMany({ where: { invitationId: { not: id } } })

    const slotsOf = (list: { isChild: boolean; status?: string }[]) => {
      const active = list.filter(p => p.status !== 'REJECTED')
      const adults = active.filter(p => !p.isChild).length
      const children = active.filter(p => p.isChild).length
      return adults + Math.ceil(children / 2)
    }

    const othersUsed = slotsOf(others)
    const newOwnTotal = slotsOf([...own, ...newPersons])
    if (othersUsed + newOwnTotal > MAX_GUESTS) {
      const available = Math.max(0, MAX_GUESTS - othersUsed - slotsOf(own))
      return NextResponse.json({
        error: `No hay suficientes lugares. Disponibles: ${available}, requeridos: ${slotsOf(newPersons)}`,
      }, { status: 400 })
    }
  }

  await prisma.invitation.update({
    where: { id },
    data: {
      ...(titularName && { titularName }),
      ...(invitedBy && { invitedBy }),
      ...(deadlineType && { deadlineType }),
      ...(notes !== undefined && { notes }),
      ...(status && { status }),
    },
  })

  // Update existing person statuses/fields if provided
  if (persons) {
    for (const p of persons) {
      if (p.id) {
        await prisma.invitedPerson.update({
          where: { id: p.id },
          data: {
            ...(p.status && { status: p.status }),
            ...(p.rejectionReason !== undefined && { rejectionReason: p.rejectionReason }),
            ...(p.name !== undefined && { name: p.name }),
            ...(p.isChild !== undefined && { isChild: p.isChild }),
          },
        })
      }
    }
  }

  // Create any newly added people
  if (newPersons?.length) {
    await prisma.invitedPerson.createMany({
      data: newPersons.map((p: { name: string; isChild: boolean; isPlusOne?: boolean }) => ({
        invitationId: id,
        name: p.isPlusOne ? (p.name || '') : p.name,
        isChild: p.isChild || false,
        isPlusOne: !!p.isPlusOne,
      })),
    })
  }

  const updated = status
    ? await prisma.invitation.update({ where: { id }, data: { status }, include: { persons: true } })
    : await recomputeInvitationStatus(id)

  return NextResponse.json(updated)
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  const { messageSent } = await request.json()
  const updated = await prisma.invitation.update({
    where: { id },
    data: { messageSent: !!messageSent },
  })
  return NextResponse.json(updated)
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  await prisma.invitation.delete({ where: { id } })
  return NextResponse.json({ ok: true })
}
