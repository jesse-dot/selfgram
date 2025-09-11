const Database = require('better-sqlite3')
const path = require('path')
const fs = require('fs')
const { v4: uuidv4 } = require('uuid')

// Initialize database
const dbPath = process.env.DATABASE_PATH || './database.sqlite'
const db = new Database(dbPath)

// Enable foreign keys
db.pragma('foreign_keys = ON')

// Initialize database schema
function initializeDatabase() {
  const schemaPath = path.join(__dirname, 'schema.sql')
  const schema = fs.readFileSync(schemaPath, 'utf-8')
  
  // Split schema by semicolons and execute each statement
  const statements = schema.split(';').filter(stmt => stmt.trim())
  
  statements.forEach(statement => {
    try {
      db.exec(statement)
    } catch (error) {
      console.error('Schema execution error:', error)
    }
  })
  
  console.log('✅ Database initialized successfully')
}

// Initialize on startup
initializeDatabase()

// User operations
const findUserByUsername = db.prepare(`
  SELECT * FROM users WHERE username = ?
`)

const findUserByUsernameOrEmail = db.prepare(`
  SELECT * FROM users WHERE username = ? OR email = ?
`)

const findUserById = db.prepare(`
  SELECT * FROM users WHERE id = ?
`)

const createUserStmt = db.prepare(`
  INSERT INTO users (id, username, email, password_hash, created_at, updated_at)
  VALUES (?, ?, ?, ?, datetime('now'), datetime('now'))
`)

const getUserStatsStmt = db.prepare(`
  SELECT 
    (SELECT COUNT(*) FROM photos WHERE user_id = ?) as postsCount,
    0 as followersCount,
    0 as followingCount
`)

// Photo operations
const createPhotoStmt = db.prepare(`
  INSERT INTO photos (id, user_id, caption, image_url, thumbnail_url, width, height, file_size, created_at)
  VALUES (?, ?, ?, ?, ?, ?, ?, ?, datetime('now'))
`)

const getPhotoFeedStmt = db.prepare(`
  SELECT 
    p.*,
    u.username,
    u.avatar_url as user_avatar,
    (SELECT COUNT(*) FROM likes WHERE photo_id = p.id) as likes_count,
    (SELECT COUNT(*) FROM likes WHERE photo_id = p.id AND user_id = ?) as is_liked
  FROM photos p
  JOIN users u ON p.user_id = u.id
  ORDER BY p.created_at DESC
  LIMIT ? OFFSET ?
`)

const findPhotoByIdStmt = db.prepare(`
  SELECT * FROM photos WHERE id = ?
`)

const getPhotoWithDetailsStmt = db.prepare(`
  SELECT 
    p.*,
    u.username,
    u.avatar_url as user_avatar,
    (SELECT COUNT(*) FROM likes WHERE photo_id = p.id) as likes_count,
    (SELECT COUNT(*) FROM likes WHERE photo_id = p.id AND user_id = ?) as is_liked
  FROM photos p
  JOIN users u ON p.user_id = u.id
  WHERE p.id = ?
`)

const deletePhotoStmt = db.prepare(`
  DELETE FROM photos WHERE id = ?
`)

// Like operations
const findLikeStmt = db.prepare(`
  SELECT * FROM likes WHERE user_id = ? AND photo_id = ?
`)

const createLikeStmt = db.prepare(`
  INSERT INTO likes (id, user_id, photo_id, created_at)
  VALUES (?, ?, ?, datetime('now'))
`)

const removeLikeStmt = db.prepare(`
  DELETE FROM likes WHERE user_id = ? AND photo_id = ?
`)

// Database functions
const dbFunctions = {
  // User functions
  findUserByUsername: (username) => {
    return findUserByUsername.get(username)
  },
  
  findUserByUsernameOrEmail: (username, email) => {
    return findUserByUsernameOrEmail.get(username, email)
  },
  
  findUserById: (id) => {
    return findUserById.get(id)
  },
  
  createUser: ({ username, email, passwordHash }) => {
    const id = uuidv4()
    createUserStmt.run(id, username, email, passwordHash)
    return { id, username, email, avatar_url: null }
  },
  
  getUserStats: (userId) => {
    return getUserStatsStmt.get(userId)
  },
  
  // Photo functions
  createPhoto: ({ userId, caption, imageUrl, thumbnailUrl, width, height, fileSize }) => {
    const id = uuidv4()
    const now = new Date().toISOString()
    createPhotoStmt.run(id, userId, caption, imageUrl, thumbnailUrl, width, height, fileSize)
    return { 
      id, 
      user_id: userId, 
      caption, 
      image_url: imageUrl, 
      thumbnail_url: thumbnailUrl,
      created_at: now 
    }
  },
  
  getPhotoFeed: (userId, offset, limit) => {
    return getPhotoFeedStmt.all(userId, limit, offset)
  },
  
  findPhotoById: (id) => {
    return findPhotoByIdStmt.get(id)
  },
  
  getPhotoWithDetails: (photoId, userId) => {
    return getPhotoWithDetailsStmt.get(userId, photoId)
  },
  
  deletePhoto: (id) => {
    return deletePhotoStmt.run(id)
  },
  
  // Like functions
  findLike: (userId, photoId) => {
    return findLikeStmt.get(userId, photoId)
  },
  
  createLike: (userId, photoId) => {
    const id = uuidv4()
    createLikeStmt.run(id, userId, photoId)
    return { id, user_id: userId, photo_id: photoId }
  },
  
  removeLike: (userId, photoId) => {
    return removeLikeStmt.run(userId, photoId)
  }
}

module.exports = dbFunctions