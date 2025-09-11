import { useState, useEffect } from 'react'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Heart, MessageCircle, Share, MoreHorizontal } from '@phosphor-icons/react'
import { formatDistanceToNow } from 'date-fns'

interface Photo {
  id: string
  caption: string
  imageUrl: string
  createdAt: string
  user: {
    id: string
    username: string
    avatar?: string
  }
  likes: number
  isLiked: boolean
  comments: number
}

interface PhotoFeedProps {
  backendUrl: string
  token: string
  refreshTrigger: number
}

export function PhotoFeed({ backendUrl, token, refreshTrigger }: PhotoFeedProps) {
  const [photos, setPhotos] = useState<Photo[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [hasMore, setHasMore] = useState(true)
  const [page, setPage] = useState(1)

  useEffect(() => {
    loadPhotos(1, true)
  }, [refreshTrigger])

  const loadPhotos = async (pageNum: number = 1, reset: boolean = false) => {
    try {
      const response = await fetch(`${backendUrl}/photos/feed?page=${pageNum}&limit=10`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })

      if (response.ok) {
        const data = await response.json()
        console.log('Feed response:', data) // Debug log
        
        // Handle both possible response formats
        const photosData = data.photos || data
        const hasMoreData = data.hasMore !== undefined ? data.hasMore : photosData.length === 10
        
        setPhotos(prev => reset ? photosData : [...prev, ...photosData])
        setHasMore(hasMoreData)
        setPage(pageNum)
      } else {
        console.error('Failed to load photos, status:', response.status)
      }
    } catch (error) {
      console.error('Failed to load photos:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const handleLike = async (photoId: string) => {
    try {
      const response = await fetch(`${backendUrl}/photos/${photoId}/like`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })

      if (response.ok) {
        const data = await response.json()
        setPhotos(prev =>
          prev.map(photo =>
            photo.id === photoId
              ? {
                  ...photo,
                  isLiked: data.liked,
                  likes: data.likesCount,
                }
              : photo
          )
        )
      } else {
        console.error('Failed to like photo, status:', response.status)
      }
    } catch (error) {
      console.error('Failed to like photo:', error)
    }
  }

  const loadMore = () => {
    if (hasMore && !isLoading) {
      setIsLoading(true)
      loadPhotos(page + 1, false)
    }
  }

  if (isLoading && photos.length === 0) {
    return (
      <div className="space-y-6">
        {[...Array(3)].map((_, i) => (
          <Card key={i} className="w-full max-w-lg mx-auto">
            <div className="p-4">
              <div className="flex items-center space-x-3 mb-4">
                <div className="w-8 h-8 bg-muted rounded-full animate-pulse" />
                <div className="h-4 bg-muted rounded w-24 animate-pulse" />
              </div>
              <div className="w-full h-80 bg-muted rounded-lg animate-pulse mb-4" />
              <div className="space-y-2">
                <div className="h-4 bg-muted rounded w-3/4 animate-pulse" />
                <div className="h-4 bg-muted rounded w-1/2 animate-pulse" />
              </div>
            </div>
          </Card>
        ))}
      </div>
    )
  }

  if (photos.length === 0) {
    return (
      <Card className="w-full max-w-lg mx-auto">
        <CardContent className="p-8 text-center">
          <div className="w-16 h-16 bg-muted rounded-full mx-auto mb-4 flex items-center justify-center">
            <Heart className="w-8 h-8 text-muted-foreground" />
          </div>
          <h3 className="text-lg font-semibold mb-2">No photos yet</h3>
          <p className="text-muted-foreground">
            Start following people or upload your first photo to see content here.
          </p>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="space-y-6">
      {photos.map((photo) => (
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
              <Button variant="ghost" size="sm">
                <MoreHorizontal className="w-4 h-4" />
              </Button>
            </div>

            <div className="mb-4">
              <img
                src={`${backendUrl}${photo.imageUrl}`}
                alt={photo.caption}
                className="w-full h-auto rounded-lg object-cover"
                style={{ maxHeight: '500px' }}
                onError={(e) => {
                  console.error('Image failed to load:', `${backendUrl}${photo.imageUrl}`)
                  e.currentTarget.style.display = 'none'
                }}
              />
            </div>

            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-4">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleLike(photo.id)}
                    className={`p-1 ${photo.isLiked ? 'text-red-500' : ''}`}
                  >
                    <Heart
                      className="w-5 h-5"
                      fill={photo.isLiked ? 'currentColor' : 'none'}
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
                  {photo.likes} {photo.likes === 1 ? 'like' : 'likes'}
                </p>
                {photo.caption && (
                  <p className="text-sm">
                    <span className="font-semibold">{photo.user.username}</span>{' '}
                    {photo.caption}
                  </p>
                )}
                {photo.comments > 0 && (
                  <p className="text-sm text-muted-foreground">
                    View all {photo.comments} comments
                  </p>
                )}
              </div>
            </div>
          </div>
        </Card>
      ))}

      {hasMore && (
        <div className="text-center">
          <Button
            variant="outline"
            onClick={loadMore}
            disabled={isLoading}
          >
            {isLoading ? 'Loading...' : 'Load More'}
          </Button>
        </div>
      )}
    </div>
  )
}