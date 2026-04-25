# Instagram Clone — MERN Stack

A full-featured Instagram clone built with MongoDB, Express.js, React, and Node.js.

---

## 📁 Project Structure

```
instagram-mern/
├── backend/          # Express + Node.js API
│   ├── config/       # DB and Cloudinary config
│   ├── controllers/  # Route handlers
│   ├── middleware/   # Auth middleware
│   ├── models/       # Mongoose models
│   ├── routes/       # Express routes
│   └── server.js
└── frontend/         # React app
    └── src/
        ├── components/
        │   ├── common/   # Suggestions sidebar
        │   ├── layout/   # Navbar, Layout
        │   ├── post/     # PostCard, PostModal, CreatePostModal, CommentInput
        │   └── story/    # StoriesBar, StoryViewer
        ├── context/      # AuthContext, SocketContext
        ├── pages/        # All page components
        └── utils/        # API client, helpers
```

---

## 🚀 Features

- **Authentication** — JWT-based register/login
- **Feed** — Infinite scroll, following-based posts
- **Stories** — 24hr expiry, progress bar, multi-story viewer
- **Posts** — Create (multi-image/video), like, comment, save, delete
- **Profile** — Grid view, follow/unfollow, edit profile, bio
- **Explore** — Discover new posts in a masonry-style grid
- **Notifications** — Likes, comments, follows
- **Direct Messages** — Real-time chat via Socket.io
- **Search** — Find users by username or name

---

## ⚙️ Setup

### Prerequisites
- Node.js 18+
- MongoDB (local or Atlas)
- Cloudinary account (for media uploads)

---

### 1. Backend

```bash
cd backend
npm install
cp .env.example .env
# Fill in your MONGO_URI, JWT_SECRET, and Cloudinary credentials
npm run dev
```

### 2. Frontend

```bash
cd frontend
npm install
npm start
```

The frontend runs on **http://localhost:3000** and proxies API calls to **http://localhost:5000**.

---

## 🛠 Environment Variables (backend/.env)

| Variable | Description |
|---|---|
| `PORT` | Server port (default: 5000) |
| `MONGO_URI` | MongoDB connection string |
| `JWT_SECRET` | Secret key for JWT tokens |
| `JWT_EXPIRE` | Token expiry (e.g. `7d`) |
| `CLOUDINARY_CLOUD_NAME` | Cloudinary cloud name |
| `CLOUDINARY_API_KEY` | Cloudinary API key |
| `CLOUDINARY_API_SECRET` | Cloudinary API secret |

---

## 📡 API Endpoints

### Auth
| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/register` | Register new user |
| POST | `/api/auth/login` | Login |
| GET | `/api/auth/me` | Get current user |

### Posts
| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/posts/feed` | Get following feed |
| GET | `/api/posts/explore` | Get explore posts |
| POST | `/api/posts` | Create post (multipart) |
| GET | `/api/posts/:id` | Get single post |
| DELETE | `/api/posts/:id` | Delete post |
| POST | `/api/posts/:id/like` | Like/unlike post |
| POST | `/api/posts/:id/save` | Save/unsave post |
| POST | `/api/posts/:id/comments` | Add comment |
| DELETE | `/api/posts/:id/comments/:commentId` | Delete comment |

### Users
| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/users/search?q=` | Search users |
| GET | `/api/users/suggestions` | Suggested users |
| GET | `/api/users/saved` | Saved posts |
| GET | `/api/users/:username` | Get user profile |
| PUT | `/api/users/profile` | Update profile |
| POST | `/api/users/follow/:id` | Follow/unfollow |

### Stories
| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/stories` | Get stories feed |
| POST | `/api/stories` | Create story |
| POST | `/api/stories/:id/view` | Mark as viewed |
| DELETE | `/api/stories/:id` | Delete story |

### Messages
| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/messages/conversations` | List conversations |
| GET | `/api/messages/conversations/:userId` | Get/create DM |
| POST | `/api/messages/conversations/:id` | Send message |

### Notifications
| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/notifications` | Get notifications |
| GET | `/api/notifications/unread-count` | Unread count |
| PUT | `/api/notifications/mark-read` | Mark all read |

---

## 🔌 Socket.io Events

| Event | Direction | Payload |
|---|---|---|
| `userOnline` | Client → Server | `userId` |
| `onlineUsers` | Server → All | `userId[]` |
| `sendMessage` | Client → Server | `{ senderId, receiverId, message }` |
| `receiveMessage` | Server → Client | `{ senderId, message }` |

---

## 🧱 Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 18, React Router 6, Socket.io Client |
| Backend | Node.js, Express.js |
| Database | MongoDB + Mongoose |
| Auth | JWT + bcrypt |
| Media | Cloudinary + Multer |
| Real-time | Socket.io |
| Styling | Pure CSS with CSS Variables |
