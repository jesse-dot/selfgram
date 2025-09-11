import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Code, Server } from '@phosphor-icons/react'

export function BackendApiDocs() {
  const endpoints = [
    {
      method: 'GET',
      path: '/health',
      description: 'Health check endpoint',
      response: '{ "status": "ok" }',
    },
    {
      method: 'POST',
      path: '/auth/register',
      description: 'User registration',
      body: '{ "username": "string", "email": "string", "password": "string" }',
      response: '{ "user": {...}, "token": "string" }',
    },
    {
      method: 'POST',
      path: '/auth/login',
      description: 'User authentication',
      body: '{ "username": "string", "password": "string" }',
      response: '{ "user": {...}, "token": "string" }',
    },
    {
      method: 'GET',
      path: '/photos/feed',
      description: 'Get photo feed',
      params: '?page=1&limit=10',
      headers: 'Authorization: Bearer <token>',
      response: '{ "photos": [...], "hasMore": boolean }',
    },
    {
      method: 'POST',
      path: '/photos',
      description: 'Upload photo',
      body: 'FormData with "photo" file and "caption" string',
      headers: 'Authorization: Bearer <token>',
      response: '{ "photo": {...} }',
    },
    {
      method: 'POST',
      path: '/photos/:id/like',
      description: 'Like/unlike photo',
      headers: 'Authorization: Bearer <token>',
      response: '{ "liked": boolean }',
    },
  ]

  return (
    <Card className="w-full max-w-4xl">
      <CardHeader>
        <div className="flex items-center gap-2">
          <Server className="w-5 h-5" />
          <CardTitle>Backend API Requirements</CardTitle>
        </div>
        <CardDescription>
          Your PicHub backend server should implement these endpoints
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {endpoints.map((endpoint, index) => (
            <div key={index} className="border rounded-lg p-4">
              <div className="flex items-center gap-2 mb-2">
                <Badge
                  variant={endpoint.method === 'GET' ? 'secondary' : 'default'}
                  className="font-mono"
                >
                  {endpoint.method}
                </Badge>
                <code className="text-sm bg-muted px-2 py-1 rounded">
                  {endpoint.path}
                  {endpoint.params}
                </code>
              </div>
              <p className="text-sm text-muted-foreground mb-3">
                {endpoint.description}
              </p>
              {endpoint.headers && (
                <div className="mb-2">
                  <p className="text-xs font-semibold mb-1">Headers:</p>
                  <code className="text-xs bg-muted px-2 py-1 rounded block">
                    {endpoint.headers}
                  </code>
                </div>
              )}
              {endpoint.body && (
                <div className="mb-2">
                  <p className="text-xs font-semibold mb-1">Request Body:</p>
                  <code className="text-xs bg-muted px-2 py-1 rounded block">
                    {endpoint.body}
                  </code>
                </div>
              )}
              <div>
                <p className="text-xs font-semibold mb-1">Response:</p>
                <code className="text-xs bg-muted px-2 py-1 rounded block">
                  {endpoint.response}
                </code>
              </div>
            </div>
          ))}
        </div>
        <div className="mt-6 p-4 bg-accent/10 rounded-lg border border-accent/20">
          <div className="flex items-center gap-2 mb-3">
            <Code className="w-4 h-4 text-accent" />
            <p className="font-semibold text-sm">Ready-to-Use Backend Available!</p>
          </div>
          <div className="text-sm text-muted-foreground space-y-2 mb-3">
            <p>
              📦 A complete backend implementation is available in the project files
            </p>
            <p>
              🚀 Check the <code className="bg-muted px-1 rounded">backend-starter/</code> directory for a production-ready Node.js server
            </p>
            <p>
              ⚡ Includes authentication, photo upload, feed generation, and all required endpoints
            </p>
          </div>
          <div className="text-xs text-muted-foreground border-t border-accent/10 pt-2">
            <p className="font-medium mb-1">Quick Setup:</p>
            <p>1. Navigate to backend-starter/ directory</p>
            <p>2. Run: <code className="bg-muted px-1 rounded">npm install && npm start</code></p>
            <p>3. Your backend will be available at http://localhost:3000</p>
          </div>
        </div>
        <div className="mt-4 p-4 bg-muted rounded-lg">
          <div className="flex items-center gap-2 mb-2">
            <Code className="w-4 h-4" />
            <p className="font-semibold text-sm">Custom Implementation Guide</p>
          </div>
          <div className="text-sm text-muted-foreground space-y-2">
            <p>
              1. Set up your backend server with these endpoints
            </p>
            <p>
              2. Ensure CORS is configured to allow requests from your frontend domain
            </p>
            <p>
              3. Use JWT for authentication (include in Authorization header as "Bearer &lt;token&gt;")
            </p>
            <p>
              4. Photo uploads should be stored and served with accessible URLs
            </p>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}