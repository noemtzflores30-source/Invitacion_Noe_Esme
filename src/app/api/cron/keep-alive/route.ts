import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

// Supabase's free tier pauses a project after ~7 days with no database
// activity. Vercel Cron (configured in vercel.json) hits this route daily
// so the project never goes idle long enough to trigger that. The query
// itself is throwaway — only its side effect of touching the DB matters.
export async function GET(request: NextRequest) {
  // Vercel sends `Authorization: Bearer $CRON_SECRET` on cron-triggered
  // requests when CRON_SECRET is set in the project's env vars. Checking it
  // (when configured) stops this public endpoint from being used by anyone
  // else to spam the database; without it configured, the check is skipped
  // so this still works before that env var is set up.
  const cronSecret = process.env.CRON_SECRET
  if (cronSecret) {
    const auth = request.headers.get('authorization')
    if (auth !== `Bearer ${cronSecret}`) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }
  }

  await prisma.$queryRawUnsafe('SELECT 1')

  return NextResponse.json({ ok: true, pingedAt: new Date().toISOString() })
}
