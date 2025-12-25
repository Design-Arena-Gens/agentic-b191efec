import { NextResponse } from 'next/server'
import { Storage } from '@/lib/storage'

export async function GET() {
  try {
    const videos = await Storage.getVideos()
    return NextResponse.json({ videos })
  } catch (error) {
    console.error('Error fetching videos:', error)
    return NextResponse.json({ error: 'Failed to fetch videos' }, { status: 500 })
  }
}
