import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function POST(request: NextRequest) {
  try {
    const { siteId } = await request.json()

    if (!siteId) {
      return NextResponse.json(
        { error: 'Site ID is required' },
        { status: 400 }
      )
    }

    // Get site
    const site = await db.site.findUnique({
      where: { siteId }
    })

    if (!site) {
      return NextResponse.json(
        { error: 'Site not found' },
        { status: 404 }
      )
    }

    if (!site.customDomain) {
      return NextResponse.json(
        { error: 'No custom domain configured for this site' },
        { status: 400 }
      )
    }

    // Remove custom domain
    const updatedSite = await db.site.update({
      where: { siteId },
      data: {
        customDomain: null,
        domainStatus: null,
        domainDnsValue: null,
        updatedAt: new Date()
      }
    })

    return NextResponse.json({
      success: true,
      site: {
        siteId: updatedSite.siteId,
        customDomain: updatedSite.customDomain,
        domainStatus: updatedSite.domainStatus
      },
      message: 'Custom domain removed successfully'
    })
  } catch (error) {
    console.error('Remove domain error:', error)
    return NextResponse.json(
      { error: 'Failed to remove custom domain' },
      { status: 500 }
    )
  }
}
