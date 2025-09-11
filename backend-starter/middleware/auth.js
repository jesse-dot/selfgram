const jwt = require('jsonwebtoken')
const db = require('../database/db')

async function authenticateToken(req, res, next) {
  try {
    if (!process.env.JWT_SECRET) {
      console.error('JWT_SECRET environment variable is not set')
      return res.status(500).json({ error: 'Server configuration error' })
    }

    const authHeader = req.headers['authorization']
    const token = authHeader && authHeader.split(' ')[1] // Bearer TOKEN
    
    if (!token) {
      return res.status(401).json({ error: 'Access token required' })
    }
    
    const decoded = jwt.verify(token, process.env.JWT_SECRET)
    
    // Get user info from database
    const user = await db.findUserById(decoded.userId)
    if (!user) {
      return res.status(403).json({ error: 'User not found' })
    }
    
    req.user = user
    next()
    
  } catch (error) {
    if (error.name === 'JsonWebTokenError') {
      return res.status(403).json({ error: 'Invalid token' })
    }
    if (error.name === 'TokenExpiredError') {
      return res.status(403).json({ error: 'Token expired' })
    }
    console.error('Authentication error:', error)
    res.status(500).json({ error: 'Internal server error' })
  }
}

module.exports = {
  authenticateToken
}