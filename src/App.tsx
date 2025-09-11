import { useState } from 'react'
import { useKV } from '@github/spark/hooks'
import { Toaster } from '@/components/ui/sonner'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { BackendConfig } from '@/components/BackendConfig'
import { Auth } from '@/components/Auth'
import { MainApp } from '@/components/MainApp'
import { DemoMode } from '@/components/DemoMode'

interface User {
  id: string
  username: string
  email: string
  avatar?: string
  postsCount?: number
  followersCount?: number
  followingCount?: number
}

function App() {
  const [backendUrl, setBackendUrl, deleteBackendUrl] = useKV<string>('backend-url', '')
  const [authToken, setAuthToken, deleteAuthToken] = useKV<string>('auth-token', '')
  const [user, setUser, deleteUser] = useKV<User | null>('user', null)
  const [showDemo, setShowDemo] = useState(false)
  const [showInitialChoice, setShowInitialChoice] = useState(!backendUrl && !showDemo)

  const handleBackendConfigured = (url: string) => {
    setBackendUrl(url)
    setShowDemo(false)
    setShowInitialChoice(false)
  }

  const handleAuthenticated = (userData: User, token: string) => {
    setUser(userData)
    setAuthToken(token)
  }

  const handleLogout = () => {
    deleteAuthToken()
    deleteUser()
  }

  const handleChangeBackend = () => {
    deleteBackendUrl()
    deleteAuthToken()
    deleteUser()
    setShowDemo(false)
    setShowInitialChoice(true)
  }

  const handleTryDemo = () => {
    setShowDemo(true)
    setShowInitialChoice(false)
  }

  const handleExitDemo = () => {
    setShowDemo(false)
    setShowInitialChoice(true)
  }

  const handleConfigureBackend = () => {
    setShowDemo(false)
    setShowInitialChoice(false)
  }

  if (showInitialChoice) {
    return (
      <>
        <div className="min-h-screen bg-background flex items-center justify-center p-4">
          <Card className="w-full max-w-md">
            <CardHeader className="text-center">
              <CardTitle className="text-3xl font-bold mb-2">Welcome to PicHub</CardTitle>
              <CardDescription className="text-base">
                A decentralized photo sharing platform where you control your data
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-3">
                <Button
                  onClick={handleConfigureBackend}
                  className="w-full"
                  size="lg"
                >
                  Connect to Backend Server
                </Button>
                <Button
                  onClick={handleTryDemo}
                  variant="outline"
                  className="w-full"
                  size="lg"
                >
                  Try Demo Mode
                </Button>
              </div>
              <div className="text-center text-sm text-muted-foreground mt-6">
                <p>New to PicHub?</p>
                <p>Try demo mode to explore the interface, or connect to your backend server to start sharing photos.</p>
              </div>
            </CardContent>
          </Card>
        </div>
        <Toaster />
      </>
    )
  }

  if (showDemo) {
    return (
      <>
        <DemoMode onExitDemo={handleExitDemo} />
        <Toaster />
      </>
    )
  }

  if (!backendUrl) {
    return (
      <>
        <BackendConfig onConfigured={handleBackendConfigured} />
        <Toaster />
      </>
    )
  }

  if (!authToken || !user) {
    return (
      <>
        <Auth
          backendUrl={backendUrl}
          onAuthenticated={handleAuthenticated}
        />
        <Toaster />
      </>
    )
  }

  return (
    <>
      <MainApp
        backendUrl={backendUrl}
        user={user}
        token={authToken}
        onLogout={handleLogout}
        onChangeBackend={handleChangeBackend}
      />
      <Toaster />
    </>
  )
}

export default App