# PicHub Backend Starter

A complete, production-ready backend server for the PicHub decentralized photo sharing platform.

## Features

- ✅ User authentication (register, login, JWT tokens)
- ✅ Photo upload with automatic resizing and thumbnail generation
- ✅ Photo feed with pagination
- ✅ Like/unlike functionality
- ✅ SQLite database (easily replaceable with PostgreSQL)
- ✅ File upload handling with validation
- ✅ Security middleware (rate limiting, CORS, helmet)
- ✅ Error handling and validation
- ✅ Production-ready structure

## Quick Start

1. **Clone and install dependencies:**
   ```bash
   cd backend-starter
   npm install
   ```

2. **Set up environment variables:**
   ```bash
   cp .env.example .env
   # Edit .env with your configuration
   # IMPORTANT: Make sure JWT_SECRET is set to a secure value
   ```

3. **Start the server:**
   ```bash
   # Development mode with auto-reload
   npm run dev
   
   # Production mode
   npm start
   ```

4. **Test the health endpoint:**
   ```bash
   curl http://localhost:3000/health
   ```

## API Endpoints

### Authentication
- `POST /auth/register` - Register new user
- `POST /auth/login` - User login
- `GET /auth/verify` - Verify token

### Photos
- `GET /photos/feed` - Get photo feed (paginated)
- `POST /photos` - Upload photo
- `GET /photos/:id` - Get single photo
- `POST /photos/:id/like` - Like/unlike photo
- `DELETE /photos/:id` - Delete photo

### Users
- `GET /users/me` - Get current user profile
- `GET /users/:username` - Get user by username

### System
- `GET /health` - Health check

## Environment Configuration

Key environment variables in `.env`:

```bash
# Server
PORT=3000
NODE_ENV=production

# Database
DATABASE_TYPE=sqlite
DATABASE_PATH=./database.sqlite

# Security
JWT_SECRET=your-secure-secret-here

# File Upload
UPLOAD_DIR=./uploads
MAX_FILE_SIZE=10485760

# CORS
CORS_ORIGIN=https://your-frontend-domain.com
```

## Production Deployment

### Option 1: Docker

```bash
# Build image
docker build -t pichub-backend .

# Run container
docker run -d \
  --name pichub-backend \
  -p 3000:3000 \
  -v $(pwd)/uploads:/app/uploads \
  -v $(pwd)/database.sqlite:/app/database.sqlite \
  -e JWT_SECRET=your-secure-secret \
  -e CORS_ORIGIN=https://your-frontend.com \
  pichub-backend
```

### Option 2: Process Manager (PM2)

```bash
# Install PM2
npm install -g pm2

# Start with PM2
pm2 start server.js --name pichub-backend

# Save PM2 configuration
pm2 save
pm2 startup
```

### Option 3: Systemd Service

Create `/etc/systemd/system/pichub-backend.service`:

```ini
[Unit]
Description=PicHub Backend Server
After=network.target

[Service]
Type=simple
User=your-user
WorkingDirectory=/path/to/backend-starter
ExecStart=/usr/bin/node server.js
Restart=always
RestartSec=10
Environment=NODE_ENV=production
EnvironmentFile=/path/to/backend-starter/.env

[Install]
WantedBy=multi-user.target
```

Then:
```bash
sudo systemctl enable pichub-backend
sudo systemctl start pichub-backend
```

## Database Switching

### To PostgreSQL:

1. Install PostgreSQL driver:
   ```bash
   npm install pg
   ```

2. Update `database/db.js` to use PostgreSQL instead of SQLite

3. Set environment variable:
   ```bash
   DATABASE_URL=postgresql://user:password@localhost:5432/pichub
   ```

### To MySQL:

1. Install MySQL driver:
   ```bash
   npm install mysql2
   ```

2. Update database configuration accordingly

## Security Notes

- Change `JWT_SECRET` to a strong, random value
- Set `CORS_ORIGIN` to your frontend domain in production
- Use HTTPS in production
- Consider adding rate limiting per user
- Regularly update dependencies
- Set up proper logging and monitoring

## File Structure

```
backend-starter/
├── database/
│   ├── db.js              # Database operations
│   └── schema.sql         # Database schema
├── middleware/
│   └── auth.js            # Authentication middleware
├── routes/
│   ├── auth.js            # Authentication routes
│   ├── photos.js          # Photo management routes
│   └── users.js           # User routes
├── .env.example           # Environment template
├── package.json           # Dependencies
├── server.js              # Main server file
└── README.md              # This file
```

## Testing

Run the test suite:
```bash
npm test
```

## Support

This backend is designed to work seamlessly with the PicHub frontend. For issues or questions:

1. Check the API documentation in the frontend app
2. Verify your environment configuration
3. Check server logs for detailed error messages
4. Ensure your frontend CORS settings match

## License

MIT License - feel free to use this for your own projects!