# HungerHelp

HungerHelp connects food donors with local community organizations so good surplus food can reach people who need it.

## What you can do

- Create donor or community-organization accounts.
- Publish and manage food listings with pickup details.
- Browse, claim and complete pickups as a receiver.
- Search and sort available listings, view pickup locations on a map, and follow in-app updates.
- Create, review, edit available, and remove food listings using an admin account restricted to an email allowlist.
- Send a message to the HungerHelp team.

## Stack

- Frontend: React, Vite and React Router
- API: Node.js, Express and JWT
- Data: MongoDB and Mongoose
- Hosting: Vercel (frontend) and Render (API)

## Run locally

### API

Create `server/.env` with:

```env
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET_KEY=use_a_long_random_secret
CLIENT_URL=http://localhost:5173
PORT=5000
ADMIN_EMAILS=moderator@example.com
ADMIN_BOOTSTRAP_EMAIL=moderator@example.com
ADMIN_BOOTSTRAP_PASSWORD=use-a-unique-secret-at-least-12-characters
```

Then run:

```sh
cd server
npm install
npm run dev
```

### Frontend

Create `client/.env.local`:

```env
VITE_API_URL=http://localhost:5000
```

Then run:

```sh
cd client
npm install
npm run dev
```

## Deploy

Push the project to GitHub before connecting the providers.

### Render API

1. Create a new Blueprint from the repository; Render uses the root `render.yaml`.
2. Set `MONGODB_URI` and `JWT_SECRET_KEY` as secret environment variables.
3. Set `ADMIN_EMAILS` to the admin email. For first-time setup, also set `ADMIN_BOOTSTRAP_EMAIL` to that same email and `ADMIN_BOOTSTRAP_PASSWORD` to a unique password of at least 12 characters. On startup, the API creates the admin account in the database from `MONGODB_URI`, or promotes an existing matching account. Remove the bootstrap email and password after the first successful startup; keep `ADMIN_EMAILS` configured. Public registration cannot create admin accounts.
4. Use a temporary `CLIENT_URL` while the Vercel site is being created, then update it to the final Vercel HTTPS origin and redeploy.
5. The API health check is at `/health`.

### Vercel frontend

1. Import the same GitHub repository and set **Root Directory** to `client`.
2. Set `VITE_API_URL` to the Render API origin, without a trailing slash.
3. Deploy, then update Render's `CLIENT_URL` to the Vercel site origin.

The frontend's `client/vercel.json` sends app routes to the Vite entry point. The API uses `CLIENT_URL` for credentialed CORS requests.

## Important

- Keep `.env` files and all database credentials and signing secrets out of Git.
- Use a unique random `JWT_SECRET_KEY` and restrict MongoDB access to the application.
- Existing accounts created before password hashing are upgraded to a bcrypt hash at their next successful login.
