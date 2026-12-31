# ⚙️ BookHub — Backend

The Express.js and Node.js backend for **BookHub**. It handles user authentication, RESTful API endpoints for study materials, database access (MongoDB), caching (Redis), background jobs (BullMQ), an MCP server for AI apps, and real-time communication via Socket.IO.

> Looking for the frontend? See the [Frontend README](../frontend/README.md).
> Looking for the project overview? See the [Root README](../README.md).

---

## Table of Contents

- [Tech Stack](#️-technologies-used)
- [Folder Structure](#-folder-structure)
- [Getting Started](#-getting-started)
- [API Reference](#-main-api-routes)
  - [Users & Authentication](#-users--authentication)
  - [Notes](#-notes)
  - [Likes & Comments](#️-likes---comments)
  - [Connections (Followers)](#-connections-followers)
  - [Playlists & Sharing](#-playlists--sharing)
  - [Notifications](#-notifications)
  - [Written Notes / Blogs](#️-written-notes--blogs)
  - [AI Token & MCP](#-ai-token--mcp)

---

## 🛠️ Technologies Used

| Category                  | Technology                                   |
| ------------------------- | -------------------------------------------- |
| Runtime                   | Node.js                                      |
| Framework                 | Express.js                                   |
| Database                  | MongoDB & Mongoose                           |
| Caching                   | Redis                                        |
| Real-time                 | Socket.IO                                    |
| Authentication & Security | JWT, bcrypt, rate-limiting                   |
| Email Services            | Nodemailer or Brevo API (OTPs)               |
| File Uploads              | Multer                                       |
| File Storage              | Cloudinary                                   |
| Validation                | Zod                                          |
| Background Jobs           | BullMQ, PDFKit, unpdf (PDF text extraction)  |
| AI Integration            | Model Context Protocol (MCP) SDK             |
| Containerization          | Docker                                       |

---

## 📂 Folder Structure

```text
backend/
├── public/                 # Static files
├── src/
│   ├── controllers/        # Route logic and request handling
│   ├── db/                 # Database connection setup (MongoDB)
│   ├── mcp/                # MCP server and its tools for AI apps
│   ├── middlewares/        # Custom middlewares (auth, validation, rate limits, multer, etc.)
│   ├── models/             # Mongoose schemas and models
│   ├── queues/             # BullMQ queue definitions
│   ├── routes/             # Express route definitions
│   ├── services/           # Search and read logic used by the MCP tools
│   ├── utils/              # Helper functions, custom error/response classes
│   ├── validators/         # Zod schemas, one file per feature
│   ├── workers/            # BullMQ workers (written-note PDFs, PDF text extraction)
│   ├── app.js              # Express app setup and middleware configuration
│   ├── constants.js        # Global constants (DB names, etc.)
│   └── index.js            # Main entry point, server & Socket.IO initialization
├── tests/                  # Backend integration test suite (node:test)
│   ├── routes/             # Per-resource route tests
│   └── test-utils.js       # Shared test helpers
├── .dockerignore           # Files to ignore in Docker builds
├── .env                    # Environment variables (do not commit this!)
├── .env.example            # Template for environment variables
├── .gitignore              # Files to ignore in Git
├── .prettierignore         # Files to ignore for Prettier
├── .prettierrc             # Prettier formatting rules
├── Dockerfile.backend      # Docker configuration for containerization
├── package-lock.json       # Exact dependency versions
└── package.json            # Project dependencies and scripts
```

---

## 🚀 Getting Started

### Prerequisites

Make sure you have the following installed:

- **Node.js** v22 to v24 (the Docker image and CI use Node 22)
- **MongoDB** (local instance or MongoDB Atlas)
- **Redis** (local instance or cloud Redis)
- **Docker** (optional, for containerized setup)

### 1. Installation

```bash
cd backend
npm install
```

### 2. Environment Variables

Create a `.env` file in the root of the `backend` directory:

```bash
cp .env.example .env
```

Populate your `.env` with the necessary keys — MongoDB URI, Redis host/port, JWT secrets, Nodemailer credentials, Cloudinary credentials, etc. See `.env.example` for the full list of required variables.

OTP emails use Gmail SMTP by default. Hosts that block SMTP, such as Render's free plan, need `BREVO_API_KEY` and `EMAIL_FROM` instead, which send the same emails over HTTPS.

### 3. Running the Server

**Development mode** (with hot reload):

```bash
npm run dev
```

**Production mode:**

```bash
npm start
```

### 4. Background Workers

`npm start` runs the API and the workers together. With `npm run dev`, run the workers in a second terminal:

```bash
npm run worker
```

There are two workers:

- **Written-note PDFs:** generates a PDF for each written note, uploads it to Cloudinary, and updates `pdfStatus`: `PENDING` → `PROCESSING` → `READY` (or `FAILED`).
- **PDF text extraction:** reads the text of each uploaded PDF, saves it page by page, and updates `textStatus`: `PENDING` → `READY`, `EMPTY` (scanned or handwritten), or `FAILED`. Notes uploaded before this feature are queued when the worker starts.

### 5. Running with Docker (optional)

From the repository root, where `docker-compose.yml` lives:

```bash
docker compose up -d --build
```

This spins up the API server, the worker, and the required databases together. See the [root README](../README.md#-quick-start-docker) for details.

### 6. Running Tests

With the API running (locally or via Docker), run the integration test suite:

```bash
BASE_URL=http://localhost:8000 npm test
```

Check for syntax errors across all source files:

```bash
npm run check
```

Both scripts are run automatically in CI on every push and pull request — see [CI/CD](../README.md#-cicd) in the root README.

---

## 🔗 Main API Routes

### 👀 Guest Access

Most routes use `verifyJWT` and need a login. These also work without one, and guests only get public content:

- `/notes/search-notes`, `/notes/get-user-notes/:userName`
- `/notes/get-current-note/:noteId`, `/comments/get-comments/:noteId`
- `/playlists/get-playlist/:playlistId`, `/playlists/get-playlist-items/:playlistId`

The last four use `optionalJWT`: no token means guest, a valid token sets `req.user`, and a bad token still returns `401`.

### 👤 Users & Authentication

| Method   | Endpoint                     | Description                                |
| -------- | ---------------------------- | ------------------------------------------ |
| `POST`   | `/register`                  | Register a new user with a profile picture |
| `POST`   | `/login`                     | Authenticate user                          |
| `POST`   | `/logout`                    | Secure logout                              |
| `POST`   | `/refresh-token`             | Refresh JWT access token                   |
| `POST`   | `/send-verification-otp`     | Send email verification OTP                |
| `POST`   | `/verify-email-otp`          | Verify email                               |
| `POST`   | `/forgot-password-otp`       | Request password reset OTP                 |
| `POST`   | `/verify-reset-password-otp` | Verify password reset                      |
| `PATCH`  | `/change-password`           | Change account password                    |
| `PATCH`  | `/update-account-details`    | Update text details                        |
| `PATCH`  | `/update-profile-pic`        | Update avatar image                        |
| `PATCH`  | `/change-gmail`              | Update account email                       |
| `GET`    | `/get-current-user`          | Fetch logged-in user data                  |
| `GET`    | `/profile/:userName`         | Fetch a user's public profile              |
| `GET`    | `/search`                    | Search for users                           |
| `DELETE` | `/delete-account`            | Delete user account                        |

### 📝 Notes

| Method   | Endpoint                       | Description                           |
| -------- | ------------------------------ | ------------------------------------- |
| `POST`   | `/upload-notes`                | Upload a new note (PDF + cover image) |
| `PATCH`  | `/update-note-details/:noteId` | Update text info                      |
| `PATCH`  | `/update-note/:noteId`         | Update files (PDF/image)              |
| `GET`    | `/get-current-note/:noteId`    | Fetch specific note details           |
| `GET`    | `/get-my-notes`                | Fetch logged-in user's notes          |
| `GET`    | `/get-user-notes/:userName`    | Fetch specific user's public notes    |
| `GET`    | `/search-notes`                | Search notes repository               |
| `GET`    | `/download-note/:noteId`       | Generate a download link for a note   |
| `DELETE` | `/delete-note/:noteId`         | Remove a note                         |

### ❤️ Likes & 💬 Comments

| Method   | Endpoint                     | Description                         |
| -------- | ---------------------------- | ----------------------------------- |
| `POST`   | `/toggle/:noteId`            | Toggle like status on a note        |
| `GET`    | `/my-likes`                  | Get all notes liked by current user |
| `GET`    | `/is-liked/:noteId`          | Check if user liked a note          |
| `GET`    | `/note/:noteId`              | Get all likes for a specific note   |
| `POST`   | `/add-comment/:noteId`       | Add a comment to a note             |
| `GET`    | `/get-comments/:noteId`      | Fetch comments for a note           |
| `PATCH`  | `/edit-comment/:commentId`   | Edit a comment                      |
| `DELETE` | `/delete-comment/:commentId` | Delete a comment                    |
| `GET`    | `/get-my-comments`           | View all comments made by the user  |

### 🤝 Connections (Followers)

| Method | Endpoint                | Description                        |
| ------ | ----------------------- | ---------------------------------- |
| `POST` | `/toggle/:userId`       | Follow/unfollow a user             |
| `GET`  | `/is-following/:userId` | Check follow status                |
| `GET`  | `/followers/:userId`    | Get user's followers list          |
| `GET`  | `/following/:userId`    | Get accounts the user is following |
| `GET`  | `/my-friends`           | Get mutual connections             |
| `GET`  | `/suggestions`          | Get follow recommendations         |

### 📚 Playlists & Sharing

| Method   | Endpoint                                       | Description                            |
| -------- | ---------------------------------------------- | -------------------------------------- |
| `POST`   | `/create`                                      | Create a new playlist                  |
| `POST`   | `/add-to-playlist/:playlistId`                 | Toggle note in a playlist              |
| `PATCH`  | `/edit-playlist/:playlistId`                   | Update playlist details                |
| `PATCH`  | `/edit-playlist-item-order/:playlistId`        | Reorder notes                          |
| `GET`    | `/get-playlist/:playlistId`                    | Fetch playlist details                 |
| `GET`    | `/get-my-playlists`                            | Fetch user's own playlists             |
| `GET`    | `/get-playlist-items/:playlistId`              | View notes inside a playlist           |
| `DELETE` | `/delete-playlist/:playlistId`                 | Delete playlist                        |
| `GET`    | `/get-user-playlists/:userName`                | Fetch a user's public playlists        |
| `GET`    | `/get-user-playlists-with-note-status/:noteId` | Fetch owned playlists with note status |
| `GET`    | `/is-note-present-in-playlist/:playlistId`     | Check if a note is in a playlist       |
| `POST`   | `/:playlistId/share`                           | Share a playlist with another user     |
| `GET`    | `/editor` / `/viewer`                          | Fetch shared playlists by role         |
| `GET`    | `/:playlistId/members`                         | View playlist members                  |
| `PATCH`  | `/:playlistId/members/:userId`                 | Update a member's role                 |
| `DELETE` | `/:playlistId/members/:userId`                 | Remove a member                        |
| `DELETE` | `/:playlistId/leave`                           | Leave a shared playlist                |

> Playlist **owners** can manage playlist details and members. **Editors** can add/remove and reorder notes. **Viewers** can access shared playlists but cannot change their contents.

### 🔔 Notifications

| Method   | Endpoint                | Description                      |
| -------- | ----------------------- | -------------------------------- |
| `GET`    | `/count`                | Get unread notification count    |
| `GET`    | `/unread`               | Fetch unread notifications       |
| `GET`    | `/`                     | Fetch all notifications          |
| `PATCH`  | `/read-all`             | Mark all as read                 |
| `PATCH`  | `/:notificationId/read` | Mark single notification as read |
| `DELETE` | `/:notificationId`      | Remove a notification            |

> Notifications are emitted to the recipient's Socket.IO room for live delivery. Redis stores notification counters and temporary OTP values.

### ✍️ Written Notes / Blogs

| Method   | Endpoint   | Description                                                                                       |
| -------- | ---------- | ------------------------------------------------------------------------------------------------- |
| `POST`   | `/`        | Create a written note and queue PDF generation                                                    |
| `GET`    | `/`        | Fetch the current user's written notes                                                            |
| `GET`    | `/:blogId` | Fetch a written note; non-owners receive metadata and the generated PDF URL, not editable content |
| `PATCH`  | `/:blogId` | Update a written note (owner only) and queue a new PDF when content changes                       |
| `DELETE` | `/:blogId` | Delete a written note (owner only)                                                                |

> Written-note PDFs are generated asynchronously, stored in Cloudinary, and are available for viewing or download once the status is `READY`.

### 🤖 AI Token & MCP

| Method   | Endpoint                 | Auth     | Description                                     |
| -------- | ------------------------ | -------- | ----------------------------------------------- |
| `GET`    | `/api/v1/users/ai-token` | Login    | Check whether the user has a token              |
| `POST`   | `/api/v1/users/ai-token` | Login    | Generate a token, replacing the old one         |
| `DELETE` | `/api/v1/users/ai-token` | Login    | Revoke the token                                |
| `POST`   | `/mcp`                   | AI token | MCP endpoint used by AI apps (Streamable HTTP)  |

Test it with the MCP Inspector:

```bash
npx @modelcontextprotocol/inspector --cli http://localhost:8000/mcp --transport http --header "Authorization: Bearer <your AI token>" --method tools/list
```

> The tool list and connection steps are in the [root README](../README.md#-connect-your-ai-mcp).

---

<p align="center">
  <strong>BookHub</strong> — <em>Backend Repository</em>
</p>
