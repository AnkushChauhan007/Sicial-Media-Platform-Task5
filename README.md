# Social Media Platform

A full-stack social media application built for Prodigy InfoTech Task-05.

## Features
- User registration and login with JWT authentication
- User profiles
- Create, edit and delete posts
- Image/video URL support for posts
- Like/unlike posts
- Add and view comments
- User feed
- Follow/unfollow users
- Notifications for interactions
- Responsive React UI

## Tech Stack
- Frontend: React, Vite, React Router, Axios
- Backend: Node.js, Express.js
- Database: MongoDB with Mongoose
- Authentication: JWT + bcryptjs
- Styling: CSS

## Project Structure
```text
Social-Media-Platform/
├── client/
└── server/
```

## Run locally

### Backend
```bash
cd server
npm install
copy .env.example .env
npm run dev
```

### Frontend
```bash
cd client
npm install
npm run dev
```

Set `MONGO_URI` and `JWT_SECRET` in `server/.env`.

The frontend expects the API at `http://localhost:5000/api`.
