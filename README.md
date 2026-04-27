<div align="center">
  <h1>⚡ SkillSync</h1>
  <p><strong>A real-time collaboration platform for students, developers, and communities</strong></p>
  <p>
    <img src="https://img.shields.io/badge/React-19-61dafb?style=flat-square&logo=react" />
    <img src="https://img.shields.io/badge/Node.js-Express-green?style=flat-square&logo=node.js" />
    <img src="https://img.shields.io/badge/MongoDB-Mongoose-47a248?style=flat-square&logo=mongodb" />
    <img src="https://img.shields.io/badge/Socket.io-Real--time-black?style=flat-square&logo=socket.io" />
    <img src="https://img.shields.io/badge/License-MIT-blue?style=flat-square" />
  </p>
</div>

---

## ✨ What is SkillSync?

SkillSync is a **full-stack SaaS collaboration platform** that gives teams a single place to:

- 💬 **Chat in real-time** — group messages, direct messages, emoji reactions, typing indicators
- 📅 **Schedule events** — interactive calendar with group event creation
- 👥 **Manage groups** — create, discover, and join communities with tags & visibility settings
- 🔔 **Stay notified** — in-app notification center with real-time delivery
- 🧑 **Build profiles** — skills, bio, social links, online presence
- 🔍 **Find people** — search users by name or skill, with online status

---

## 🚀 Getting Started

### Prerequisites

| Tool | Minimum Version |
|------|----------------|
| Node.js | 18.x |
| MongoDB | 6.x (local or Atlas) |
| npm | 9.x |

---

### 1. Clone / Extract

```bash
cd SkillSync
```

### 2. Backend Setup

```bash
cd Backend
cp .env.example .env        # Fill in your values
npm install
npm run dev                 # Starts on http://localhost:5000
```

**`.env` variables:**

```env
MONGO_URI=mongodb://localhost:27017/skillsync
JWT_SECRET=your-very-long-random-secret-here
PORT=5000
FRONTEND_URL=http://localhost:5173
BASE_URL=http://localhost:5000
```

### 3. Frontend Setup

```bash
cd Frontend
cp .env.example .env        # Already has defaults
npm install
npm run dev                 # Starts on http://localhost:5173
```

**`.env` variables:**

```env
VITE_API_URL=http://localhost:5000/api
VITE_SOCKET_URL=http://localhost:5000
```

---

## 📁 Project Structure

```
SkillSync/
├── Backend/
│   ├── config/
│   │   └── db.js                   # MongoDB connection
│   ├── controllers/
│   │   ├── authController.js       # Register, login
│   │   ├── profileController.js    # Profile CRUD
│   │   ├── groupController.js      # Group management
│   │   ├── messageController.js    # Chat, DMs, reactions, search
│   │   └── eventController.js      # Calendar events
│   ├── middleware/
│   │   ├── authMiddleware.js       # JWT verification
│   │   └── uploadMiddleware.js     # Multer file handling
│   ├── models/
│   │   ├── User.js                 # User schema (skills, bio, socials)
│   │   ├── groupModel.js           # Group schema (tags, visibility)
│   │   ├── MessageModel.js         # Message (reactions, edits, replies)
│   │   ├── EventModel.js           # Calendar events
│   │   ├── NotificationModel.js    # In-app notifications (TTL: 30d)
│   │   └── ReactionModel.js        # Emoji reactions
│   ├── routes/                     # Express routers
│   ├── uploads/                    # Uploaded files
│   │   ├── avatars/                # Profile images
│   │   └── files/                  # Chat file attachments
│   ├── server.js                   # Express + Socket.io entry
│   └── .env.example
│
└── Frontend/
    └── src/
        ├── components/
        │   ├── layout/
        │   │   └── AppShell.jsx    # Persistent sidebar layout
        │   ├── ui/
        │   │   ├── NotificationPanel.jsx
        │   │   ├── Modal.jsx
        │   │   ├── Skeleton.jsx
        │   │   ├── EmptyState.jsx
        │   │   └── PageLoader.jsx
        │   └── GroupInfoSidebar.jsx
        ├── context/
        │   ├── AuthContext.jsx     # JWT auth state
        │   ├── SocketContext.jsx   # Socket.io connection & presence
        │   ├── NotificationContext.jsx
        │   └── ToastContext.jsx
        ├── pages/
        │   ├── HomePage.jsx        # Public landing page
        │   ├── Login.jsx / Register.jsx
        │   ├── Onboarding.jsx      # 5-step new user onboarding
        │   ├── Dashboard.jsx       # Activity overview
        │   ├── GroupChatPage.jsx   # Real-time chat with reactions
        │   ├── AllMyGroupsPage.jsx # User's groups with presence
        │   ├── MyGroupsPage.jsx    # Group discovery + search
        │   ├── GroupCreatePage.jsx # Create with emoji, tags, visibility
        │   ├── CalendarPage.jsx    # Full calendar grid + events
        │   ├── UserProfilePage.jsx # Edit profile with tabs
        │   ├── OtherUserProfilePage.jsx
        │   ├── StartChatPage.jsx   # People directory
        │   └── DMPage.jsx          # Direct messaging
        ├── config.js               # API_URL, SOCKET_URL
        └── index.css               # Design system
```

