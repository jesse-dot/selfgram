require('dotenv').config()
const express = require('express')
const cors = require('cors')
const helmet = require('helmet')
const rateLimit = require('express-rate-limit')
const path = require('path')
const fs = require('fs')

// Import routes
const authRoutes = require('./routes/auth')
const photoRoutes = require('./routes/photos')
const userRoutes = require('./routes/users')

const app = express()
const PORT = process.env.PORT || 3000

// Validate required environment variables
if (!process.env.JWT_SECRET) {
  console.error('❌ ERROR: JWT_SECRET environment variable is required')
  console.error('Please create a .env file with JWT_SECRET=your-secret-key')
  process.exit(1)
}

// Security middleware
app.use(helmet())

// Configure app to trust proxy headers (needed for Tailscale and other reverse proxies)
app.set('trust proxy', true)

// Rate limiting with proxy support
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // limit each IP to 100 requests per windowMs
  message: 'Too many requests from this IP, please try again later',
  // Configure to handle proxy headers correctly
  trustProxy: true,
  // Skip rate limiting if we can't determine the real IP
  skipFailedRequests: true
})
app.use(limiter)

// CORS configuration
app.use(cors({
  origin: process.env.CORS_ORIGIN || '*',
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}))

// Body parsing middleware
app.use(express.json({ limit: '10mb' }))
app.use(express.urlencoded({ extended: true, limit: '10mb' }))

// Create uploads directory if it doesn't exist
const uploadsDir = process.env.UPLOAD_DIR || './uploads'
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true })
}

// Serve static files (uploaded images)
app.use('/uploads', express.static(uploadsDir))

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ 
    status: 'ok', 
    timestamp: new Date().toISOString(),
    version: '1.0.0',
    environment: process.env.NODE_ENV || 'development'
  })
})

// API routes
app.use('/auth', authRoutes)
app.use('/photos', photoRoutes)
app.use('/users', userRoutes)

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack)
  
  if (err.code === 'LIMIT_FILE_SIZE') {
    return res.status(400).json({ error: 'File too large' })
  }
  
  if (err.code === 'LIMIT_UNEXPECTED_FILE') {
    return res.status(400).json({ error: 'Unexpected file field' })
  }
  
  res.status(500).json({ error: 'Internal server error' })
})

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({ error: 'Endpoint not found' })
})

// Start server
app.listen(PORT, () => {
  console.log(`🚀 PicHub Backend Server running on port ${PORT}`)
  console.log(`📁 Upload directory: ${path.resolve(uploadsDir)}`)
  console.log(`🌐 CORS origin: ${process.env.CORS_ORIGIN || '*'}`)
  console.log(`🔒 Environment: ${process.env.NODE_ENV || 'development'}`)
})

module.exports = app