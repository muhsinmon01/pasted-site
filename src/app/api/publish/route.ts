import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { v4 as uuidv4 } from 'uuid'

export async function POST(request: NextRequest) {
  try {
    const { html, css, siteId } = await request.json()

    if (!html || html.trim().length === 0) {
      return NextResponse.json(
        { error: 'HTML content is required' },
        { status: 400 }
      )
    }

    if (!siteId) {
      return NextResponse.json(
        { error: 'Site ID is required' },
        { status: 400 }
      )
    }

    const subdomain = siteId
    const url = `https://${subdomain}.pasted.site`

    const existingSite = await db.site.findUnique({
      where: { siteId }
    })

    if (existingSite) {
      await db.site.update({
        where: { siteId },
        data: {
          html,
          css: css || null,
          updatedAt: new Date()
        }
      })
    } else {
      await db.site.create({
        data: {
          siteId,
          html,
          css: css || null,
          isPublished: true
        }
      })
    }

    return NextResponse.json({
      success: true,
      url,
      siteId
    })
  } catch (error) {
    console.error('Publish error:', error)
    return NextResponse.json(
      { error: 'Failed to publish site' },
      { status: 500 }
    )
  }
}
