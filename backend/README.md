# Mini Social Post Application — Backend API

Production-ready REST API backend for a social feed application built with Node.js, Express, MongoDB Atlas (Mongoose), JWT authentication, and Cloudinary image uploads.

## Overview

- **Strictly two MongoDB collections**: `users` and `posts`. Likes and comments are embedded inside each post document, and author/liker/commenter usernames are denormalized so public feed reads require no `.populate()` joins.
- **Public feed**: Anyone can browse `GET /api/posts` without signing in. Sending a valid Bearer token adds accurate `likedByMe` flags.
- **Flexible posts**: A post can contain text, an image, or both (at least one non-empty value is required).
- **Ephemeral-filesystem safe**: Uploaded images are buffered in memory via Multer and streamed directly to Cloudinary (`social-post-app` folder). Nothing is written to local disk.
- **Concurrency-safe likes**: `PUT /api/posts/:id/like` uses conditional atomic `findOneAndUpdate` operations (`$pull` / `$push` guarded with `$ne`) so concurrent requests never produce duplicate likes.

## Tech Stack

- **Runtime**: Node.js 18+ (CommonJS)
- **Framework**: Express
- **Database**: MongoDB Atlas via Mongoose
- **Authentication**: JWT (`jsonwebtoken`, 7-day expiry) + `bcryptjs` (salt rounds: 10)
- **Media uploads**: `multer` (`memoryStorage`, max 5 MB) + `cloudinary` (`upload_stream`)
- **Security & Utilities**: `helmet`, `cors`, `express-rate-limit`, `morgan`, `dotenv`
- **Dev**: `nodemon`

## Local Setup

1. **Install dependencies** (from the `backend/` directory):
   ```bash
   npm install
   ```

2. **Create your environment file**:
   ```bash
   cp .env.example .env
   ```
   On PowerShell:
   ```powershell
   Copy-Item .env.example .env
   ```

3. **Fill in `.env`** (see the table below). To generate a strong `JWT_SECRET`:
   ```bash
   node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
   ```

4. **Start the server**:
   - Development (auto-reload): `npm run dev`
   - Production: `npm start`

5. **Verify health check**:
   ```bash
   curl http://localhost:5000/api/health
   ```

## Environment Variables

| Variable | Required | Default | Description |
| --- | --- | --- | --- |
| `PORT` | No | `5000` | Port the HTTP server listens on. Render sets this automatically. |
| `NODE_ENV` | No | `development` | Set to `production` in production (disables `morgan("dev")` and hides internal error details). |
| `MONGO_URI` | **Yes** | — | MongoDB Atlas connection string. Server exits on startup if missing. |
| `JWT_SECRET` | **Yes** | — | Secret used to sign/verify JWT tokens. Server exits on startup if missing. |
| `CLIENT_URL` | No | — | Allowed frontend origin(s), comma-separated (e.g., `https://app.vercel.app`). `http://localhost:5173` and `http://localhost:3000` are always allowed. |
| `CLOUDINARY_CLOUD_NAME` | For images | — | Cloudinary cloud name. |
| `CLOUDINARY_API_KEY` | For images | — | Cloudinary API key. |
| `CLOUDINARY_API_SECRET` | For images | — | Cloudinary API secret. |

> Text-only posts work without Cloudinary credentials; uploading an image requires all three Cloudinary variables.

## Folder Structure

```text
.
├── server.js                    # Entry point: env check, DB connect, listen
├── package.json
├── .env.example
├── .gitignore
├── README.md
└── src/
    ├── app.js                   # Express app setup, security, CORS, routes
    ├── config/
    │   ├── db.js                # Mongoose connection helper
    │   └── cloudinary.js        # Cloudinary SDK configuration
    ├── models/
    │   ├── User.js              # users collection (case-insensitive unique username)
    │   └── Post.js              # posts collection (embedded likes & comments)
    ├── controllers/
    │   ├── authController.js    # signup, login, getMe
    │   └── postController.js    # createPost, getPosts, toggleLike, addComment
    ├── routes/
    │   ├── authRoutes.js        # /api/auth/*
    │   └── postRoutes.js        # /api/posts/*
    ├── middleware/
    │   ├── auth.js              # protect & optionalAuth
    │   ├── upload.js            # Multer memoryStorage + type/size limits
    │   ├── validate.js          # Request body & ObjectId validation
    │   └── errorHandler.js      # notFound + centralized error handler
    └── utils/
        ├── generateToken.js     # 7d JWT signer
        ├── formatPost.js        # Single canonical post response formatter
        ├── asyncHandler.js      # Async controller error wrapper
        └── uploadToCloudinary.js# Buffer-to-Cloudinary upload_stream helper
```

