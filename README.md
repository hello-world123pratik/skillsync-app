<div align="center">
  <h1>SkillSync</h1>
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

## What is SkillSync?

SkillSync is a full-stack SaaS collaboration platform that gives teams a single place to:

- Chat in real-time — group messages, direct messages, emoji reactions, typing indicators
- Schedule events — interactive calendar with group event creation
- Manage groups — create, discover, and join communities with tags and visibility settings
- Stay notified — in-app notification center with real-time delivery
- Build profiles — skills, bio, social links, online presence
- Find people — search users by name or skill, with online status

---

## Getting Started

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
cp .env.example .env
npm install
npm run dev
```

.env variables:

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
cp .env.example .env
npm install
npm run dev
```

.env variables:

```env
VITE_API_URL=http://localhost:5000/api
VITE_SOCKET_URL=http://localhost:5000
```

---

## Project Structure

```
SkillSync/
├── Backend/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── uploads/
│   ├── server.js
│   └── .env.example
│
└── Frontend/
    └── src/
        ├── components/
        ├── context/
        ├── pages/
        ├── config.js
        └── index.css
```

---

## API Reference

### Auth
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Create account |
| POST | `/api/auth/login` | Login → JWT |

### Groups
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/groups` | All public groups |
| GET | `/api/groups/my` | User's groups |
| POST | `/api/groups` | Create group |
| GET | `/api/groups/:id` | Group detail |
| PUT | `/api/groups/:id` | Update group |
| POST | `/api/groups/:id/join` | Join group |
| POST | `/api/groups/:id/leave` | Leave group |

### Messages
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/messages/:groupId` | Group messages |
| POST | `/api/messages` | Send message |
| PATCH | `/api/messages/:id/edit` | Edit message |
| DELETE | `/api/messages/:id` | Delete message |

### Events
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/events` | Personal events |
| POST | `/api/events` | Create event |

### Notifications
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/notifications` | Latest notifications |
| PATCH | `/api/notifications/read-all` | Mark all read |

### Profile & Users
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/profile` | Own profile |
| PUT | `/api/profile` | Update profile |
| GET | `/api/users` | All users |

---

## Socket.io Events

### Client → Server
- user:online
- group:join
- group:leave
- dm:join
- typing:start
- typing:stop

### Server → Client
- message:new
- message:edited
- message:deleted
- message:reaction
- typing:update
- dm:new
- presence:update
- notification:{userId}

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React, Vite, Tailwind CSS |
| Routing | React Router |
| Animation | Framer Motion |
| Real-time | Socket.io |
| Backend | Node.js, Express |
| Database | MongoDB |
| Auth | JWT |
| Files | Multer |

---

## Bugs Fixed (v2 → v3)

- Route ordering conflict fixed
- Replaced bcrypt with bcryptjs
- Removed polling, added Socket.io
- Fixed JWT mismatch in sidebar
- Improved file upload structure
- Added onboardingComplete field
- Fixed event authorization
- Improved dashboard data
- Added missing dependencies
- Fixed mobile UI overlap

---

## Features Added (v2 → v3)

### Real-time Engine
- Instant messaging
- Typing indicators
- Online presence

### Chat Improvements
- Emoji reactions
- Message editing
- Soft delete
- Reply preview
- Search messages

### New Pages
- Direct Messages
- Onboarding

### Notifications
- Real-time notification center
- Read and clear options
- Auto-expiry

### Groups
- Tags
- Emoji avatars
- Visibility toggle
- Member presence

### Calendar
- Interactive calendar
- Event creation
- Group notifications

### Profiles
- Editable profile sections
- Skills and links
- Online status

---

## Free Deployment Options

| Service | Frontend | Backend | Database |
|---------|----------|---------|----------|
| Vercel | Yes | No | No |
| Render | No | Yes | No |
| Railway | No | Yes | Yes |
| MongoDB Atlas | No | No | Yes |

---

## Future Enhancements

- Group invite links  
- Push notifications  
- Message pinning  
- File previews  
- Message threads  
- Group roles  
- OAuth login  
- Markdown support  
- Analytics dashboard  
- Scheduled messages  

---

## License

MIT — free to use, modify, and distribute.

---


