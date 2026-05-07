# Real-Time Collaborative Kanban App

A full-stack Kanban board application with real-time collaboration, drag-and-drop, undo/redo, and search functionality.

## Tech Stack

- **Backend**: NestJS + Prisma + SQLite + Socket.IO
- **Frontend**: React + TypeScript + Vite + Tailwind CSS
- **State Management**: Zustand with temporal middleware (undo/redo)
- **Drag & Drop**: @dnd-kit
- **UI Components**: shadcn/ui style components

## Getting Started

### Prerequisites

- Node.js 18+
- npm 9+

### Installation

```bash
# Install dependencies
npm install

# Generate Prisma client and push schema
npm run db:push

# Seed the database with sample data
npm run db:seed
```

### Development

```bash
# Start both backend and frontend in development mode
npm run dev
```

Or run them separately:

```bash
# Backend (http://localhost:3000)
cd apps/backend && npm run dev

# Frontend (http://localhost:5173)
cd apps/frontend && npm run dev
```

### Features

- **Drag and Drop**: Reorder cards within and between columns
- **Real-time Sync**: Changes sync across all connected clients via WebSocket
- **Undo/Redo**: `Ctrl+Z` / `Ctrl+Shift+Z` (or `Cmd` on Mac)
- **Search**: `Ctrl+K` / `Cmd+K` to search cards with highlighting
- **Keyboard Navigation**:
  - `N` - Create new card
  - `←` / `→` - Move focused card between columns
  - `Esc` - Clear focus / close modals
- **Dark/Light Theme**: Toggle with button in header, persisted to localStorage
- **Export**: Download board as JSON file

### API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/board` | Get board with columns and cards |
| POST | `/api/cards` | Create card |
| PATCH | `/api/cards/:id` | Update card |
| DELETE | `/api/cards/:id` | Delete card |
| PATCH | `/api/cards/:id/move` | Move card |
| GET | `/api/search?q=` | Search cards |
| GET | `/api/board/export` | Export board as JSON |

### WebSocket Events

- `card:created` - Card was created
- `card:updated` - Card was updated
- `card:deleted` - Card was deleted
- `card:moved` - Card was moved
- `user:joined` - User connected
- `user:left` - User disconnected

## Project Structure

```
kanban-app/
├── apps/
│   ├── backend/          # NestJS API server
│   │   ├── prisma/       # Database schema and seed
│   │   └── src/          # Source code
│   └── frontend/         # React SPA
│       └── src/
│           ├── components/
│           ├── hooks/
│           ├── stores/
│           └── lib/
└── packages/
    └── types/            # Shared TypeScript types
```
