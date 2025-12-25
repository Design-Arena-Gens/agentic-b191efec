import { NextRequest, NextResponse } from 'next/server'
import { Storage } from '@/lib/storage'
import { randomUUID } from 'crypto'

export async function GET() {
  try {
    const schedules = await Storage.getSchedules()
    return NextResponse.json({ schedules })
  } catch (error) {
    console.error('Error fetching schedules:', error)
    return NextResponse.json({ error: 'Failed to fetch schedules' }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const { time, topic } = await request.json()

    if (!time) {
      return NextResponse.json({ error: 'Time is required' }, { status: 400 })
    }

    const schedule = {
      id: randomUUID(),
      time,
      enabled: true,
      topic,
    }

    await Storage.addSchedule(schedule)

    return NextResponse.json({ schedule }, { status: 201 })
  } catch (error) {
    console.error('Error creating schedule:', error)
    return NextResponse.json({ error: 'Failed to create schedule' }, { status: 500 })
  }
}