---

## 🔌 API Reference

### Auth
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Create account |
| POST | `/api/auth/login` | Login → JWT |

### Groups
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/groups` | All public groups (supports `?search=&tag=`) |
| GET | `/api/groups/my` | User's groups |
| POST | `/api/groups` | Create group |
| GET | `/api/groups/:id` | Group detail + members |
| PUT | `/api/groups/:id` | Update group (admin) |
| POST | `/api/groups/:id/join` | Join group |
| POST | `/api/groups/:id/leave` | Leave group |
| DELETE | `/api/groups/:groupId/members/:memberId` | Remove member (admin) |

### Messages
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/messages/:groupId` | Group messages (paginated) |
| POST | `/api/messages` | Send message (multipart, file optional) |
| PATCH | `/api/messages/:id/edit` | Edit own message |
| DELETE | `/api/messages/:id` | Delete own message (soft) |
| POST | `/api/messages/:id/react` | Toggle emoji reaction |
| GET | `/api/messages/direct/:userId` | DM thread |
| POST | `/api/messages/direct` | Send DM |
| GET | `/api/messages/conversations` | All DM threads |
| GET | `/api/messages/search?q=&groupId=` | Search messages |

### Events
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/events` | Personal events |
| POST | `/api/events` | Create personal event |
| GET | `/api/events/group/:groupId` | Group events |
| POST | `/api/events/group/:groupId` | Create group event |
| DELETE | `/api/events/:id` | Delete event |

### Notifications
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/notifications` | Latest 30 notifications |
| GET | `/api/notifications/unread-count` | Unread count |
| PATCH | `/api/notifications/read-all` | Mark all read |
| PATCH | `/api/notifications/:id/read` | Mark one read |
| DELETE | `/api/notifications/all` | Clear all |

### Profile & Users
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/profile` | Own profile |
| PUT | `/api/profile` | Update profile + avatar |
| GET | `/api/users` | All users (supports `?search=`) |
| GET | `/api/users/:id` | Public profile |

### Dashboard
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/dashboard` | Groups, events, notifications, recent messages |

---

## 🔄 Socket.io Events

### Client → Server
| Event | Payload | Description |
|-------|---------|-------------|
| `user:online` | `userId` | Register presence |
| `group:join` | `groupId` | Join chat room |
| `group:leave` | `groupId` | Leave chat room |
| `dm:join` | `roomId` | Join DM room |
| `typing:start` | `{ groupId, userName }` | Start typing indicator |
| `typing:stop` | `{ groupId }` | Stop typing indicator |

### Server → Client
| Event | Payload | Description |
|-------|---------|-------------|
| `message:new` | Message object | New group message |
| `message:edited` | Message object | Edited message |
| `message:deleted` | `{ messageId }` | Deleted message |
| `message:reaction` | `{ messageId, reactions }` | Reaction toggled |
| `typing:update` | `{ userName, typing }` | Typing indicator |
| `dm:new` | Message object | New direct message |
| `presence:update` | `{ userId, status }` | Online/offline |
| `notification:{userId}` | Notification object | Personal notification |

---

## 🛠️ Tech Stack

| Layer | Technology |
|-------|-----------|
| **Frontend** | React 19, Vite 6, Tailwind CSS 3 |
| **Routing** | React Router 7 |
| **Animation** | Framer Motion 11 |
| **Icons** | Lucide React |
| **Real-time** | Socket.io 4 |
| **HTTP** | Axios |
| **Dates** | date-fns |
| **Emoji** | @emoji-mart/react |
| **Backend** | Node.js, Express 5 |
| **Database** | MongoDB + Mongoose 8 |
| **Auth** | JWT + bcryptjs |
| **Files** | Multer |
| **Env** | dotenv |

---

## 🐛 Bugs Fixed (v2 → v3)

