const express = require('express')
const { authenticateToken } = require('../middleware/auth')
const db = require('../database/db')

const router = express.Router()

// Get current user profile
router.get('/me', authenticateToken, async (req, res) => {
  try {
    const stats = await db.getUserStats(req.user.id)
    
    res.json({
      user: {
        id: req.user.id,
        username: req.user.username,
        email: req.user.email,
        avatar: req.user.avatar_url,
        postsCount: stats.postsCount || 0,
        followersCount: stats.followersCount || 0,
        followingCount: stats.followingCount || 0
      }
    })
  } catch (error) {
    console.error('Get user profile error:', error)
    res.status(500).json({ error: 'Internal server error' })
  }
})

// Get user by username
router.get('/:username', authenticateToken, async (req, res) => {
  try {
    const user = await db.findUserByUsername(req.params.username)
    
    if (!user) {
      return res.status(404).json({ error: 'User not found' })
    }
    
    const stats = await db.getUserStats(user.id)
    
    res.json({
      user: {
        id: user.id,
        username: user.username,
        avatar: user.avatar_url,
        postsCount: stats.postsCount || 0,
        followersCount: stats.followersCount || 0,
        followingCount: stats.followingCount || 0
      }
    })
  } catch (error) {
    console.error('Get user by username error:', error)
    res.status(500).json({ error: 'Internal server error' })
  }
})

module.exports = router