## API Documentation

Base URL: `/api`

All error responses follow a uniform shape:
```json
{
  "message": "Human-readable error description",
  "errors": [{ "field": "email", "message": "Please provide a valid email address" }]
}
```
(`errors` is included when field-level validation details are available.)

### Canonical Post Response Shape

Every endpoint that returns a post uses `src/utils/formatPost.js`:

```json
{
  "_id": "665f1a2b3c4d5e6f7a8b9c0d",
  "user": "665f1a003c4d5e6f7a8b9c01",
  "username": "sam.dev",
  "text": "Hello from the feed!",
  "image": "https://res.cloudinary.com/<cloud>/image/upload/v123/social-post-app/abc.jpg",
  "likes": [
    {
      "userId": "665f1a003c4d5e6f7a8b9c02",
      "username": "alex_99"
    }
  ],
  "comments": [
    {
      "_id": "665f1b113c4d5e6f7a8b9c99",
      "userId": "665f1a003c4d5e6f7a8b9c02",
      "username": "alex_99",
      "text": "Nice post!",
      "createdAt": "2026-01-01T12:00:00.000Z"
    }
  ],
  "likesCount": 1,
  "commentsCount": 1,
  "likedByMe": false,
  "createdAt": "2026-01-01T11:55:00.000Z",
  "updatedAt": "2026-01-01T12:00:00.000Z"
}
```

---

### Health Check

#### `GET /api/health`
- **Auth required**: No
- **Response (`200`)**:
  ```json
  {
    "status": "ok",
    "uptime": 12.345
  }
  ```

---

### Authentication

Auth routes are rate-limited to **30 requests per 15 minutes per IP**.

#### `POST /api/auth/signup`
- **Auth required**: No
- **Body (`application/json`)**:
  ```json
  {
    "username": "sam.dev",
    "email": "sam@example.com",
    "password": "strongpassword123"
  }
  ```
- **Validation**:
  - `username`: 3–30 chars, only letters, numbers, underscores, and dots (unique, case-insensitive).
  - `email`: valid email format (stored lowercase, unique).
  - `password`: minimum 6 characters (stored as bcrypt hash, never returned).
- **Response (`201`)**:
  ```json
  {
    "token": "<jwt_token>",
    "user": {
      "id": "665f1a003c4d5e6f7a8b9c01",
      "username": "sam.dev",
      "email": "sam@example.com"
    }
  }
  ```
- **Errors**:
  - `400` Validation failed (missing/invalid fields)
  - `409` Email already exists (`"An account with this email already exists"`) or username already taken (`"This username is already taken"`)
  - `429` Rate limit exceeded

#### `POST /api/auth/login`
- **Auth required**: No
- **Body (`application/json`)**:
  ```json
  {
    "email": "sam@example.com",
    "password": "strongpassword123"
  }
  ```
- **Response (`200`)**:
  ```json
  {
    "token": "<jwt_token>",
    "user": {
      "id": "665f1a003c4d5e6f7a8b9c01",
      "username": "sam.dev",
      "email": "sam@example.com"
    }
  }
  ```
- **Errors**:
  - `400` Validation failed (missing email or password)
  - `401` Wrong email or password (always returns `"Invalid email or password"`)
  - `429` Rate limit exceeded

#### `GET /api/auth/me`
- **Auth required**: Yes (`Authorization: Bearer <token>`)
- **Response (`200`)**:
  ```json
  {
    "user": {
      "id": "665f1a003c4d5e6f7a8b9c01",
      "username": "sam.dev",
      "email": "sam@example.com"
    }
  }
  ```
- **Errors**:
  - `401` Missing, invalid, or expired token, or user no longer exists

