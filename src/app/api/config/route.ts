import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET() {
  const config = await prisma.eventConfig.findUnique({ where: { id: 'main' } })
  if (!config) return NextResponse.json({ error: 'No configurado' }, { status: 404 })
  return NextResponse.json({
    ...config,
    itinerary: JSON.parse(config.itinerary),
    galleryImages: JSON.parse(config.galleryImages),
    galleryImagesV2: JSON.parse(config.galleryImagesV2),
    prohibitedColors: JSON.parse(config.prohibitedColors),
  })
}

export async function PUT(request: NextRequest) {
  const body = await request.json()
  const { itinerary, galleryImages, galleryImagesV2, prohibitedColors, ...rest } = body

  const updated = await prisma.eventConfig.upsert({
    where: { id: 'main' },
    update: {
      ...rest,
      itinerary: itinerary ? JSON.stringify(itinerary) : undefined,
      galleryImages: galleryImages ? JSON.stringify(galleryImages) : undefined,
      galleryImagesV2: galleryImagesV2 ? JSON.stringify(galleryImagesV2) : undefined,
      prohibitedColors: prohibitedColors ? JSON.stringify(prohibitedColors) : undefined,
    },
    create: {
      id: 'main',
      ...rest,
      itinerary: itinerary ? JSON.stringify(itinerary) : '[]',
      galleryImages: galleryImages ? JSON.stringify(galleryImages) : '[]',
      galleryImagesV2: galleryImagesV2 ? JSON.stringify(galleryImagesV2) : '[]',
      prohibitedColors: prohibitedColors ? JSON.stringify(prohibitedColors) : '[]',
    },
  })

  return NextResponse.json({
    ...updated,
    itinerary: JSON.parse(updated.itinerary),
    galleryImages: JSON.parse(updated.galleryImages),
    galleryImagesV2: JSON.parse(updated.galleryImagesV2),
    prohibitedColors: JSON.parse(updated.prohibitedColors),
  })
}
