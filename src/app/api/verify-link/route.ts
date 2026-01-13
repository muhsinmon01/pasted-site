import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const token = searchParams.get('token')

    if (!token) {
      return NextResponse.json(
        { error: 'Token is required' },
        { status: 400 }
      )
    }

    const magicLink = await db.magicLink.findUnique({
      where: { token },
      include: { user: true }
    })

    if (!magicLink) {
      return NextResponse.json(
        { error: 'Invalid magic link' },
        { status: 400 }
      )
    }

    if (magicLink.expiresAt < new Date()) {
      await db.magicLink.delete({
        where: { token }
      })
      return NextResponse.json(
        { error: 'Magic link has expired' },
        { status: 400 }
      )
    }

    await db.magicLink.delete({
      where: { token }
    })

    return NextResponse.json({
      success: true,
      user: {
        id: magicLink.user?.id,
        email: magicLink.email,
        name: magicLink.user?.name
      }
    })
  } catch (error) {
    console.error('Verify link error:', error)
    return NextResponse.json(
      { error: 'Failed to verify magic link' },
      { status: 500 }
    )
  }
}
