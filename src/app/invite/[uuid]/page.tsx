import { prisma } from '@/lib/prisma'
import { notFound } from 'next/navigation'
import InvitationView from '@/components/invitation/InvitationView'
import InvitationViewV2 from '@/components/invitation/v2/InvitationViewV2'

// Always fetch fresh data — this page reads live DB state, must never be
// statically prerendered at build time (would freeze admin edits / RSVPs).
export const dynamic = 'force-dynamic'

// The admin's "usar diseño clásico (v1)" toggle decides which design this
// guest's personal link shows — v2 by default. /invite/[uuid]/v1 and
// /invite/[uuid]/v2 always render their fixed design, for previewing the
// one that currently isn't the default.
export default async function PersonalizedInvitePage({
  params,
}: {
  params: Promise<{ uuid: string }>
}) {
  const { uuid } = await params

  const invitation = await prisma.invitation.findUnique({
    where: { id: uuid },
    include: { persons: true },
  })

  if (!invitation) notFound()

  const config = await prisma.eventConfig.findUnique({ where: { id: 'main' } })
  const deadline = invitation.deadlineType === 'SECONDARY'
    ? config?.secondaryDeadline
    : config?.primaryDeadline

  if (config?.useV1Design) {
    const configData = {
      eventDate: config.eventDate,
      venueName: config.venueName,
      venueAddress: config.venueAddress,
      venueMapUrl: config.venueMapUrl,
      venueLat: config.venueLat,
      venueLng: config.venueLng,
      ceremonyTime: config.ceremonyTime,
      receptionTime: config.receptionTime,
      itinerary: JSON.parse(config.itinerary) as { time: string; event: string; note?: string }[],
      coverImageUrl: config.coverImageUrl,
      galleryImages: JSON.parse(config.galleryImages) as string[],
      dressCode: config.dressCode,
      additionalInfo: config.additionalInfo,
      deadline: deadline || null,
      blessingText: config.blessingText,
      monogramImageUrl: config.monogramImageUrl,
      brideFatherName: config.brideFatherName,
      brideMotherName: config.brideMotherName,
      groomFatherName: config.groomFatherName,
      groomMotherName: config.groomMotherName,
      dressCodeDetail: config.dressCodeDetail,
      prohibitedColors: JSON.parse(config.prohibitedColors) as { name: string; hex: string }[],
      giftMessage: config.giftMessage,
      noticeTitle: config.noticeTitle,
      noticeText: config.noticeText,
      noticeTextAdults: config.noticeTextAdults,
      deadlineInvalidationMessage: config.deadlineInvalidationMessage,
      backgroundMusicUrl: config.backgroundMusicUrl,
    }
    return (
      <InvitationView
        invitation={{
          id: invitation.id,
          titularName: invitation.titularName,
          status: invitation.status,
          persons: invitation.persons.map(p => ({
            id: p.id,
            name: p.name,
            isChild: p.isChild,
            isPlusOne: p.isPlusOne,
            status: p.status,
          })),
        }}
        config={configData}
      />
    )
  }

  const configData = config ? {
    eventDate: config.eventDate,
    venueName: config.venueName,
    venueAddress: config.venueAddress,
    venueMapUrl: config.venueMapUrl,
    venueLat: config.venueLat,
    venueLng: config.venueLng,
    ceremonyTime: config.ceremonyTime,
    receptionTime: config.receptionTime,
    itinerary: JSON.parse(config.itinerary) as { time: string; event: string; note?: string; imageUrl?: string }[],
    coverImageUrl: config.coverImageUrl,
    galleryImages: JSON.parse(config.galleryImages) as string[],
    venuePhotoUrl: config.venuePhotoUrl,
    galleryImagesV2: JSON.parse(config.galleryImagesV2) as string[],
    dressCode: config.dressCode,
    dressCodeDetail: config.dressCodeDetail,
    prohibitedColors: JSON.parse(config.prohibitedColors) as { name: string; hex: string }[],
    deadline: deadline || null,
    blessingText: config.blessingText,
    brideFatherName: config.brideFatherName,
    brideMotherName: config.brideMotherName,
    groomFatherName: config.groomFatherName,
    groomMotherName: config.groomMotherName,
    giftMessage: config.giftMessage,
    noticeTitle: config.noticeTitle,
    noticeText: config.noticeText,
    noticeTextAdults: config.noticeTextAdults,
    deadlineInvalidationMessage: config.deadlineInvalidationMessage,
    godparentsText: config.godparentsText,
    formalInviteText: config.formalInviteText,
    adultsOnlyText: config.adultsOnlyText,
    giftTableUrl: config.giftTableUrl,
    bankAccountInfo: config.bankAccountInfo,
    sharedAlbumUrl: config.sharedAlbumUrl,
    countdownQuoteText: config.countdownQuoteText,
    backgroundMusicUrl: config.backgroundMusicUrl,
  } : null

  return (
    <InvitationViewV2
      invitation={{
        id: invitation.id,
        titularName: invitation.titularName,
        status: invitation.status,
        guestMessage: invitation.guestMessage,
        persons: invitation.persons.map(p => ({
          id: p.id,
          name: p.name,
          isChild: p.isChild,
          isPlusOne: p.isPlusOne,
          status: p.status,
        })),
      }}
      config={configData}
    />
  )
}
