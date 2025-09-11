import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Server, Loader2, Code } from '@phosphor-icons/react'
import { toast } from 'sonner'
import { BackendApiDocs } from './BackendApiDocs'

interface BackendConfigProps {
  onConfigured: (backendUrl: string) => void
}

export function BackendConfig({ onConfigured }: BackendConfigProps) {
  const [backendUrl, setBackendUrl] = useState('')
  const [isValidating, setIsValidating] = useState(false)

  const validateBackendUrl = (url: string) => {
    try {
      const parsed = new URL(url)
      return parsed.protocol === 'http:' || parsed.protocol === 'https:'
    } catch {
      return false
    }
  }

  const handleConnect = async () => {
    if (!backendUrl.trim()) {
      toast.error('Please enter a backend URL')
      return
    }

    if (!validateBackendUrl(backendUrl)) {
      toast.error('Please enter a valid URL (http:// or https://)')
      return
    }

    setIsValidating(true)

    try {
      const response = await fetch(`${backendUrl}/health`, {
        method: 'GET',
        timeout: 5000,
      } as RequestInit)

      if (response.ok) {
        toast.success('Successfully connected to backend!')
        onConfigured(backendUrl)
      } else {
        toast.error('Backend server is not responding properly')
      }
    } catch (error) {
      toast.error('Failed to connect to backend server')
    } finally {
      setIsValidating(false)
    }
  }

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <div className="mx-auto mb-4 w-12 h-12 bg-primary rounded-lg flex items-center justify-center">
            <Server className="w-6 h-6 text-primary-foreground" />
          </div>
          <CardTitle className="text-2xl font-bold">Connect to Backend</CardTitle>
          <CardDescription>
            Enter the IP address or URL of your PicHub backend server
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="backend-url">Backend Server URL</Label>
            <Input
              id="backend-url"
              type="url"
              placeholder="http://192.168.1.100:3000"
              value={backendUrl}
              onChange={(e) => setBackendUrl(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleConnect()}
            />
            <p className="text-sm text-muted-foreground">
              Examples: http://localhost:3000, https://my-server.com
            </p>
          </div>
          <Button
            onClick={handleConnect}
            disabled={isValidating}
            className="w-full"
          >
            {isValidating ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Connecting...
              </>
            ) : (
              'Connect'
            )}
          </Button>
          
          <div className="text-center">
            <Dialog>
              <DialogTrigger asChild>
                <Button variant="link" size="sm" className="text-xs">
                  <Code className="w-3 h-3 mr-1" />
                  View API Documentation
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
                <DialogHeader>
                  <DialogTitle>Backend API Documentation</DialogTitle>
                </DialogHeader>
                <BackendApiDocs />
              </DialogContent>
            </Dialog>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}