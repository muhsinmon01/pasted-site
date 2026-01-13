import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function GET(
  request: NextRequest,
  { params }: { params: { siteId: string } }
) {
  try {
    const siteId = params.siteId

    // Check if there's a site with this custom domain
    const site = await db.site.findFirst({
      where: {
        OR: [
          { siteId: siteId },
          { customDomain: siteId }
        ]
      }
    })

    if (!site) {
      return new NextResponse('Site not found', { status: 404 })
    }

    let html = site.html
    if (site.css) {
      html = `<style>\n${site.css}\n</style>\n${html}`
    }

    return new NextResponse(html, {
      status: 200,
      headers: {
        'Content-Type': 'text/html; charset=utf-8',
        'Cache-Control': 'public, max-age=3600',
        'X-Content-Type-Options': 'nosniff',
        'X-Frame-Options': 'SAMEORIGIN',
      }
    })
  } catch (error) {
    console.error('Site fetch error:', error)
    return new NextResponse('Internal server error', { status: 500 })
  }
}
