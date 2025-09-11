const express = require('express')
const multer = require('multer')
const sharp = require('sharp')
const path = require('path')
const fs = require('fs')
const { v4: uuidv4 } = require('uuid')
const db = require('../database/db')
const { authenticateToken } = require('../middleware/auth')

const router = express.Router()

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadDir = process.env.UPLOAD_DIR || './uploads'
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true })
    }
    cb(null, uploadDir)
  },
  filename: (req, file, cb) => {
    const uniqueId = uuidv4()
    const extension = path.extname(file.originalname)
    cb(null, `photo-${uniqueId}${extension}`)
  }
})

const upload = multer({
  storage,
  limits: {
    fileSize: parseInt(process.env.MAX_FILE_SIZE) || 10485760 // 10MB
  },
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith('image/')) {
      cb(null, true)
    } else {
      cb(new Error('Only image files are allowed'))
    }
  }
})

// Image processing function
async function processImage(filePath, filename) {
  const image = sharp(filePath)
  const metadata = await image.metadata()
  
  const thumbnailSize = parseInt(process.env.THUMBNAIL_SIZE) || 300
  const imageQuality = parseInt(process.env.IMAGE_QUALITY) || 90
  const thumbnailQuality = parseInt(process.env.THUMBNAIL_QUALITY) || 80
  
  // Create optimized original
  const optimizedPath = filePath.replace(filename, `optimized-${filename}`)
  await image
    .jpeg({ quality: imageQuality })
    .toFile(optimizedPath)
  
  // Create thumbnail
  const thumbnailPath = filePath.replace(filename, `thumb-${filename}`)
  await image
    .resize(thumbnailSize, thumbnailSize, { 
      fit: 'cover',
      position: 'centre'
    })
    .jpeg({ quality: thumbnailQuality })
    .toFile(thumbnailPath)
  
  // Remove original uploaded file
  fs.unlinkSync(filePath)
  
  return {
    optimizedPath,
    thumbnailPath,
    width: metadata.width,
    height: metadata.height
  }
}

// Get photo feed
router.get('/feed', authenticateToken, async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1
    const limit = Math.min(parseInt(req.query.limit) || 10, 50) // Max 50 photos per request
    const offset = (page - 1) * limit
    
    const photos = await db.getPhotoFeed(req.user.id, offset, limit + 1)
    
    const hasMore = photos.length > limit
    if (hasMore) {
      photos.pop() // Remove the extra photo
    }
    
    // Format photos for frontend
    const formattedPhotos = photos.map(photo => ({
      id: photo.id,
      imageUrl: `/uploads/optimized-${path.basename(photo.image_url)}`,
      thumbnailUrl: `/uploads/thumb-${path.basename(photo.image_url)}`,
      caption: photo.caption,
      likes: photo.likes_count || 0,
      isLiked: photo.is_liked === 1,
      comments: 0, // TODO: Implement comments
      createdAt: photo.created_at,
      user: {
        id: photo.user_id,
        username: photo.username,
        avatar: photo.user_avatar
      }
    }))
    
    res.json({
      photos: formattedPhotos,
      hasMore
    })
    
  } catch (error) {
    console.error('Feed fetch error:', error)
    res.status(500).json({ error: 'Internal server error' })
  }
})

