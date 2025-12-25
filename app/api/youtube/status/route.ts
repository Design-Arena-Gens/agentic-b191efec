import { NextResponse } from 'next/server'
import { Storage } from '@/lib/storage'

export async function GET() {
  try {
    const tokens = await Storage.getTokens()
    return NextResponse.json({ connected: !!tokens })
  } catch (error) {
    console.error('Status check error:', error)
    return NextResponse.json({ connected: false })
  }
}
