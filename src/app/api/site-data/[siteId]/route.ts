import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function GET(
  request: NextRequest,
  { params }: { params: { siteId: string } }
) {
  try {
    const siteId = params.siteId

    const site = await db.site.findUnique({
      where: { siteId }
    })

    if (!site) {
      return NextResponse.json({ error: 'Site not found' }, { status: 404 })
    }

    return NextResponse.json({
      siteId: site.siteId,
      html: site.html,
      css: site.css,
      isPublished: site.isPublished,
      customDomain: site.customDomain,
      createdAt: site.createdAt,
      updatedAt: site.updatedAt
    })
  } catch (error) {
    console.error('Site data fetch error:', error)
    return NextResponse.json({ error: 'Failed to fetch site data' }, { status: 500 })
  }
}
