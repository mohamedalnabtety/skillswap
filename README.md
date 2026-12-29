# SkillSwap

A small web app where people trade skills instead of paying for courses. Each member lists what they can teach and what they want to learn, and the app suggests other members whose skills line up.

## Features

- Register and sign in. The session is a signed token in an httpOnly cookie.
- A profile with two skill lists: what you can teach and what you want to learn, each with a level.
- Matches, scored on overlap in both directions, with a sentence that says why each person came up.
- Direct messages between two members.
- A stats page showing which skills are asked for most.
- A handful of sample members seeded on first start, so the app is not empty.

## Screenshots

The app running locally, with the sample members seeded on first start.

![The landing page](screenshots/home.png)

![Match suggestions](screenshots/matches.png)

![A conversation](screenshots/messages.png)

![Which skills are asked for most](screenshots/stats.png)

## Requirements

- Node.js 20 or newer
- npm

## Running it

The client and the server run as two processes during development.

Terminal 1:

```
cd server
npm install
cp .env.example .env
npm run dev
```

Terminal 2:

```
cd client
npm install
npm run dev
```

The client runs on http://localhost:5173 and forwards `/api` calls to the server on http://localhost:4000. The SQLite file is created on first start and seeded with a few sample accounts (password for all of them: `password123`).

To run everything from the server instead:

```
cd client && npm run build
cd ../server && npm start
```

Then open http://localhost:4000.

## Layout

```
client/
  src/pages        one file per screen
  src/components   shared pieces
  src/api.js       fetch helpers for the server
server/
  src/routes       express routers, one per resource
  src/lib          matching, validation, auth helpers
  src/db           connection, schema and seed data
```

## Stack

React with Vite, Express, SQLite through better-sqlite3. Sessions are signed tokens in an httpOnly cookie. Nothing is sent to a third party; matching runs in plain JavaScript.
