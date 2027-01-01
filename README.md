# Catch & Grill

Catch & Grill is a seafood ordering web application built for the Web Engineering assignments. The Assignment 1 user portal is complete: React and Context API power the menu and cart, Express provides the API, and MySQL stores the menu and placed orders.

## Progress

- **Assignment 1 — User Portal:** completed. The app loads dishes from MySQL, supports category browsing and a Context-based cart, and saves orders to the database.
- **Assignment 2 — Admin Portal:** backend groundwork is implemented, including menu CRUD, dashboard totals, order listing, and order status updates. The admin portal UI is still pending. Requirements are in `WebEng_Assignment2_AdminPortal.docx`.

## Requirements

- Node.js 20.19+ or 22.12+
- npm
- MySQL

## Project structure

```text
Catch-Grill/
├── src/                 # React + Vite user portal
├── public/              # Static frontend assets
├── server/              # Express backend
│   ├── index.js
│   └── .env.example
├── database.sql         # Creates foodhub tables and inserts the starter menu
└── README.md
```

## Setup

Install the frontend dependencies from the project root:

```bash
npm install
```

Install the backend dependencies:

```bash
npm --prefix server install
```

Copy `server/.env.example` to `server/.env` and set `DB_USER` and `DB_PASSWORD` to your local MySQL account. The template uses `localhost`, port `3306`, and database `foodhub`. The backend defaults to port `5000`. Do not commit `.env` files.

## Initialize the database

From Command Prompt at the project root, replace `YOUR_MYSQL_USER` with a MySQL account that can create databases and tables. MySQL will prompt for the password:

```cmd
mysql --host=localhost --port=3306 --user=YOUR_MYSQL_USER --password < database.sql
```

The script creates the `foodhub` database and its `dishes`, `orders`, and `order_items` tables, then inserts eight Catch & Grill menu dishes across four categories. It can be run again without duplicating the starter dishes.

## Assignment 1 API

Successful business API responses use `{ "success": true, "data": ... }`. Errors use `{ "success": false, "error": { "code": ..., "message": ... } }`. The `/api/health` endpoint keeps a simple health-check response.

| Method | Endpoint | Purpose |
| --- | --- | --- |
| GET | `/api/health` | Check that Express is running |
| GET | `/api/menu` | List menu dishes stored in MySQL |
| GET | `/api/menu/:id` | Get one dish; returns 404 if it does not exist |
| POST | `/api/orders` | Save an order and its items using database prices |

Place-order request example:

```json
{
  "customerName": "Hasan Azhar",
  "items": [
    { "dishId": 1, "quantity": 2 },
    { "dishId": 4, "quantity": 1 }
  ]
}
```

The backend reads dish prices from MySQL and calculates the total as part of the order transaction. Any total sent by the client is ignored.

## Assignment 2 backend routes

These backend routes are implemented for the Admin Portal. The frontend admin views that use them are still pending.

| Method | Endpoint | Purpose |
| --- | --- | --- |
| POST | `/api/menu` | Add a dish |
| PUT | `/api/menu/:id` | Update dish fields |
| DELETE | `/api/menu/:id` | Delete a dish while preserving saved order item details |
| GET | `/api/admin/stats` | Get dish, order, and revenue totals |
| GET | `/api/admin/orders` | List orders newest first with their items |
| PUT | `/api/admin/orders/:id/status` | Set an order to `pending` or `delivered` |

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

- `WebEng_Assignment1_UserPortal.docx` describes the completed Assignment 1 requirements.
- `WebEng_Assignment2_AdminPortal.docx` contains the follow-up Admin Portal requirements.
