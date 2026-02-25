# MERN Complaint System (JWT + Google OAuth)

This is a basic MERN complaint system:
- Users can **signup/login** (email/password) or **sign in with Google**
- Users can **create complaints** with optional **image upload** and **location**
- Admin/Department roles can **view all complaints** and **update status**

## Requirements

- Node.js (LTS recommended)
- MongoDB running locally, or a MongoDB Atlas URI

## 1) Backend setup

Open a terminal in `server/` and install dependencies:

```bash
cd server
npm install
```

Create a `.env` file in `server/` (copy from `.env.example`):

```bash
PORT=5000
MONGO_URI=mongodb://localhost:27017/complaint_system
JWT_SECRET=replace_me_with_long_random_value
GOOGLE_CLIENT_ID=your_google_oauth_web_client_id.apps.googleusercontent.com
```

Start the server:

```bash
npm run dev
```

Backend runs on `http://localhost:5000`.

## 2) Google OAuth (important)

In Google Cloud Console:
- Create OAuth Client ID (Web)
- Add **Authorized JavaScript origin**: `http://localhost:5173`
- You do NOT need a redirect URI for this flow (we verify the ID token in the backend)

Use the **Client ID** value in:
- `server/.env` as `GOOGLE_CLIENT_ID`
- `client/.env` as `VITE_GOOGLE_CLIENT_ID`

## 3) Frontend setup

Open a terminal in `client/` and install dependencies:

```bash
cd client
npm install
```

Create a `.env` file in `client/` (copy from `.env.example`):

```bash
VITE_API_URL=http://localhost:5000
VITE_GOOGLE_CLIENT_ID=your_google_oauth_web_client_id.apps.googleusercontent.com
```

Start the client:

```bash
npm run dev
```

Frontend runs on `http://localhost:5173`.

## Notes

- **Roles**: new users default to `user`. To make an admin/department user, update the `role` field in MongoDB for that user.
- **Uploads**: images are stored in `server/uploads/` and served at `/uploads/...`.