1. **Route ordering conflict** — `/events/group/:groupId` was shadowed by `/:id`; fixed ordering
2. **Native `bcrypt` removed** — replaced with `bcryptjs` (no build tools required)
3. **Polling replaced with Socket.io** — chat no longer polls every 4 seconds
4. **GroupInfoSidebar JWT field mismatch** — now accepts `currentUserId` prop, no client-side decode
5. **File upload paths** — now organized into `uploads/avatars/` and `uploads/files/` subdirectories
6. **Missing `onboardingComplete` field** — added to User model and profile update flow
7. **Event deletion authorization** — now checks either `user` or `groupId` ownership
8. **Dashboard returning stale data** — now returns `upcomingEvents` array, `unreadNotifications`, `recentMessages`
9. **Emoji picker peer dep `emoji-mart` missing** — added to `package.json`
10. **AppShell `pb-16 md:pb-0`** — mobile bottom nav no longer overlaps chat input

---

## 🌟 Features Added (v2 → v3)

### Real-time Engine
- ✅ Socket.io replacing polling — instant message delivery
- ✅ Typing indicators with auto-timeout
- ✅ Online/offline presence across all views

### Chat Improvements
- ✅ Emoji reactions (toggle, grouped display)
- ✅ Message editing with inline UI
- ✅ Soft delete (shows "Message deleted" placeholder)
- ✅ Reply-to with context preview
- ✅ Message search within group
- ✅ Auto-growing textarea input

### New Pages
- ✅ **Direct Messages** (`/dm/:userId`) — private 1-on-1 chat
- ✅ **Onboarding** (`/onboarding`) — 5-step guided setup for new users

### Notifications
- ✅ Full notification center with real-time delivery
- ✅ Mark read, mark all, clear all
- ✅ Auto-expires after 30 days (MongoDB TTL index)
- ✅ Triggered for: new messages, group joins, event creation

### Groups
- ✅ Tags — add up to 5 tags when creating/editing groups
- ✅ Emoji avatar picker
- ✅ Public / Private visibility toggle
- ✅ Tag-based filtering on discovery page
- ✅ Member online status in sidebar and group cards

### Calendar
- ✅ Full interactive calendar grid (month view)
- ✅ Click any day to create event on that date
- ✅ Event notifications sent to all group members

### Profiles
- ✅ Tabbed edit interface (Profile / Skills / Links)
- ✅ Bio, location, GitHub, LinkedIn, website fields
- ✅ Skills shown as badge chips on public profiles
- ✅ Online status indicator on public profile view
- ✅ "Message" button → opens DM

### Architecture
- ✅ Lazy loading for all pages (code splitting)
- ✅ `AppShell` sidebar layout replaces navbar for all auth pages
- ✅ `SocketContext` centralizes socket connection
- ✅ `NotificationContext` centralizes notification state
- ✅ Optimized Vite chunks — vendor, motion, emoji, socket all separate

---

## 🚀 Free Deployment Options

| Service | Frontend | Backend | Database |
|---------|----------|---------|----------|
| **Vercel** | ✅ Free | — | — |
| **Render** | — | ✅ Free tier | — |
| **Railway** | — | ✅ $5/mo | ✅ MongoDB |
| **MongoDB Atlas** | — | — | ✅ 512MB free |
| **Fly.io** | — | ✅ Free tier | — |

**Recommended setup:**
1. MongoDB Atlas (free 512MB cluster)
2. Render (free backend, set `MONGO_URI` + `JWT_SECRET`)
3. Vercel (free frontend, set `VITE_API_URL` + `VITE_SOCKET_URL`)

> ⚠️ For Socket.io to work on free tiers, ensure your backend supports WebSocket connections. Render's free tier supports this.

---

## 🔮 Future Enhancements

- [ ] **Group invite links** — shareable URLs with join tokens
- [ ] **Push notifications** — PWA + Web Push API
- [ ] **Message pinning** — pin important messages to group top
- [ ] **File previews** — image gallery view in chat
- [ ] **Message threads** — reply chains (Slack-style)
- [ ] **Group roles** — moderator tier between member and admin
- [ ] **OAuth login** — Google / GitHub (using Passport.js, free)
- [ ] **Markdown in messages** — rich text with react-markdown
- [ ] **Group analytics** — message activity heatmap
- [ ] **Scheduled messages** — send at a future time

---

## 📄 License

MIT — free to use, modify, and distribute.

---

<div align="center">
  <p>Built with ❤️ using React, Node.js, MongoDB, and Socket.io</p>
  <p><strong>SkillSync v3</strong></p>
</div>
