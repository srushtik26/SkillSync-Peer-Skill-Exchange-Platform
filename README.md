# SkillSync – Peer Skill Exchange Platform

A full-stack MERN application where people swap skills they can teach for skills they want to learn, featuring real-time video calls, chat, and advanced matching.

## 🚀 Features

### Core Features
- ✅ **Authentication** - JWT-based auth with password hashing
- ✅ **User Profiles** - Bio, city, availability, profile picture upload
- ✅ **Skills Management** - Add/remove skills you can teach and want to learn
- ✅ **Smart Matching** - Auto-match compatible skill exchange partners
- ✅ **Real-time Chat** - Socket.IO powered instant messaging
- ✅ **Video Calls** - WebRTC peer-to-peer video calling with signaling server
- ✅ **Notifications** - Real-time notifications for matches, messages, and calls
- ✅ **User Presence** - Online/offline status indicators
- ✅ **Ratings & Reviews** - Rate your skill exchange experiences
- ✅ **Search & Filter** - Find users by skill, city, availability, and status
- ✅ **Dark Mode** - Beautiful light/dark theme toggle

## 🛠️ Tech Stack

### Frontend
- React 18 + Vite
- TailwindCSS
- React Router
- Socket.IO Client
- Axios
- Context API

### Backend
- Node.js + Express
- MongoDB + Mongoose
- Socket.IO
- JWT Authentication
- bcrypt
- Multer (file uploads)

### Video Calling
- WebRTC (peer-to-peer)
- Socket.IO Signaling Server
- STUN/TURN servers

## 📁 Project Structure

```
skillsynk2/
├── backend/
│   ├── src/
│   │   ├── config/         # Database config
│   │   ├── controllers/    # Route controllers
│   │   ├── middleware/     # Auth & error handlers
│   │   ├── models/         # Mongoose models
│   │   ├── routes/         # API routes
│   │   ├── socket/         # Socket.IO handlers
│   │   ├── db/
│   │   │   └── seed.js      # Database seeding
│   │   └── index.js         # Express server
│   ├── video/
│   │   └── signalingServer.js  # WebRTC signaling server
│   └── uploads/            # Profile pictures
│
└── frontend/
    └── src/
        ├── api/            # Axios client
        ├── components/     # React components
        │   ├── video/      # Video call components
        │   └── ...
        ├── context/        # React Context (Auth, Socket)
        ├── hooks/          # Custom hooks (useVideoCall)
        ├── pages/          # Page components
        └── styles/         # CSS/Tailwind
```

## 🚦 Quick Start

### Prerequisites
- Node.js 18+
- MongoDB (local or Atlas)
- npm or yarn

### Backend Setup

1. **Install dependencies**
   ```bash
   cd backend
   npm install
   ```

2. **Create `.env` file**
   ```env
   PORT=5000
   MONGO_URI=mongodb://localhost:27017/skillsync
   JWT_SECRET=supersecretjwt
   CLIENT_ORIGIN=http://localhost:5173
   UPLOAD_DIR=uploads
   VIDEO_SIGNALING_PORT=5001
   ```

3. **Start backend server**
   ```bash
   npm run dev
   ```

4. **Start signaling server** (in a new terminal)
   ```bash
   npm run signaling
   ```

5. **Seed database**
   ```bash
   npm run seed
   ```

### Frontend Setup

1. **Install dependencies**
   ```bash
   cd frontend
   npm install
   ```

2. **Create `.env` file**
   ```env
   VITE_API_URL=http://localhost:5000/api
   VITE_SIGNALING_SERVER=http://localhost:5001
   ```

3. **Start dev server**
   ```bash
   npm run dev
   ```

Visit `http://localhost:5173` 🎉

## 🎮 Demo Account

**Email:** `demo@skillsync.dev`  
**Password:** `skillsync`

The demo account is pre-filled on the login page. Make sure to run `npm run seed` first to create it.

## 📡 API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/users/me` - Get current user
- `PUT /api/users/me` - Update profile

### Skills
- `GET /api/skills` - List all skills
- `POST /api/skills` - Create skill (admin)

### Matching
- `POST /api/matches` - Find/create match
- `GET /api/matches` - List user's matches

### Chat
- `GET /api/chat/:matchId` - Get chat messages
- `POST /api/chat` - Send message
- `PUT /api/chat/:matchId/read` - Mark as read

### Notifications
- `GET /api/notifications` - Get user notifications
- `PUT /api/notifications/:id/read` - Mark as read
- `PUT /api/notifications/read-all` - Mark all as read

### Ratings
- `POST /api/ratings` - Create rating
- `GET /api/ratings/user/:userId` - Get user ratings

### Search
- `GET /api/search/users` - Search users (query: skill, city, availability, status)
- `GET /api/search/skills` - Search skills

## 🎥 Video Calling

The video call system uses WebRTC for peer-to-peer communication:

1. **Signaling Server** - Runs on port 5001, handles WebRTC signaling
2. **Frontend Hook** - `useVideoCall` manages WebRTC connection
3. **Video Modal** - Full-screen video call interface with controls

### Features
- Mute/unmute microphone
- Turn camera on/off
- End call
- Responsive layout

### How It Works
1. User clicks "Start Video Call" in chat
2. Frontend requests camera/microphone permissions
3. Connects to signaling server
4. Exchanges WebRTC offer/answer and ICE candidates
5. Establishes peer-to-peer connection
6. Video streams are displayed

## 💬 Real-time Chat

- Socket.IO powered instant messaging
- Typing indicators
- Online/offline status
- Message history stored in MongoDB
- Real-time message delivery

## 🔔 Notifications

Real-time notifications for:
- New matches
- New messages
- Incoming calls
- New ratings

## 🌐 Deployment

### Backend (Render)

1. Connect GitHub repository
2. Set build command: `npm install`
3. Set start command: `node src/index.js`
4. Add environment variables:
   - `PORT`
   - `MONGO_URI`
   - `JWT_SECRET`
   - `CLIENT_ORIGIN`
   - `VIDEO_SIGNALING_PORT`

**Note:** For signaling server, deploy separately or use a service like Heroku/Railway.

### Frontend (Vercel)

1. Connect GitHub repository
2. Set build command: `npm run build`
3. Add environment variable:
   - `VITE_API_URL` (your backend URL)
   - `VITE_SIGNALING_SERVER` (your signaling server URL)

## 🐛 Troubleshooting

### Video calls not working?
- Check camera/microphone permissions
- Ensure signaling server is running
- Check browser console for WebRTC errors
- Verify STUN/TURN server configuration

### Socket.IO connection issues?
- Verify backend is running
- Check CORS settings
- Ensure JWT token is valid
- Check network tab for connection errors

### Database connection errors?
- Verify MongoDB is running
- Check `MONGO_URI` in `.env`
- For Atlas, ensure IP whitelist includes your IP

## 📝 License

MIT

## 👤 Author

Srushti Kadam

---

**Built with ❤️ using MERN stack**
