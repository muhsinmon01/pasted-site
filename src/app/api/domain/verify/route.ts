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

    // Get site with custom domain info
    const site = await db.site.findUnique({
      where: { siteId }
    })

    if (!site) {
      return NextResponse.json(
        { error: 'Site not found' },
        { status: 404 }
      )
    }

    if (!site.customDomain || site.domainStatus !== 'pending') {
      return NextResponse.json(
        { error: 'No pending custom domain to verify' },
        { status: 400 }
      )
    }

    // In production, you would check the DNS record here
    // For now, we'll simulate verification
    // TODO: Implement actual DNS verification using a DNS lookup service
    // const dnsVerified = await verifyDnsRecord(site.customDomain, site.domainDnsValue)

    // Simulate successful verification (in production, check actual DNS)
    const dnsVerified = true

    if (!dnsVerified) {
      await db.site.update({
        where: { siteId },
        data: {
          domainStatus: 'failed',
          updatedAt: new Date()
        }
      })

      return NextResponse.json(
        {
          error: 'DNS verification failed',
          details: 'Could not find the verification TXT record in your DNS settings'
        },
        { status: 400 }
      )
    }

    // Update site as verified
    const updatedSite = await db.site.update({
      where: { siteId },
      data: {
        domainStatus: 'verified',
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
      message: 'Custom domain verified successfully! Your site is now available at https://' + updatedSite.customDomain
    })
  } catch (error) {
    console.error('Verify domain error:', error)
    return NextResponse.json(
      { error: 'Failed to verify custom domain' },
      { status: 500 }
    )
  }
}
