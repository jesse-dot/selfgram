const express = require('express')
const bcrypt = require('bcryptjs')
const jwt = require('jsonwebtoken')
const { body, validationResult } = require('express-validator')
const db = require('../database/db')

const router = express.Router()

// Validation middleware
const validateRegistration = [
  body('username')
    .isLength({ min: 3, max: 30 })
    .withMessage('Username must be between 3 and 30 characters')
    .matches(/^[a-zA-Z0-9_]+$/)
    .withMessage('Username can only contain letters, numbers, and underscores'),
  body('email')
    .isEmail()
    .withMessage('Please provide a valid email address'),
  body('password')
    .isLength({ min: 6 })
    .withMessage('Password must be at least 6 characters long')
]

const validateLogin = [
  body('username').notEmpty().withMessage('Username is required'),
  body('password').notEmpty().withMessage('Password is required')
]

// Register new user
router.post('/register', validateRegistration, async (req, res) => {
  try {
    if (!process.env.JWT_SECRET) {
      console.error('JWT_SECRET environment variable is not set')
      return res.status(500).json({ error: 'Server configuration error' })
    }

    // Check validation errors
    const errors = validationResult(req)
    if (!errors.isEmpty()) {
      return res.status(400).json({ 
        error: 'Validation failed', 
        details: errors.array() 
      })
    }

    const { username, email, password } = req.body

    // Check if user already exists
    const existingUser = await db.findUserByUsernameOrEmail(username, email)
    if (existingUser) {
      return res.status(409).json({ 
        error: 'User with this username or email already exists' 
      })
    }

    // Hash password
    const passwordHash = await bcrypt.hash(password, 12)

    // Create user
    const user = await db.createUser({
      username,
      email,
      passwordHash
    })

    // Generate JWT token
    const token = jwt.sign(
      { userId: user.id }, 
      process.env.JWT_SECRET, 
      { expiresIn: '7d' }
    )

    // Get user stats
    const stats = await db.getUserStats(user.id)

    res.status(201).json({
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
        avatar: user.avatar_url,
        postsCount: stats.postsCount || 0,
        followersCount: stats.followersCount || 0,
        followingCount: stats.followingCount || 0
      },
      token
    })

  } catch (error) {
    console.error('Registration error:', error)
    res.status(500).json({ error: 'Internal server error' })
  }
})

// Login user
router.post('/login', validateLogin, async (req, res) => {
  try {
    if (!process.env.JWT_SECRET) {
      console.error('JWT_SECRET environment variable is not set')
      return res.status(500).json({ error: 'Server configuration error' })
    }

    // Check validation errors
    const errors = validationResult(req)
    if (!errors.isEmpty()) {
      return res.status(400).json({ 
        error: 'Validation failed', 
        details: errors.array() 
      })
    }

    const { username, password } = req.body

    // Find user by username
    const user = await db.findUserByUsername(username)
    if (!user) {
      return res.status(401).json({ error: 'Invalid credentials' })
    }

    // Verify password
    const isValidPassword = await bcrypt.compare(password, user.password_hash)
    if (!isValidPassword) {
      return res.status(401).json({ error: 'Invalid credentials' })
    }

    // Generate JWT token
    const token = jwt.sign(
      { userId: user.id }, 
      process.env.JWT_SECRET, 
      { expiresIn: '7d' }
    )

    // Get user stats
    const stats = await db.getUserStats(user.id)

    res.json({
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
        avatar: user.avatar_url,
        postsCount: stats.postsCount || 0,
        followersCount: stats.followersCount || 0,
        followingCount: stats.followingCount || 0
      },
      token
    })

  } catch (error) {
    console.error('Login error:', error)
    res.status(500).json({ error: 'Internal server error' })
  }
})

// Verify token endpoint (optional)
router.get('/verify', async (req, res) => {
  try {
    if (!process.env.JWT_SECRET) {
      console.error('JWT_SECRET environment variable is not set')
      return res.status(500).json({ error: 'Server configuration error' })
    }

    const authHeader = req.headers['authorization']
    const token = authHeader && authHeader.split(' ')[1]

    if (!token) {
      return res.status(401).json({ error: 'Access token required' })
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET)
    const user = await db.findUserById(decoded.userId)
    
    if (!user) {
      return res.status(403).json({ error: 'User not found' })
    }

    const stats = await db.getUserStats(user.id)

    res.json({
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
        avatar: user.avatar_url,
        postsCount: stats.postsCount || 0,
        followersCount: stats.followersCount || 0,
        followingCount: stats.followingCount || 0
      }
    })

  } catch (error) {
    if (error.name === 'JsonWebTokenError') {
      return res.status(403).json({ error: 'Invalid token' })
    }
    if (error.name === 'TokenExpiredError') {
      return res.status(403).json({ error: 'Token expired' })
    }
    console.error('Token verification error:', error)
    res.status(500).json({ error: 'Internal server error' })
  }
})

module.exports = router