# Catch & Grill

Catch & Grill is a seafood ordering web application built for a Web Engineering assignment. The project uses one React + Vite frontend, an Express backend, and a MySQL database.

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
├── database.sql         # Creates foodhub tables and inserts the starter menu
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

Copy `server/.env.example` to `server/.env` and set `DB_USER` and `DB_PASSWORD` to your local MySQL account. The template also has the default local host, port, and `foodhub` database name. The backend port defaults to 5000. Do not commit `.env` files.

## Initialize the database

Run this from Command Prompt at the project root, replacing `YOUR_MYSQL_USER` with a MySQL account allowed to create databases and tables. MySQL will prompt for the password:

```cmd
mysql --host=localhost --port=3306 --user=YOUR_MYSQL_USER --password < database.sql
```

The script creates the `foodhub` database, its `dishes`, `orders`, and `order_items` tables, and eight starter menu dishes. Orders include a `pending`/`delivered` status for admin order management. It can be run again without duplicating the starter dishes.

If you already created the database before the order-status field was added, run this once from Command Prompt at the project root:

```cmd
mysql --host=localhost --port=3306 --user=YOUR_MYSQL_USER --password --database=foodhub < server/migrations/001_add_order_status.sql
```

## Backend API

Successful business API responses use `{ "success": true, "data": ... }`. Errors use `{ "success": false, "error": { "code": ..., "message": ... } }`. The existing `/api/health` response keeps its simple health-check shape.

| Method | Endpoint | Purpose |
| --- | --- | --- |
| GET | `/api/health` | Check that Express is running |
| GET | `/api/menu` | List all menu dishes |
| GET | `/api/menu/:id` | Get one dish |
| POST | `/api/orders` | Place an order using database prices |
| POST | `/api/menu` | Add a dish |
| PUT | `/api/menu/:id` | Update dish fields |
| DELETE | `/api/menu/:id` | Delete a dish and keep order snapshots |
| GET | `/api/admin/stats` | Get dish, order, and revenue totals |
| GET | `/api/admin/orders` | List orders newest first with their items |
| PUT | `/api/admin/orders/:id/status` | Set an order to `pending` or `delivered` |

Place-order request example:

```json
{
  "customerName": "Ayesha Khan",
  "items": [
    { "dishId": 1, "quantity": 2 },
    { "dishId": 4, "quantity": 1 }
  ]
}
```

The backend reads dish prices from MySQL and calculates the total inside the order transaction. Any total sent by the client is ignored.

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
