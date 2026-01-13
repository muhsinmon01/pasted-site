import { NextRequest, NextResponse } from 'next/server'

interface ValidationError {
  line?: number
  column?: number
  message: string
  severity: 'error' | 'warning'
}

export async function POST(request: NextRequest) {
  try {
    const { html, css } = await request.json()

    const errors: ValidationError[] = []

    // Validate HTML
    if (!html || html.trim().length === 0) {
      errors.push({
        message: 'HTML content cannot be empty',
        severity: 'error'
      })
    } else {
      // Check for dangerous content
      const dangerousPatterns = [
        { pattern: /<script[^>]*>.*?<\/script>/gis, message: 'JavaScript is not allowed' },
        { pattern: /javascript:/gi, message: 'javascript: protocol is not allowed' },
        { pattern: /on\w+\s*=/gi, message: 'Inline event handlers (onclick, onload, etc.) are not allowed' },
        { pattern: /<iframe/i, message: 'iframe tags are not allowed' },
        { pattern: /<object/i, message: 'object tags are not allowed' },
        { pattern: /<embed/i, message: 'embed tags are not allowed' },
        { pattern: /<form/i, message: 'form tags are not allowed' },
        { pattern: /eval\s*\(/gi, message: 'eval() is not allowed' },
        { pattern: /document\.(write|cookie)/gi, message: 'document.write and document.cookie are not allowed' },
      ]

      dangerousPatterns.forEach(({ pattern, message }) => {
        const matches = html.match(pattern)
        if (matches) {
          errors.push({
            message: `${message} (found ${matches.length} occurrence(s))`,
            severity: 'error'
          })
        }
      })

      const externalScriptPattern = /src\s*=\s*["']https?:\/\/[^"']*\.js["']/gi
      const scriptMatches = html.match(externalScriptPattern)
      if (scriptMatches) {
        errors.push({
          message: `External JavaScript files are not allowed (found ${scriptMatches.length})`,
          severity: 'error'
        })
      }
    }

    if (css && css.trim().length > 0) {
      const cssDangerousPatterns = [
        { pattern: /expression\s*\(/gi, message: 'CSS expressions are not allowed' },
        { pattern: /javascript:/gi, message: 'javascript: in CSS is not allowed' },
        { pattern: /@import\s+url\s*\(/gi, message: '@import with url() is not allowed' },
      ]

      cssDangerousPatterns.forEach(({ pattern, message }) => {
        const matches = css.match(pattern)
        if (matches) {
          errors.push({
            message: `CSS: ${message} (found ${matches.length} occurrence(s))`,
            severity: 'error'
          })
        }
      })
    }

    if (html && !errors.some(e => e.message.includes('JavaScript'))) {
      const htmlLower = html.toLowerCase()
      const hasHtmlTag = htmlLower.includes('<html')
      const hasBodyTag = htmlLower.includes('<body')

      if (hasHtmlTag && !htmlLower.includes('</html>')) {
        errors.push({
          message: 'Missing closing </html> tag',
          severity: 'warning'
        })
      }

      if (hasBodyTag && !htmlLower.includes('</body>')) {
        errors.push({
          message: 'Missing closing </body> tag',
          severity: 'warning'
        })
      }

      const openTags = (html.match(/<([a-z][a-z0-9]*)[^>]*>/gi) || []).map(t => t.replace(/<|>/g, '').split(' ')[0])
      const closeTags = (html.match(/<\/([a-z][a-z0-9]*)>/gi) || []).map(t => t.replace(/<\/|>/g, ''))

      const voidElements = ['img', 'br', 'hr', 'input', 'meta', 'link', 'area', 'base', 'col', 'command', 'embed', 'keygen', 'param', 'source', 'track', 'wbr']

      openTags.forEach(tag => {
        const tagName = tag.toLowerCase()
        if (!voidElements.includes(tagName)) {
          const openCount = openTags.filter(t => t.toLowerCase() === tagName).length
          const closeCount = closeTags.filter(t => t.toLowerCase() === tagName).length
          if (openCount > closeCount) {
            errors.push({
              message: `Unclosed <${tagName}> tag (opened ${openCount} times, closed ${closeCount} times)`,
              severity: 'warning'
            })
          }
        }
      })

      const unquotedAttrPattern = /\s([a-z-]+)=\s*([^\s"'>]+)/gi
      let match
      while ((match = unquotedAttrPattern.exec(html)) !== null) {
        errors.push({
          message: `Unquoted attribute value: ${match[1]}="${match[2]}"`,
          severity: 'warning'
        })
      }
    }

    const MAX_SIZE = 256 * 1024
    const totalSize = (html?.length || 0) + (css?.length || 0)
    if (totalSize > MAX_SIZE) {
      errors.push({
        message: `Content exceeds maximum size limit (${(totalSize / 1024).toFixed(1)}KB / 256KB)`,
        severity: 'error'
      })
    }

    const isValid = !errors.some(e => e.severity === 'error')

    return NextResponse.json({
      isValid,
      errors,
      warnings: errors.filter(e => e.severity === 'warning').length
    })
  } catch (error) {
    console.error('Validation error:', error)
    return NextResponse.json(
      { error: 'Failed to validate code', isValid: false, errors: [{ message: 'Validation service error', severity: 'error' as const }] },
      { status: 500 }
    )
  }
}
