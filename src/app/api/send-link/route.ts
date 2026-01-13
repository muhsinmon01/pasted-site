import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { v4 as uuidv4 } from 'uuid'

export async function POST(request: NextRequest) {
  try {
    const { email, siteId } = await request.json()

    if (!email || !email.includes('@')) {
      return NextResponse.json(
        { error: 'Valid email is required' },
        { status: 400 }
      )
    }

    const token = uuidv4()
    const expiresAt = new Date(Date.now() + 15 * 60 * 1000) // 15 minutes

    let user = await db.user.findUnique({
      where: { email }
    })

    if (!user) {
      user = await db.user.create({
        data: { email }
      })
    }

    await db.magicLink.create({
      data: {
        email,
        token,
        expiresAt,
        userId: user.id
      }
    })

    if (siteId) {
      const existingSite = await db.site.findUnique({
        where: { siteId }
      })

      if (existingSite) {
        await db.site.update({
          where: { siteId },
          data: { userId: user.id }
        })
      }
    }

    // In production, you would send an email here
    // For demo purposes, we'll just return the magic link
    const magicLink = `${process.env.NEXTAUTH_URL || 'http://localhost:3000'}/api/verify-link?token=${token}`

    return NextResponse.json({
      success: true,
      message: 'Magic link sent successfully',
      // In production, remove this from response
      magicLink
    })
  } catch (error) {
    console.error('Magic link error:', error)
    return NextResponse.json(
      { error: 'Failed to send magic link' },
      { status: 500 }
    )
  }
}
