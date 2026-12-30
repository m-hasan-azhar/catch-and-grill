# Catch & Grill

Catch & Grill is a seafood ordering web application built for a Web Engineering assignment. The project uses one React + Vite frontend and an Express backend. MySQL and the application features will be added in later milestones.

## Requirements

- Node.js 20.19+ or 22.12+
- npm

## Project structure

```text
Catch-Grill/
├── src/                 # Existing React + Vite frontend
├── public/              # Static frontend assets
├── server/              # Express backend
│   ├── index.js
│   └── .env.example
├── package.json         # Frontend and root convenience scripts
└── README.md
```

## Setup

Install the existing frontend dependencies from the project root:

```bash
npm install
```

Install the backend dependencies:

```bash
npm --prefix server install
```

To change the backend port, copy `server/.env.example` to `server/.env` and edit `PORT`. The default port is 5000. Do not commit `.env` files.

## Run the applications

Open two terminals in the project root.

Terminal 1, start the React frontend:

```bash
npm run dev
```

Terminal 2, start the Express backend with automatic restart on file changes:

```bash
npm run dev:server
```

Vite prints the frontend URL in its terminal (usually `http://localhost:5173`). The backend health check is at `http://localhost:5000/api/health`.

For a one-off backend start without file watching, run `npm run start:server` from the project root.

## Assignment documents

The official requirements are provided in `WebEng_Assignment1_UserPortal.docx` and `WebEng_Assignment2_AdminPortal.docx` at the project root. Refer to these documents as the source of truth for later milestones.