// Upload photo
router.post('/', authenticateToken, upload.single('photo'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No photo provided' })
    }
    
    const { caption } = req.body
    const userId = req.user.id
    
    // Process the uploaded image
    const processed = await processImage(req.file.path, req.file.filename)
    
    // Save photo to database
    const photo = await db.createPhoto({
      userId,
      caption: caption || '',
      imageUrl: processed.optimizedPath,
      thumbnailUrl: processed.thumbnailPath,
      width: processed.width,
      height: processed.height,
      fileSize: req.file.size
    })
    
    res.status(201).json({
      id: photo.id,
      imageUrl: `/uploads/optimized-${req.file.filename}`,
      thumbnailUrl: `/uploads/thumb-${req.file.filename}`,
      caption: photo.caption,
      likes: 0,
      isLiked: false,
      comments: 0,
      createdAt: photo.created_at,
      user: {
        id: userId,
        username: req.user.username,
        avatar: req.user.avatar_url
      }
    })
    
  } catch (error) {
    console.error('Photo upload error:', error)
    
    // Clean up uploaded file if processing failed
    if (req.file && fs.existsSync(req.file.path)) {
      fs.unlinkSync(req.file.path)
    }
    
    res.status(500).json({ error: 'Internal server error' })
  }
})

// Like/unlike photo
router.post('/:id/like', authenticateToken, async (req, res) => {
  try {
    const photoId = req.params.id
    const userId = req.user.id
    
    // Check if photo exists
    const photo = await db.findPhotoById(photoId)
    if (!photo) {
      return res.status(404).json({ error: 'Photo not found' })
    }
    
    // Check if already liked
    const existingLike = await db.findLike(userId, photoId)
    
    let liked = false
    if (existingLike) {
      // Unlike
      await db.removeLike(userId, photoId)
      liked = false
    } else {
      // Like
      await db.createLike(userId, photoId)
      liked = true
    }
    
    // Get updated photo details with new like count
    const updatedPhoto = await db.getPhotoWithDetails(photoId, userId)
    
    res.json({ 
      liked,
      likesCount: updatedPhoto.likes_count || 0
    })
    
  } catch (error) {
    console.error('Like toggle error:', error)
    res.status(500).json({ error: 'Internal server error' })
  }
})

// Get single photo
router.get('/:id', authenticateToken, async (req, res) => {
  try {
    const photoId = req.params.id
    const userId = req.user.id
    
    const photo = await db.getPhotoWithDetails(photoId, userId)
    if (!photo) {
      return res.status(404).json({ error: 'Photo not found' })
    }
    
    const formattedPhoto = {
      id: photo.id,
      imageUrl: `/uploads/optimized-${path.basename(photo.image_url)}`,
      thumbnailUrl: `/uploads/thumb-${path.basename(photo.image_url)}`,
      caption: photo.caption,
      likes: photo.likes_count || 0,
      isLiked: photo.is_liked === 1,
      comments: 0,
      createdAt: photo.created_at,
      user: {
        id: photo.user_id,
        username: photo.username,
        avatar: photo.user_avatar
      }
    }
    
    res.json(formattedPhoto)
    
  } catch (error) {
    console.error('Photo fetch error:', error)
    res.status(500).json({ error: 'Internal server error' })
  }
})

// Delete photo
router.delete('/:id', authenticateToken, async (req, res) => {
  try {
    const photoId = req.params.id
    const userId = req.user.id
    
    const photo = await db.findPhotoById(photoId)
    if (!photo) {
      return res.status(404).json({ error: 'Photo not found' })
    }
    
    // Check if user owns the photo
    if (photo.user_id !== userId) {
      return res.status(403).json({ error: 'Not authorized to delete this photo' })
    }
    
    // Delete photo files
    const filename = path.basename(photo.image_url)
    const optimizedPath = path.join(process.env.UPLOAD_DIR || './uploads', `optimized-${filename}`)
    const thumbnailPath = path.join(process.env.UPLOAD_DIR || './uploads', `thumb-${filename}`)
    
    if (fs.existsSync(optimizedPath)) fs.unlinkSync(optimizedPath)
    if (fs.existsSync(thumbnailPath)) fs.unlinkSync(thumbnailPath)
    
    // Delete from database
    await db.deletePhoto(photoId)
    
    res.json({ message: 'Photo deleted successfully' })
    
  } catch (error) {
    console.error('Photo deletion error:', error)
    res.status(500).json({ error: 'Internal server error' })
  }
})

module.exports = router