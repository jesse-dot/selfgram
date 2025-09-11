# PicHub Backend Implementation Guide

This document provides a complete specification for implementing a PicHub backend server that works with the frontend application.

## Overview

PicHub is a decentralized photo sharing platform where users can host their own backend servers while using a common frontend interface. This architecture gives users complete control over their data.

## Technology Stack Recommendations

- **Node.js** with Express.js or Fastify
- **Database**: PostgreSQL, MySQL, or SQLite
- **File Storage**: Local filesystem or cloud storage (AWS S3, etc.)
- **Authentication**: JWT tokens
- **Image Processing**: Sharp or ImageMagick

## Required Environment Variables

```bash
PORT=3000
JWT_SECRET=your-secure-jwt-secret  # CRITICAL: Must be set for JWT tokens to work
DATABASE_URL=your-database-connection-string
UPLOAD_DIR=./uploads
MAX_FILE_SIZE=10485760  # 10MB in bytes
CORS_ORIGIN=*  # Set to your frontend domain in production
```

**Important**: The `JWT_SECRET` environment variable is required for the authentication system to work. If not set, the server will exit with an error on startup.

## Database Schema

### Users Table
```sql
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  username VARCHAR(50) UNIQUE NOT NULL,
  email VARCHAR(255) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  avatar_url VARCHAR(500),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

### Photos Table
```sql
CREATE TABLE photos (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  caption TEXT,
  image_url VARCHAR(500) NOT NULL,
  thumbnail_url VARCHAR(500),
  width INTEGER,
  height INTEGER,
  file_size INTEGER,
  likes_count INTEGER DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

### Likes Table
```sql
CREATE TABLE likes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  photo_id UUID REFERENCES photos(id) ON DELETE CASCADE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(user_id, photo_id)
);
```

### Follows Table (Optional for future features)
```sql
CREATE TABLE follows (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  follower_id UUID REFERENCES users(id) ON DELETE CASCADE,
  following_id UUID REFERENCES users(id) ON DELETE CASCADE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(follower_id, following_id)
);
```

## API Endpoints Implementation

### 1. Health Check
```javascript
// GET /health
app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() })
})
```

### 2. User Registration
```javascript
// POST /auth/register
app.post('/auth/register', async (req, res) => {
  try {
    const { username, email, password } = req.body
    
    // Validation
    if (!username || !email || !password) {
      return res.status(400).json({ error: 'Missing required fields' })
    }
    
    // Check if user exists
    const existingUser = await db.findUserByUsernameOrEmail(username, email)
    if (existingUser) {
      return res.status(409).json({ error: 'User already exists' })
    }
    
    // Hash password
    const passwordHash = await bcrypt.hash(password, 10)
    
    // Create user
    const user = await db.createUser({
      username,
      email,
      passwordHash
    })
    
    // Generate JWT
    const token = jwt.sign({ userId: user.id }, process.env.JWT_SECRET)
    
    res.status(201).json({
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
        avatar: user.avatar_url,
        postsCount: 0,
        followersCount: 0,
        followingCount: 0
      },
      token
    })
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' })
  }
})
```

### 3. User Login
```javascript
// POST /auth/login
app.post('/auth/login', async (req, res) => {
  try {
    const { username, password } = req.body
    
    // Find user
    const user = await db.findUserByUsername(username)
    if (!user) {
      return res.status(401).json({ error: 'Invalid credentials' })
    }
    
    // Verify password
    const isValidPassword = await bcrypt.compare(password, user.password_hash)
    if (!isValidPassword) {
      return res.status(401).json({ error: 'Invalid credentials' })
    }
    
    // Generate JWT
    const token = jwt.sign({ userId: user.id }, process.env.JWT_SECRET)
    
    // Get user stats
    const stats = await db.getUserStats(user.id)
    
    res.json({
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
        avatar: user.avatar_url,
        postsCount: stats.postsCount,
        followersCount: stats.followersCount,
        followingCount: stats.followingCount
      },
      token
    })
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' })
  }
})
```

### 4. Photo Feed
```javascript
// GET /photos/feed
app.get('/photos/feed', authenticateToken, async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1
    const limit = parseInt(req.query.limit) || 10
    const offset = (page - 1) * limit
    
    const photos = await db.getPhotoFeed(offset, limit + 1) // Get one extra to check if there are more
    
    const hasMore = photos.length > limit
    if (hasMore) {
      photos.pop() // Remove the extra photo
    }
    
    // Format photos for frontend
    const formattedPhotos = photos.map(photo => ({
      id: photo.id,
      imageUrl: photo.image_url,
      thumbnailUrl: photo.thumbnail_url,
      caption: photo.caption,
      likesCount: photo.likes_count,
      isLiked: photo.is_liked, // This should be determined by a JOIN query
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
    res.status(500).json({ error: 'Internal server error' })
  }
})
```

### 5. Photo Upload
```javascript
// POST /photos
app.post('/photos', authenticateToken, upload.single('photo'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No photo provided' })
    }
    
    const { caption } = req.body
    const userId = req.user.id
    
    // Process image (resize, create thumbnail)
    const processedImage = await processImage(req.file)
    
    // Save to storage and get URLs
    const imageUrl = await saveImage(processedImage.original)
    const thumbnailUrl = await saveImage(processedImage.thumbnail)
    
    // Save to database
    const photo = await db.createPhoto({
      userId,
      caption,
      imageUrl,
      thumbnailUrl,
      width: processedImage.width,
      height: processedImage.height,
      fileSize: req.file.size
    })
    
    res.status(201).json({
      photo: {
        id: photo.id,
        imageUrl: photo.image_url,
        thumbnailUrl: photo.thumbnail_url,
        caption: photo.caption,
        likesCount: 0,
        isLiked: false,
        createdAt: photo.created_at,
        user: {
          id: userId,
          username: req.user.username,
          avatar: req.user.avatar_url
        }
      }
    })
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' })
  }
})
```

### 6. Like/Unlike Photo
```javascript
// POST /photos/:id/like
app.post('/photos/:id/like', authenticateToken, async (req, res) => {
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
    
    if (existingLike) {
      // Unlike
      await db.removeLike(userId, photoId)
      await db.decrementLikesCount(photoId)
      res.json({ liked: false })
    } else {
      // Like
      await db.createLike(userId, photoId)
      await db.incrementLikesCount(photoId)
      res.json({ liked: true })
    }
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' })
  }
})
```

## Middleware

### Authentication Middleware
```javascript
function authenticateToken(req, res, next) {
  const authHeader = req.headers['authorization']
  const token = authHeader && authHeader.split(' ')[1] // Bearer TOKEN
  
  if (!token) {
    return res.status(401).json({ error: 'Access token required' })
  }
  
  jwt.verify(token, process.env.JWT_SECRET, async (err, decoded) => {
    if (err) {
      return res.status(403).json({ error: 'Invalid token' })
    }
    
    // Get user info
    const user = await db.findUserById(decoded.userId)
    if (!user) {
      return res.status(403).json({ error: 'User not found' })
    }
    
    req.user = user
    next()
  })
}
```

### CORS Configuration
```javascript
app.use(cors({
  origin: process.env.CORS_ORIGIN || '*',
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}))
```

### File Upload Configuration
```javascript
const multer = require('multer')
const path = require('path')

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, process.env.UPLOAD_DIR || './uploads')
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9)
    cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname))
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
```

## Image Processing
```javascript
const sharp = require('sharp')

async function processImage(file) {
  const image = sharp(file.path)
  const metadata = await image.metadata()
  
  // Create thumbnail
  const thumbnailBuffer = await image
    .resize(300, 300, { 
      fit: 'cover',
      position: 'centre'
    })
    .jpeg({ quality: 80 })
    .toBuffer()
  
  // Optimize original
  const originalBuffer = await image
    .jpeg({ quality: 90 })
    .toBuffer()
  
  return {
    original: originalBuffer,
    thumbnail: thumbnailBuffer,
    width: metadata.width,
    height: metadata.height
  }
}
```

## Deployment Considerations

### Docker Setup
```dockerfile
FROM node:18-alpine

WORKDIR /app

COPY package*.json ./
RUN npm ci --only=production

COPY . .

EXPOSE 3000

CMD ["npm", "start"]
```

### docker-compose.yml
```yaml
version: '3.8'

services:
  pichub-backend:
    build: .
    ports:
      - "3000:3000"
    environment:
      - NODE_ENV=production
      - JWT_SECRET=your-secure-secret
      - DATABASE_URL=postgresql://user:password@db:5432/pichub
    volumes:
      - ./uploads:/app/uploads
    depends_on:
      - db

  db:
    image: postgres:15
    environment:
      - POSTGRES_DB=pichub
      - POSTGRES_USER=user
      - POSTGRES_PASSWORD=password
    volumes:
      - postgres_data:/var/lib/postgresql/data

volumes:
  postgres_data:
```

### Security Best Practices

1. **Environment Variables**: Store all sensitive configuration in environment variables
2. **HTTPS**: Use HTTPS in production with proper SSL certificates
3. **Rate Limiting**: Implement rate limiting to prevent abuse
4. **Input Validation**: Validate and sanitize all user inputs
5. **File Upload Security**: Scan uploaded files for malware
6. **Database Security**: Use parameterized queries to prevent SQL injection
7. **CORS**: Configure CORS properly for your frontend domain

### Performance Optimizations

1. **Database Indexing**: Add indexes on frequently queried columns
2. **Caching**: Implement Redis caching for frequently accessed data
3. **CDN**: Use a CDN for serving images
4. **Compression**: Enable gzip compression
5. **Connection Pooling**: Use database connection pooling

## Testing

Create comprehensive tests for all endpoints:
- Unit tests for individual functions
- Integration tests for API endpoints
- Load testing for performance
- Security testing for vulnerabilities

## Getting Started

1. Clone this specification
2. Set up your chosen database
3. Install dependencies (`npm install`)
4. Configure environment variables
5. Run database migrations
6. Start the server (`npm start`)
7. Test the `/health` endpoint
8. Connect from the PicHub frontend

Your backend server is now ready to work with the PicHub frontend application!