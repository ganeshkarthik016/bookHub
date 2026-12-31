# 📚 BookHub

**BookHub** is a full-stack study and knowledge-sharing platform where students can create, upload, organize, discover, and interact with study material — combining note sharing, social features, playlists, search, and real-time notifications into a single platform. Students can also connect their own AI app to search, summarize, and quiz themselves on their notes.

[![Live Demo](https://img.shields.io/badge/demo-live-brightgreen)](https://book-hub-ashy-six.vercel.app)
[![CI](https://github.com/ganeshkarthik016/bookHub/actions/workflows/ci.yml/badge.svg)](https://github.com/ganeshkarthik016/bookHub/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)

[Live Demo](https://book-hub-ashy-six.vercel.app) · [Report a Bug](https://github.com/ganeshkarthik016/bookHub/issues) · [Request a Feature](https://github.com/ganeshkarthik016/bookHub/issues)

---

## Table of Contents

- [Live Deployment](#-live-deployment)
- [Features](#-features)
- [Connect Your AI (MCP)](#-connect-your-ai-mcp)
- [Tech Stack](#️-tech-stack)
- [Architecture](#️-architecture)
- [Project Structure](#-project-structure)
- [Quick Start](#-quick-start-docker)
- [CI/CD](#-cicd)
- [Goal](#-goal)
- [License](#-license)

---

## 🌐 Live Deployment

BookHub is deployed using managed cloud services in production.

| Component     | Provider      | URL / Notes                                                          |
| ------------- | ------------- | -------------------------------------------------------------------- |
| Frontend      | Vercel        | [book-hub-ashy-six.vercel.app](https://book-hub-ashy-six.vercel.app) |
| Backend API   | Render        | [bookhub-ywkk.onrender.com](https://bookhub-ywkk.onrender.com)       |
| Database      | MongoDB Atlas | —                                                                    |
| Cache / Queue | Render Redis  | Used for caching and BullMQ jobs                                     |
| File Storage  | Cloudinary    | Notes, cover images, generated PDFs                                  |

### Guest mode

You don't need an account to look around. Click **Continue as guest** on the login page, or open [/guest](https://book-hub-ashy-six.vercel.app/guest).

| Guests can | Needs a login |
| --- | --- |
| Browse and search public notes | Upload or write notes |
| Open a public note and read its PDF | Download, like, comment and follow |
| Read comments | Create or save to playlists |
| Open public playlists | Profiles, inbox, settings and AI token |

### Deployment Architecture

```mermaid
flowchart LR
    U[Browser] --> F[React app<br/>Vercel]
    F -->|REST and Socket.IO| B[Express API<br/>Render]
    AI[AI app] -->|MCP| B
    B --> M[(MongoDB Atlas)]
    B --> C[Cloudinary<br/>PDFs and images]
    B --> R[(Redis<br/>cache and queues)]
    R --> W[BullMQ workers<br/>Render]
    W --> M
    W --> C
```

---

## ✨ Features

**Authentication & Account**

- 🔐 Registration, login, logout, and JWT access/refresh-token sessions
- 📧 Email verification, password reset, and email changes via OTP (Nodemailer)
- 👤 Profile, account details, profile picture, and account deletion management
- 🔄 Automatic access-token refresh
- 🛡️ Protected and public routes
- 👀 Guest mode: anyone can browse, search and read public notes, playlists and comments without an account

**Study Material**

- 📝 Upload, edit, replace, search, download, and delete PDF study notes with cover images
- 📄 Public/private PDF-based study material support
- ✍️ Written notes with owner-only editing and background PDF generation

**Social**

- ❤️ Like and unlike notes
- 💬 Comment on notes
- 🤝 Follow users, browse followers/following, view friends, and receive follow suggestions

**Playlists**

- 📚 Create, edit, delete, reorder, and collaborate on public/private playlists
- 🔗 Share playlists with Owner, Editor, and Viewer permissions

**Discovery & Real-time**

- 🔎 Search notes and users
- 🔔 Real-time notifications with unread/read management and deletion
- ⚡ Real-time updates via Socket.IO

**AI**

- 🤖 MCP server that lets students search and read their notes from their own AI app
- 📑 Background text extraction, so the text inside PDFs is searchable by AI
- 🔑 Personal AI tokens that can be revoked at any time

**Infrastructure**

- ☁️ Cloudinary storage for note assets and generated written-note PDFs

---

## 🤖 Connect Your AI (MCP)

BookHub has a built-in **MCP server**, so students can use their own AI app, such as Claude, with their notes. For example:

> *"Search my BookHub notes for entropy and quiz me. Mention the page numbers."*

BookHub doesn't run or pay for an LLM. The student's AI app does the thinking, and BookHub only provides the data.

```mermaid
flowchart LR
    ST[Student] -->|1. Quiz me on entropy| AI[AI app<br/>Claude]
    AI -->|2. search_notes, read_note| MCP[BookHub /mcp<br/>checks the AI token]
    MCP -->|3. Finds notes this student can read| DB[(MongoDB)]
    DB -->|4. Matching pages| MCP
    MCP -->|5. Page text| AI
    AI -->|6. Quiz with page numbers| ST
```

### How to connect

1. In BookHub, open **Settings → Connect your AI** and generate an AI token.
2. Add BookHub to your AI app with this server URL and your token:

   ```text
   URL:    https://bookhub-ywkk.onrender.com/mcp
   Header: Authorization: Bearer <your AI token>
   ```

   For Claude Code:

   ```bash
   claude mcp add --transport http bookhub https://bookhub-ywkk.onrender.com/mcp --header "Authorization: Bearer <your AI token>"
   ```

3. Ask a question, or use the **Ask in Claude**, **Summarize** and **Quiz me** buttons on the website.

Any MCP app that can send an `Authorization` header will work.

### Tools

| Tool                    | What it does                                                         |
| ----------------------- | -------------------------------------------------------------------- |
| `search_notes`          | Searches titles, tags, descriptions, PDF text and your written notes |
| `read_note`             | Reads a PDF note, up to 10 pages at a time                           |
| `read_written_note`     | Reads a note you typed on BookHub                                    |
| `list_my_notes`         | Lists the notes you uploaded                                         |
| `list_my_written_notes` | Lists the notes you typed                                            |
| `list_my_playlists`     | Lists your playlists                                                 |
| `get_playlist_notes`    | Lists the notes in a playlist, in order                              |

### How it stays safe

- **Read-only:** no tool can create, change or delete anything.
- **Private notes stay private:** every search and read is limited to public notes and the user's own notes.
- **Tokens are hashed:** only a SHA-256 hash is stored. The token is shown once and can be revoked at any time.
- **Password changes cancel the token,** and requests are limited to 60 per minute for each user.

### How PDFs become searchable

```mermaid
flowchart LR
    A[Upload PDF] --> B[Cloudinary]
    A --> C[(BullMQ queue)]
    C --> D[Worker<br/>extracts text]
    B --> D
    D --> E[(MongoDB<br/>one document per page)]
    E --> F[search_notes<br/>read_note]
```

Scanned and handwritten PDFs have no readable text, so the AI can't read them.

---

## 🛠️ Tech Stack

| Layer            | Technologies                                                                    |
| ---------------- | ------------------------------------------------------------------------------- |
| **Frontend**     | React, Vite, React Router, Redux Toolkit, Tailwind CSS, Axios, Socket.IO Client |
| **Backend**      | Node.js, Express.js, MongoDB, Mongoose, Redis, Socket.IO                        |
| **Auth & Mail**  | JWT, bcrypt, Nodemailer                                                         |
| **Validation**   | Zod                                                                             |
| **Files & Jobs** | Multer, Cloudinary, BullMQ, PDFKit, unpdf                                       |
| **AI**           | Model Context Protocol (MCP) TypeScript SDK                                     |
| **DevOps**       | Docker, GitHub Actions                                                          |

---

## 🏗️ Architecture

```mermaid
flowchart LR
    F[React app<br/>Redux Toolkit] -->|Axios| MW[Middlewares<br/>JWT, Zod, rate limits]
    MW --> CT[Controllers]
    AI[AI app] -->|AI token| T[MCP tools]
    T --> S[Services<br/>search and read]
    CT --> MO[Mongoose models]
    S --> MO
    MO --> DB[(MongoDB)]
    CT --> Q[(Redis<br/>BullMQ queues)]
    CT -->|Socket.IO| F
```

---

## 📂 Project Structure

This repository is a monorepo containing both the frontend and backend applications.

```text
BookHub/
├── backend/               # Express.js API, WebSocket server, and backend docs
├── frontend/              # React client application and frontend docs
├── docker-compose.yml     # Multi-container Docker orchestration
├── LICENSE                # MIT License
└── README.md              # Main project documentation
```

> Detailed setup instructions, folder structures, and API documentation are available in the [Frontend](https://github.com/ganeshkarthik016/bookHub/tree/main/frontend) and [Backend](https://github.com/ganeshkarthik016/bookHub/tree/main/backend) directories.

---

## 🚀 Quick Start (Docker)

Since this project includes a `docker-compose.yml` file, you can spin up the backend services, worker, and databases using Docker.

1. **Clone the repository**

   ```bash
   git clone https://github.com/ganeshkarthik016/bookHub.git
   cd bookHub
   ```

2. **Configure environment variables**
   Set up your `.env` files in both the `frontend` and `backend` directories. Refer to their respective READMEs for the required variables.

3. **Start the application**

   ```bash
   docker compose up -d --build
   ```

4. **Open the app**
   Once the containers are running, start the frontend, which runs outside Docker:

   ```bash
   cd frontend
   npm install
   npm run dev
   ```

   Then visit `http://localhost:5173`.

---

## 🔄 CI/CD

BookHub uses **GitHub Actions** for continuous integration and deployment. On every push and pull request to `main`, the pipeline:

- **Frontend job** — installs dependencies, runs ESLint, and builds the Vite app.
- **Backend job** — spins up the full stack via Docker Compose (API, worker, MongoDB, Redis), runs a health check, seeds a test account, and runs the backend test suite (`node --test`).
- **Deploy job** — runs only on successful pushes to `main`, triggering an automatic deploy to Render (backend) via a deploy hook.

The frontend on Vercel deploys automatically on push to `main` through Vercel's own Git integration, independent of this workflow.

See [`.github/workflows/ci.yml`](.github/workflows/ci.yml) for the full pipeline definition.

---

## 🎯 Goal

BookHub is being built as a practical full-stack application while exploring modern web development concepts such as scalable React architecture, centralized state management, authentication, real-time communication, caching, file handling, and modular backend design.

---

## 📄 License

This project is licensed under the **MIT License** — see the [LICENSE](LICENSE) file for details.

Copyright © 2026 Ganesh Karthik

---

<p align="center">
  <strong>BookHub</strong> — <em>A study platform built for learning, sharing, and organizing knowledge.</em>
</p>
