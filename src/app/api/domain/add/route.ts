import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function POST(request: NextRequest) {
  try {
    const { siteId, customDomain } = await request.json()

    if (!siteId || !customDomain) {
      return NextResponse.json(
        { error: 'Site ID and custom domain are required' },
        { status: 400 }
      )
    }

    // Validate domain format
    const domainRegex = /^(?:[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?\.)+[a-zA-Z]{2,}$/
    if (!domainRegex.test(customDomain)) {
      return NextResponse.json(
        { error: 'Invalid domain format' },
        { status: 400 }
      )
    }

    // Remove protocol and www prefix
    const cleanDomain = customDomain
      .replace(/^https?:\/\//, '')
      .replace(/^www\./, '')
      .split('/')[0]
      .toLowerCase()

    // Check if domain is already in use
    const existingDomain = await db.site.findUnique({
      where: { customDomain: cleanDomain }
    })

    if (existingDomain && existingDomain.siteId !== siteId) {
      return NextResponse.json(
        { error: 'Domain is already in use' },
        { status: 409 }
      )
    }

    // Check if site exists
    const site = await db.site.findUnique({
      where: { siteId }
    })

    if (!site) {
      return NextResponse.json(
        { error: 'Site not found' },
        { status: 404 }
      )
    }

    // Generate DNS verification token
    const dnsValue = `pasted-site-verification=${Math.random().toString(36).substring(2, 15)}`

    // Update site with custom domain
    const updatedSite = await db.site.update({
      where: { siteId },
      data: {
        customDomain: cleanDomain,
        domainStatus: 'pending',
        domainDnsValue: dnsValue,
        updatedAt: new Date()
      }
    })

    return NextResponse.json({
      success: true,
      site: {
        siteId: updatedSite.siteId,
        customDomain: updatedSite.customDomain,
        domainStatus: updatedSite.domainStatus,
        dnsValue: dnsValue
      },
      instructions: {
        dnsRecord: dnsValue,
        dnsType: 'TXT',
        dnsHost: '_pasted-verification',
        dnsNote: 'Add this TXT record to your domain DNS settings to verify ownership'
      }
    })
  } catch (error) {
    console.error('Add domain error:', error)
    return NextResponse.json(
      { error: 'Failed to add custom domain' },
      { status: 500 }
    )
  }
}