---

### Posts

#### `POST /api/posts`
- **Auth required**: Yes (`Authorization: Bearer <token>`)
- **Content-Type**: `multipart/form-data`
  - `text` (optional string, trimmed, max 1000 chars)
  - `image` (optional file: `image/jpeg`, `image/png`, `image/webp`, `image/gif`, max 5 MB)
  - At least one of non-empty `text` or `image` is required.
- **Response (`201`)**:
  ```json
  {
    "post": { "...canonical post object..." }
  }
  ```
- **Errors**:
  - `400` Empty post (neither text nor image), text over 1000 chars, unsupported file type, file exceeds 5 MB, or unexpected file field name
  - `401` Missing/invalid/expired token
  - `500` Cloudinary not configured
  - `502` Cloudinary upload failure

#### `GET /api/posts?page=1&limit=10`
- **Auth required**: Optional (public feed; valid Bearer token populates `likedByMe`)
- **Query params**:
  - `page`: positive integer (default `1`; invalid values fall back to `1`)
  - `limit`: positive integer, max `50` (default `10`; invalid values fall back to `10`)
- **Sort order**: Newest first (`{ createdAt: -1, _id: -1 }`).
- **Response (`200`)**:
  ```json
  {
    "posts": ["...canonical post objects..."],
    "page": 1,
    "limit": 10,
    "totalPosts": 24,
    "totalPages": 3,
    "hasMore": true
  }
  ```

#### `PUT /api/posts/:id/like`
- **Auth required**: Yes (`Authorization: Bearer <token>`)
- **Behavior**: Atomically toggles like/unlike for the authenticated user. Returns the full updated post so the frontend can replace its state directly.
- **Response (`200`)**:
  ```json
  {
    "post": { "...canonical post object with updated likes, likesCount, likedByMe..." }
  }
  ```
- **Errors**:
  - `400` Invalid ObjectId format for `:id`
  - `401` Missing/invalid/expired token
  - `404` Post not found

#### `POST /api/posts/:id/comment`
- **Auth required**: Yes (`Authorization: Bearer <token>`)
- **Body (`application/json`)**:
  ```json
  {
    "text": "Great update!"
  }
  ```
- **Validation**: `text` trimmed length must be 1–500 characters.
- **Response (`201`)**:
  ```json
  {
    "post": { "...canonical post object with appended comment and updated commentsCount..." }
  }
  ```
- **Errors**:
  - `400` Invalid ObjectId format or invalid/empty comment text
  - `401` Missing/invalid/expired token
  - `404` Post not found

---

## Deploying to Render

1. Push your monorepo to GitHub/GitLab.
2. In **MongoDB Atlas**:
   - Create a database user with read/write access to your database.
   - Under **Network Access**, add `0.0.0.0/0` (Allow Access from Anywhere) so Render's dynamic IPs can connect.
   - Copy the Node.js connection string for `MONGO_URI`.
3. In **Render**, create a new **Web Service** linked to your repository:
   - **Root Directory**: `backend`
   - **Runtime**: `Node`
   - **Build Command**: `npm install`
   - **Start Command**: `npm start`
4. Add the following **Environment Variables** in Render:
   - `NODE_ENV=production`
   - `MONGO_URI=<your Atlas URI>`
   - `JWT_SECRET=<generated 64-char random hex string>`
   - `CLOUDINARY_CLOUD_NAME=<your cloud name>`
   - `CLOUDINARY_API_KEY=<your api key>`
   - `CLOUDINARY_API_SECRET=<your api secret>`
   - `CLIENT_URL=<your deployed Vercel frontend URL>` (no trailing slash; comma-separate if you have multiple domains)
5. Deploy the backend and verify `https://<your-render-service>.onrender.com/api/health` returns `{"status":"ok",...}`.
6. After deploying your React frontend to **Vercel**, copy its live domain (e.g., `https://my-social-app.vercel.app`), update `CLIENT_URL` in Render's Environment Variables, and redeploy/save so Render restarts with the updated CORS allowlist.
7. **Cold-start note**: Free Render web services spin down after inactivity (typically ~15 minutes). The first request after sleep may take 30–60 seconds while the container wakes up.
