'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Badge } from '@/components/ui/badge'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Play, AlertTriangle, CheckCircle, XCircle, Loader2, Globe, Mail, Plus, Trash2, RefreshCw, Copy, Info, Zap, Shield, Sparkles, FileCode } from 'lucide-react'
import { toast } from 'sonner'
import { useDebounce } from '@reactuses/core'

export default function Home() {
  const [code, setCode] = useState(`<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>My Website</title>
  <style>
    body {
      font-family: 'Segoe UI', system-ui, -apple-system, sans-serif;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      min-height: 100vh;
      display: flex;
      align-items: center;
      justify-content: center;
      margin: 0;
      padding: 20px;
    }
    .container {
      background: rgba(255, 255, 255, 0.95);
      padding: 3rem;
      border-radius: 20px;
      box-shadow: 0 25px 80px rgba(0, 0, 0, 0.4);
      max-width: 600px;
      text-align: center;
      backdrop-filter: blur(10px);
    }
    h1 {
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
      background-clip: text;
      margin-bottom: 1.5rem;
      font-size: 2.5rem;
      font-weight: 800;
    }
    p {
      color: #4a5568;
      line-height: 1.8;
      margin-bottom: 2rem;
      font-size: 1.1rem;
    }
    button {
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      color: white;
      border: none;
      padding: 16px 48px;
      border-radius: 12px;
      font-size: 1.1rem;
      font-weight: 600;
      cursor: pointer;
      transition: all 0.3s ease;
      box-shadow: 0 4px 20px rgba(102, 126, 234, 0.4);
    }
    button:hover {
      transform: translateY(-3px);
      box-shadow: 0 8px 30px rgba(102, 126, 234, 0.6);
    }
  </style>
</head>
<body>
  <div class="container">
    <h1>🚀 Welcome to Pasted.site</h1>
    <p>Paste your HTML/CSS here and publish instantly to a free subdomain. No sign-up required!</p>
    <button>Get Started</button>
  </div>
</body>
</html>`)

  const [validationErrors, setValidationErrors] = useState<any[]>([])
  const [isPublishing, setIsPublishing] = useState(false)
  const [publishedUrl, setPublishedUrl] = useState<string | null>(null)
  const [siteId] = useState(() => Math.random().toString(36).substring(2, 10))
  const [showEmailInput, setShowEmailInput] = useState(false)
  const [email, setEmail] = useState('')
  const [isSendingLink, setIsSendingLink] = useState(false)
  const [showCustomDomain, setShowCustomDomain] = useState(false)
  const [customDomain, setCustomDomain] = useState('')
  const [domainInfo, setDomainInfo] = useState<any>(null)
  const [isAddingDomain, setIsAddingDomain] = useState(false)
  const [isVerifyingDomain, setIsVerifyingDomain] = useState(false)
  const [isRemovingDomain, setIsRemovingDomain] = useState(false)

  const debouncedCode = useDebounce(code, 500)

  const validateCode = async () => {
    try {
      const response = await fetch('/api/validate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          html: debouncedCode,
          css: ''
        })
      })

      const data = await response.json()
      const errors = data.errors || []
      setValidationErrors(errors)

      if (errors.length > 0) {
        return false
      }

      return true
    } catch (error) {
      console.error('Validation error:', error)
      toast.error('Failed to validate code')
      return false
    }
  }

  const handlePublish = async () => {
    const isValid = await validateCode()
    if (!isValid) {
      toast.error('Please fix validation errors before publishing')
      return
    }

    setIsPublishing(true)
    try {
      const response = await fetch('/api/publish', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          html: debouncedCode,
          css: '',
          siteId
        })
      })

      const data = await response.json()

      if (response.ok) {
        setPublishedUrl(data.url)
        toast.success('🎉 Site published successfully!')
      } else {
        toast.error(data.error || 'Failed to publish site')
      }
    } catch (error) {
      console.error('Publish error:', error)
      toast.error('Failed to publish site')
    } finally {
      setIsPublishing(false)
    }
  }

  const handleAddCustomDomain = async () => {
    if (!customDomain || !customDomain.includes('.')) {
      toast.error('Please enter a valid domain (e.g., yoursite.com)')
      return
    }

    setIsAddingDomain(true)
    try {
      const response = await fetch('/api/domain/add', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ siteId, customDomain })
      })

      const data = await response.json()

      if (response.ok) {
        setDomainInfo(data)
        toast.success('Custom domain added! Follow the DNS instructions to verify.')
      } else {
        toast.error(data.error || 'Failed to add custom domain')
      }
    } catch (error) {
      console.error('Add domain error:', error)
      toast.error('Failed to add custom domain')
    } finally {
      setIsAddingDomain(false)
    }
  }

  const handleVerifyDomain = async () => {
    setIsVerifyingDomain(true)
    try {
      const response = await fetch('/api/domain/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ siteId })
      })

      const data = await response.json()

      if (response.ok) {
        setDomainInfo({ ...domainInfo, ...data.site })
        toast.success(data.message || 'Domain verified successfully!')
      } else {
        toast.error(data.error || 'Failed to verify domain')
      }
    } catch (error) {
      console.error('Verify domain error:', error)
      toast.error('Failed to verify domain')
    } finally {
      setIsVerifyingDomain(false)
    }
  }

  const handleRemoveDomain = async () => {
    if (!confirm('Are you sure you want to remove this custom domain?')) {
      return
    }

    setIsRemovingDomain(true)
    try {
      const response = await fetch('/api/domain/remove', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ siteId })
      })

      const data = await response.json()

      if (response.ok) {
        setDomainInfo(null)
        setCustomDomain('')
        toast.success(data.message || 'Custom domain removed successfully')
      } else {
        toast.error(data.error || 'Failed to remove custom domain')
      }
    } catch (error) {
      console.error('Remove domain error:', error)
      toast.error('Failed to remove custom domain')
    } finally {
      setIsRemovingDomain(false)
    }
  }

  const handleSendEmail = async () => {
    if (!email || !email.includes('@')) {
      toast.error('Please enter a valid email')
      return
    }

    setIsSendingLink(true)
    try {
      const response = await fetch('/api/send-link', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, siteId })
      })

      if (response.ok) {
        toast.success('Check your email for the magic link!')
        setShowEmailInput(false)
      } else {
        toast.error('Failed to send magic link')
      }
    } catch (error) {
      console.error('Email error:', error)
      toast.error('Failed to send magic link')
    } finally {
      setIsSendingLink(false)
    }
  }

  const getPreviewContent = () => {
    return debouncedCode
  }

  return (
    <div className="min-h-screen flex flex-col relative overflow-hidden">
      {/* Animated Background */}
      <div className="fixed inset-0 bg-[#0a0a0f] grid-bg-animated pointer-events-none" />
      <div className="fixed inset-0 bg-gradient-to-br from-[#1a1a2e]/50 via-[#0a0a0f] to-[#16213e]/50 pointer-events-none" />

      {/* Glowing Orbs */}
      <div className="fixed top-20 left-20 w-96 h-96 bg-purple-600/20 rounded-full blur-3xl animate-pulse pointer-events-none" />
      <div className="fixed bottom-20 right-20 w-96 h-96 bg-cyan-500/20 rounded-full blur-3xl animate-pulse pointer-events-none" style={{ animationDelay: '1s' }} />
      <div className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-purple-600/10 rounded-full blur-3xl pointer-events-none" />

      {/* Header */}
      <header className="relative z-10 glass-strong border-b border-white/10">
        <div className="container mx-auto px-6 py-5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="relative">
                <div className="w-12 h-12 animated-gradient rounded-xl flex items-center justify-center glow-purple float-animation">
                  <span className="text-white font-bold text-2xl glow-text">P</span>
                </div>
                <div className="absolute inset-0 rounded-xl bg-gradient-to-br from-purple-600/50 to-cyan-500/50 blur-xl -z-10" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-purple-400 via-pink-400 to-cyan-400">
                  Pasted.site
                </h1>
                <p className="text-sm text-gray-400 flex items-center gap-2">
                  <Zap className="w-4 h-4" />
                  Paste → Live Website
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setShowCustomDomain(!showCustomDomain)}
                className="glass border-purple-500/30 text-purple-300 hover:bg-purple-500/20 hover:border-purple-500/50 hover:text-purple-200 transition-all"
              >
                <Globe className="w-4 h-4 mr-2" />
                {showCustomDomain ? 'Hide' : 'Custom Domain'}
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setShowEmailInput(!showEmailInput)}
                className="glass border-cyan-500/30 text-cyan-300 hover:bg-cyan-500/20 hover:border-cyan-500/50 hover:text-cyan-200 transition-all"
              >
                <Mail className="w-4 h-4 mr-2" />
                {showEmailInput ? 'Cancel' : 'Save to Account'}
              </Button>
              {showEmailInput && (
                <div className="flex items-center gap-2 glass-strong px-4 py-2 rounded-lg">
                  <input
                    type="email"
                    placeholder="your@email.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="bg-transparent border-none outline-none text-white placeholder-gray-500 w-64"
                    onKeyPress={(e) => e.key === 'Enter' && handleSendEmail()}
                  />
                  <Button
                    size="sm"
                    onClick={handleSendEmail}
                    disabled={isSendingLink}
                    className="animated-gradient hover:scale-105 transition-transform"
                  >
                    {isSendingLink ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Send Link'}
                  </Button>
                </div>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Main Editor Area */}
      <main className="relative z-10 flex-1 flex flex-col">
        {/* Custom Domain Panel */}
        {showCustomDomain && (
          <div className="border-b border-white/10 glass-strong">
            <div className="container mx-auto max-w-5xl px-6 py-6">
              <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-3">
                <Globe className="w-5 h-5 text-purple-400" />
                Custom Domain Setup
              </h3>

              {domainInfo ? (
                <div className="space-y-4">
                  {/* Domain Status */}
                  <div className="gradient-border rounded-xl p-6">
                    <div className="flex items-center justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          <span className="text-xl font-bold text-white">{domainInfo.site?.customDomain}</span>
                          <Badge
                            variant={domainInfo.site?.domainStatus === 'verified' ? 'default' : domainInfo.site?.domainStatus === 'pending' ? 'secondary' : 'destructive'}
                            className={
                              domainInfo.site?.domainStatus === 'verified'
                                ? 'bg-green-500/20 text-green-300 border-green-500/30'
                                : domainInfo.site?.domainStatus === 'pending'
                                ? 'bg-yellow-500/20 text-yellow-300 border-yellow-500/30'
                                : 'bg-red-500/20 text-red-300 border-red-500/30'
                            }
                          >
                            {domainInfo.site?.domainStatus || 'Unknown'}
                          </Badge>
                        </div>
                        <p className="text-gray-400">
                          {domainInfo.site?.domainStatus === 'verified'
                            ? 'Your site is now available at https://' + domainInfo.site.customDomain
                            : 'Verify your domain to activate it'}
                        </p>
                      </div>
                      <div className="flex gap-2">
                        {domainInfo.site?.domainStatus === 'pending' && (
                          <Button
                            size="sm"
                            onClick={handleVerifyDomain}
                            disabled={isVerifyingDomain}
                            className="animated-gradient"
                          >
                            {isVerifyingDomain ? <Loader2 className="w-4 h-4 animate-spin" /> : <RefreshCw className="w-4 h-4" />}
                          </Button>
                        )}
                        <Button
                          size="sm"
                          variant="destructive"
                          onClick={handleRemoveDomain}
                          disabled={isRemovingDomain}
                          className="bg-red-600 hover:bg-red-700"
                        >
                          {isRemovingDomain ? <Loader2 className="w-4 h-4 animate-spin" /> : <Trash2 className="w-4 h-4" />}
                        </Button>
                      </div>
                    </div>
                  </div>

                  {/* DNS Instructions */}
                  {domainInfo.site?.domainStatus === 'pending' && (
                    <div className="glass border-cyan-500/30 rounded-xl p-6">
                      <h4 className="font-medium text-cyan-300 mb-3 flex items-center gap-2">
                        <Info className="w-4 h-4" />
                        DNS Configuration Required
                      </h4>
                      <div className="space-y-3">
                        <p className="text-gray-300">Add this TXT record to your domain's DNS settings:</p>
                        <div className="flex items-center gap-3 glass-strong p-3 rounded-lg">
                          <code className="flex-1 font-mono text-sm text-cyan-300 break-all">{domainInfo.instructions?.dnsRecord}</code>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => {
                              navigator.clipboard.writeText(domainInfo.instructions?.dnsRecord)
                              toast.success('Copied to clipboard!')
                            }}
                            className="border-cyan-500/30 text-cyan-300 hover:bg-cyan-500/20"
                          >
                            <Copy className="w-4 h-4" />
                          </Button>
                        </div>
                        <div className="grid grid-cols-3 gap-4 text-sm text-gray-400">
                          <div>
                            <span className="font-medium text-cyan-300">Type:</span> TXT
                          </div>
                          <div>
                            <span className="font-medium text-cyan-300">Host:</span> _pasted-verification
                          </div>
                          <div>
                            <span className="font-medium text-cyan-300">Value:</span> See above
                          </div>
                        </div>
                        <p className="text-cyan-400 text-sm">DNS changes can take up to 24-48 hours to propagate.</p>
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <div className="flex gap-3">
                  <input
                    type="text"
                    placeholder="yourdomain.com"
                    value={customDomain}
                    onChange={(e) => setCustomDomain(e.target.value)}
                    className="flex-1 px-4 py-3 glass-strong rounded-lg border-white/10 text-white placeholder-gray-500 focus:border-purple-500/50 focus:ring-2 focus:ring-purple-500/20 outline-none transition-all"
                    onKeyPress={(e) => e.key === 'Enter' && handleAddCustomDomain()}
                  />
                  <Button
                    onClick={handleAddCustomDomain}
                    disabled={isAddingDomain}
                    className="animated-gradient px-6"
                  >
                    {isAddingDomain ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <>
                        <Plus className="w-4 h-4 mr-2" />
                        Add Domain
                      </>
                    )}
                  </Button>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Published Success Alert */}
        {publishedUrl && (
          <div className="border-b border-green-500/30 bg-green-950/50 backdrop-blur-sm px-6 py-4">
            <Alert className="border-green-500/50 bg-green-950/80 text-green-200">
              <CheckCircle className="h-4 w-4" />
              <AlertDescription>
                <div className="flex items-center gap-4">
                  <span className="font-medium text-green-300">Site published successfully!</span>
                  <a
                    href={publishedUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 bg-gradient-to-r from-green-600 to-cyan-600 text-white px-4 py-2 rounded-lg hover:from-green-500 hover:to-cyan-500 transition-all shadow-lg shadow-green-500/20"
                  >
                    <Globe className="w-4 h-4" />
                    {publishedUrl}
                  </a>
                </div>
              </AlertDescription>
            </Alert>
          </div>
        )}

        {/* Hero Section */}
        <div className="container mx-auto px-6 py-16">
          <div className="text-center max-w-4xl mx-auto">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass mb-8">
              <Sparkles className="w-4 h-4 text-purple-400" />
              <span className="text-sm text-gray-300">Next-Gen Static Site Hosting</span>
            </div>
            <h2 className="text-5xl md:text-7xl font-bold mb-6">
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-400 via-pink-400 to-cyan-400 glow-text">
                Paste. Publish.
              </span>
              <br />
              <span className="text-white">Go Live Instantly.</span>
            </h2>
            <p className="text-xl text-gray-400 mb-8 max-w-2xl mx-auto">
              Transform your HTML/CSS code into a live website in seconds. No signup, no servers, just pure performance.
            </p>
            <div className="flex flex-wrap justify-center gap-4 mb-12">
              <div className="flex items-center gap-2 px-4 py-2 glass rounded-lg">
                <FileCode className="w-4 h-4 text-purple-400" />
                <span className="text-sm text-gray-300">Static HTML/CSS</span>
              </div>
              <div className="flex items-center gap-2 px-4 py-2 glass rounded-lg">
                <Zap className="w-4 h-4 text-cyan-400" />
                <span className="text-sm text-gray-300">Instant Publish</span>
              </div>
              <div className="flex items-center gap-2 px-4 py-2 glass rounded-lg">
                <Shield className="w-4 h-4 text-green-400" />
                <span className="text-sm text-gray-300">Secure Validation</span>
              </div>
            </div>
          </div>
        </div>

        {/* Editor and Preview */}
        <div className="container mx-auto px-6 pb-8 flex-1">
          <div className="flex flex-col lg:flex-row gap-6 h-[700px]">
            {/* Editor Panel */}
            <div className="flex-1 glass-strong rounded-2xl overflow-hidden border border-white/10 flex flex-col">
              <div className="border-b border-white/10 bg-white/5 px-6 py-4 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <FileCode className="w-5 h-5 text-purple-400" />
                  <h2 className="font-semibold text-white">Code Editor</h2>
                  <span className="text-xs text-gray-400 px-2 py-1 glass rounded-full">HTML + CSS</span>
                </div>
                <div className="flex gap-3">
                  <Button
                    size="sm"
                    onClick={validateCode}
                    variant="outline"
                    className="glass border-yellow-500/30 text-yellow-300 hover:bg-yellow-500/20"
                  >
                    <AlertTriangle className="w-4 h-4 mr-2" />
                    Validate
                  </Button>
                  <Button
                    size="sm"
                    onClick={handlePublish}
                    disabled={isPublishing}
                    className="animated-gradient px-6"
                  >
                    {isPublishing ? (
                      <>
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                        Publishing...
                      </>
                    ) : (
                      <>
                        <Play className="w-4 h-4 mr-2" />
                        Publish
                      </>
                    )}
                  </Button>
                </div>
              </div>

              <Textarea
                value={code}
                onChange={(e) => setCode(e.target.value)}
                className="flex-1 font-mono text-sm resize-none border-0 focus-visible:ring-0 p-6 bg-transparent text-gray-200 placeholder-gray-600"
                placeholder="<!DOCTYPE html>&#10;<html>&#10;<head>&#10;  <meta charset='UTF-8'>&#10;  <title>My Website</title>&#10;  <style>&#10;    /* Your CSS here */&#10;  </style>&#10;</head>&#10;<body>&#10;  <!-- Your HTML here -->&#10;</body>&#10;</html>"
                spellCheck={false}
              />
            </div>

            {/* Preview Panel */}
            <div className="flex-1 glass-strong rounded-2xl overflow-hidden border border-white/10 flex flex-col">
              <div className="border-b border-white/10 bg-white/5 px-6 py-4 flex items-center gap-3">
                <Globe className="w-5 h-5 text-cyan-400" />
                <h2 className="font-semibold text-white">Live Preview</h2>
              </div>
              <div className="flex-1 bg-white rounded-b-2xl">
                <iframe
                  srcDoc={getPreviewContent()}
                  className="w-full h-full border-0"
                  sandbox="allow-same-origin"
                  title="Live Preview"
                />
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="relative z-10 glass border-t border-white/10 py-8 mt-auto">
        <div className="container mx-auto px-6">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="text-gray-400">
              <span className="font-bold text-white">Pasted.site</span> — Next-gen static site hosting
            </div>
            <div className="flex flex-wrap justify-center gap-4">
              <Badge variant="outline" className="glass border-purple-500/30 text-purple-300">Static Only (HTML/CSS)</Badge>
              <Badge variant="outline" className="glass border-cyan-500/30 text-cyan-300">No JS Execution</Badge>
              <Badge variant="outline" className="glass border-pink-500/30 text-pink-300">Free Subdomain</Badge>
              <Badge variant="outline" className="glass border-green-500/30 text-green-300">Custom Domain</Badge>
            </div>
          </div>
        </div>
      </footer>

      {/* Validation Error Popup */}
      <Dialog open={validationErrors.length > 0} onOpenChange={(open) => !open && setValidationErrors([])}>
        <DialogContent className="glass-strong border-red-500/30 text-white max-w-lg">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-3 text-red-300">
              <XCircle className="w-6 h-6" />
              Validation Errors
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-3 mt-4">
            <p className="text-gray-300">
              Found <span className="text-red-300 font-bold">{validationErrors.length}</span> issue(s) that need to be fixed:
            </p>
            <div className="max-h-60 overflow-y-auto space-y-2 pr-2">
              {validationErrors.slice(0, 10).map((error, idx) => (
                <div key={idx} className="flex gap-2 text-sm p-3 rounded-lg bg-red-950/30 border border-red-500/20">
                  <XCircle className="w-4 h-4 text-red-400 flex-shrink-0 mt-0.5" />
                  <span className="text-gray-200">{error.message}</span>
                </div>
              ))}
              {validationErrors.length > 10 && (
                <div className="text-sm text-gray-400 text-center py-2">
                  ...and {validationErrors.length - 10} more errors
                </div>
              )}
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}
