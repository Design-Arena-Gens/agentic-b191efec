import { NextRequest, NextResponse } from 'next/server'
import { getTokensFromCode } from '@/lib/youtube'
import { Storage } from '@/lib/storage'

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const code = searchParams.get('code')

    if (!code) {
      return NextResponse.redirect(new URL('/?error=no_code', request.url))
    }

    const tokens = await getTokensFromCode(code)
    await Storage.setTokens(tokens)

    return NextResponse.redirect(new URL('/?success=connected', request.url))
  } catch (error) {
    console.error('Callback error:', error)
    return NextResponse.redirect(new URL('/?error=auth_failed', request.url))
  }
}
