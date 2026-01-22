# TrackMate - JIRA-Style Task Tracker

A modern, feature-rich task tracking dashboard with Kanban board, drag-and-drop, team management, file attachments, and more.

Deployed at https://trackmate-uwe2.onrender.com/


## ✨ Features

- **Kanban Board** - Drag-and-drop tasks between columns
- **User Roles** - Admin, Manager, Member, Viewer
- **File Attachments** - Upload images and documents (max 10MB)
- **Excel Export** - Export tasks to .xlsx file
- **Shareable Links** - Share board with filters applied
- **Dark/Light Theme** - Toggle and save preference
- **Advanced Filtering** - Filter by status, priority, owner, date
- **Search** - Full-text search across tasks

## 🛠️ Tech Stack

| Layer | Technology |
|-------|------------|
| Frontend | React 18 + Vite |
| Backend | Node.js + Express |
| Database | SQLite (sql.js) |
| Styling | CSS with CSS Variables |

## 🚀 Quick Start (Local)

**Terminal 1 - Backend:**
```bash
cd backend
npm install
npm run dev
# Runs on http://localhost:5001
```

**Terminal 2 - Frontend:**
```bash
cd frontend
npm install
npm run dev
# Opens on http://localhost:3000
```

## ☁️ Free Deployment Options

### Option 1: Railway.app (Recommended)
- **Free tier**: 500 hours/month, 1GB RAM
- **One-click deploy** from GitHub
- Supports Node.js + SQLite

### Option 2: Render.com
- **Free tier**: 750 hours/month
- Auto-deploy from GitHub
- Supports full-stack apps

### Option 3: Fly.io
- **Free tier**: 3 shared VMs, 3GB storage
- Docker-based deployment
- Global edge deployment

### Option 4: Vercel + PlanetScale
- Vercel for frontend (free)
- PlanetScale for database (free tier)
- Requires code changes for MySQL

## 📁 Project Structure

```
task-tracker/
├── backend/
│   ├── server.js
│   ├── database.js
│   ├── routes/
│   ├── uploads/
│   └── data/
├── frontend/
│   ├── src/
│   ├── index.html
│   └── vite.config.js
├── Dockerfile
└── docker-compose.yml
```

## 📝 API Endpoints

- `GET/POST/PUT/DELETE /api/tasks` - Task CRUD
- `GET/POST/PUT/DELETE /api/team` - Team members
- `POST /api/attachments/task/:id` - Upload files
- `GET /api/export/excel` - Download Excel
- `GET /api/share/link` - Get shareable URL

## 📄 License

MIT License
