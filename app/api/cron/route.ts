import { NextRequest, NextResponse } from 'next/server'
import { checkSchedules } from '@/lib/scheduler'

// This endpoint can be called by Vercel Cron or external services
export async function GET(request: NextRequest) {
  try {
    // Verify authorization (optional but recommended)
    const authHeader = request.headers.get('authorization')
    const cronSecret = process.env.CRON_SECRET

    if (cronSecret && authHeader !== `Bearer ${cronSecret}`) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // Check and trigger scheduled videos
    await checkSchedules()

    return NextResponse.json({ success: true, message: 'Schedules checked' })
  } catch (error) {
    console.error('Cron job error:', error)
    return NextResponse.json({ error: 'Cron job failed' }, { status: 500 })
  }
}
