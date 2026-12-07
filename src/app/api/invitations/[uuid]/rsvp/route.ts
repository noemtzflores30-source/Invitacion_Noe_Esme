import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ uuid: string }> }
) {
  const { uuid } = await params
  const { confirmedPersonIds, message, companionNames } = await request.json()

  const invitation = await prisma.invitation.findUnique({
    where: { id: uuid },
    include: { persons: true },
  })

  if (!invitation) return NextResponse.json({ error: 'No encontrada' }, { status: 404 })

  // El invitado puede reenviar su respuesta cuantas veces quiera para
  // corregirla, siempre que todavía esté dentro del plazo — por eso ya no se
  // bloquea aquí por `status !== 'PENDING'`, solo por la fecha límite abajo.
  const config = await prisma.eventConfig.findUnique({ where: { id: 'main' } })
  const deadline = invitation.deadlineType === 'SECONDARY'
    ? config?.secondaryDeadline
    : config?.primaryDeadline

  if (deadline) {
    const dl = new Date(deadline + 'T23:59:59')
    if (new Date() > dl) {
      return NextResponse.json({ error: 'El plazo de respuesta ha vencido' }, { status: 400 })
    }
  }

  const confirmedSet = new Set(confirmedPersonIds as string[])
  const names: Record<string, string> = companionNames || {}

  // Un "+1" confirmado necesita un nombre — ya sea el que mandó el invitado
  // ahora, o el que ya se había guardado en un envío anterior.
  const missingCompanionName = invitation.persons.some(p => {
    if (!p.isPlusOne || !confirmedSet.has(p.id)) return false
    const name = (names[p.id] ?? p.name).trim()
    return !name
  })
  if (missingCompanionName) {
    return NextResponse.json({ error: 'Falta el nombre del acompañante (+1)' }, { status: 400 })
  }

  await Promise.all(
    invitation.persons.map(p =>
      prisma.invitedPerson.update({
        where: { id: p.id },
        data: {
          status: confirmedSet.has(p.id) ? 'CONFIRMED' : 'REJECTED',
          rejectionReason: confirmedSet.has(p.id) ? null : 'Declinó asistir',
          ...(p.isPlusOne && typeof names[p.id] === 'string' && names[p.id].trim()
            ? { name: names[p.id].trim() }
            : {}),
        },
      })
    )
  )

  const anyConfirmed = confirmedPersonIds.length > 0
  await prisma.invitation.update({
    where: { id: uuid },
    data: {
      status: anyConfirmed ? 'ACCEPTED' : 'REJECTED',
      guestMessage: typeof message === 'string' && message.trim() ? message.trim() : null,
    },
  })

  return NextResponse.json({ ok: true })
}
