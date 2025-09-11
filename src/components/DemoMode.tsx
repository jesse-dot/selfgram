import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Heart, MessageCircle, Share, Camera, Settings, SignOut, Server, AlertCircle } from '@phosphor-icons/react'
import { formatDistanceToNow } from 'date-fns'
import { Alert, AlertDescription } from '@/components/ui/alert'

interface DemoModeProps {
  onExitDemo: () => void
}

export function DemoMode({ onExitDemo }: DemoModeProps) {
  const [likedPhotos, setLikedPhotos] = useState<Set<string>>(new Set(['photo_001', 'photo_003']))

  const demoUser = {
    id: 'demo_user',
    username: 'demo_user',
    email: 'demo@example.com',
    avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&h=150&fit=crop&crop=face',
    postsCount: 24,
    followersCount: 342,
    followingCount: 128,
  }

  const demoPhotos = [
    {
      id: 'photo_001',
      caption: 'Beautiful sunset at the beach today! 🌅',
      imageUrl: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=600&h=600&fit=crop',
      createdAt: '2024-01-15T18:30:00Z',
      user: {
        id: 'user_456',
        username: 'sarah_travels',
        avatar: 'https://images.unsplash.com/photo-1494790108755-2616b612b47c?w=150&h=150&fit=crop&crop=face',
      },
      likes: 89,
      comments: 12,
    },
    {
      id: 'photo_002',
      caption: 'Coffee and code - perfect Sunday morning ☕️',
      imageUrl: 'https://images.unsplash.com/photo-1461749280684-dccba630e2f6?w=600&h=600&fit=crop',
      createdAt: '2024-01-14T09:15:00Z',
      user: {
        id: 'user_789',
        username: 'dev_mike',
        avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&h=150&fit=crop&crop=face',
      },
      likes: 34,
      comments: 7,
    },
    {
      id: 'photo_003',
      caption: 'New art piece I\'ve been working on 🎨',
      imageUrl: 'https://images.unsplash.com/photo-1541961017774-22349e4a1262?w=600&h=600&fit=crop',
      createdAt: '2024-01-13T16:45:00Z',
      user: {
        id: 'user_321',
        username: 'emma_creates',
        avatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=150&h=150&fit=crop&crop=face',
      },
      likes: 156,
      comments: 23,
    },
  ]

  const handleLike = (photoId: string) => {
    setLikedPhotos(prev => {
      const newSet = new Set(prev)
      if (newSet.has(photoId)) {
        newSet.delete(photoId)
      } else {
        newSet.add(photoId)
      }
      return newSet
    })
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container flex h-14 items-center justify-between max-w-4xl mx-auto px-4">
          <h1 className="text-xl font-bold">PicHub</h1>
          
          <div className="flex items-center gap-4">
            <Button size="sm" className="gap-2" disabled>
              <Camera className="w-4 h-4" />
              Upload
            </Button>
            
            <div className="flex items-center gap-2">
              <Avatar className="w-8 h-8">
                <AvatarImage src={demoUser.avatar} />
                <AvatarFallback>
                  {demoUser.username.charAt(0).toUpperCase()}
                </AvatarFallback>
              </Avatar>
              <span className="text-sm font-medium hidden sm:inline">
                {demoUser.username}
              </span>
            </div>

            <div className="flex items-center gap-1">
              <Button
                variant="ghost"
                size="sm"
                onClick={onExitDemo}
                title="Exit Demo & Configure Backend"
              >
                <Server className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </div>
      </header>

      <main className="container max-w-4xl mx-auto px-4 py-6">
        <Alert className="mb-6">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>
            You're viewing PicHub in demo mode. Connect to a backend server to start using the full app.
            <Button variant="link" onClick={onExitDemo} className="ml-2 p-0 h-auto">
              Configure Backend →
            </Button>
          </AlertDescription>
        </Alert>

        <div className="grid gap-6 lg:grid-cols-3">
          <div className="lg:col-span-2">
            <div className="space-y-6">
              {demoPhotos.map((photo) => {
                const isLiked = likedPhotos.has(photo.id)
                const likes = photo.likes + (isLiked && !['photo_001', 'photo_003'].includes(photo.id) ? 1 : 0) - (!isLiked && ['photo_001', 'photo_003'].includes(photo.id) ? 1 : 0)

                return (
                  <Card key={photo.id} className="w-full max-w-lg mx-auto">
                    <div className="p-4">
                      <div className="flex items-center justify-between mb-4">
                        <div className="flex items-center space-x-3">
                          <Avatar className="w-8 h-8">
                            <AvatarImage src={photo.user.avatar} />
                            <AvatarFallback>
                              {photo.user.username.charAt(0).toUpperCase()}
                            </AvatarFallback>
                          </Avatar>
                          <div>
                            <p className="font-semibold text-sm">{photo.user.username}</p>
                            <p className="text-xs text-muted-foreground">
                              {formatDistanceToNow(new Date(photo.createdAt), { addSuffix: true })}
                            </p>
                          </div>
                        </div>
                      </div>

                      <div className="mb-4">
                        <img
                          src={photo.imageUrl}
                          alt={photo.caption}
                          className="w-full h-auto rounded-lg object-cover"
                          style={{ maxHeight: '500px' }}
                        />
                      </div>

                      <div className="space-y-3">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center space-x-4">
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleLike(photo.id)}
                              className={`p-1 ${isLiked ? 'text-red-500' : ''}`}
                            >
                              <Heart
                                className="w-5 h-5"
                                fill={isLiked ? 'currentColor' : 'none'}
                              />
                            </Button>
                            <Button variant="ghost" size="sm" className="p-1">
                              <MessageCircle className="w-5 h-5" />
                            </Button>
                            <Button variant="ghost" size="sm" className="p-1">
                              <Share className="w-5 h-5" />
                            </Button>
                          </div>
                        </div>

                        <div className="space-y-1">
                          <p className="text-sm font-semibold">
                            {likes} {likes === 1 ? 'like' : 'likes'}
                          </p>
                          <p className="text-sm">
                            <span className="font-semibold">{photo.user.username}</span>{' '}
                            {photo.caption}
                          </p>
                          <p className="text-sm text-muted-foreground">
                            View all {photo.comments} comments
                          </p>
                        </div>
                      </div>
                    </div>
                  </Card>
                )
              })}
            </div>
          </div>

          <div className="space-y-6">
            <Card>
              <div className="p-4">
                <div className="flex items-center space-x-3 mb-4">
                  <Avatar className="w-12 h-12">
                    <AvatarImage src={demoUser.avatar} />
                    <AvatarFallback>
                      {demoUser.username.charAt(0).toUpperCase()}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <h3 className="font-semibold">{demoUser.username}</h3>
                    <p className="text-sm text-muted-foreground">{demoUser.email}</p>
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-4 text-center">
                  <div>
                    <p className="font-semibold text-lg">{demoUser.postsCount}</p>
                    <p className="text-xs text-muted-foreground">Posts</p>
                  </div>
                  <div>
                    <p className="font-semibold text-lg">{demoUser.followersCount}</p>
                    <p className="text-xs text-muted-foreground">Followers</p>
                  </div>
                  <div>
                    <p className="font-semibold text-lg">{demoUser.followingCount}</p>
                    <p className="text-xs text-muted-foreground">Following</p>
                  </div>
                </div>
              </div>
            </Card>

            <Card>
              <div className="p-4">
                <h3 className="font-semibold text-sm mb-4">Backend Status</h3>
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">Server</span>
                    <Badge variant="outline" className="text-xs">
                      Demo Mode
                    </Badge>
                  </div>
                  <p className="text-xs font-mono bg-muted px-2 py-1 rounded">
                    No backend configured
                  </p>
                  <Button
                    variant="default"
                    size="sm"
                    onClick={onExitDemo}
                    className="w-full"
                  >
                    <Server className="w-4 h-4 mr-2" />
                    Configure Backend
                  </Button>
                </div>
              </div>
            </Card>
          </div>
        </div>
      </main>
    </div>
  )
}