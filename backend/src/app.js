import express from 'express'
import cookieParser from "cookie-parser"
import { ACCESS_TOKEN_SECRET, CORS_ORIGIN } from './constants.js';
import cors from "cors"
import http from "http";
import helmet from "helmet";
import compression from "compression";
import morgan from "morgan";
import { Server } from "socket.io";
import jwt from "jsonwebtoken";

const app = express();
app.set("trust proxy", 1);
const server = http.createServer(app)

const io = new Server(server, {
    cors: {
        origin: CORS_ORIGIN,
        methods: ["GET", "POST", "PUT", "PATCH", "DELETE"],
        credentials: true
    }
});

app.use(cors({
    origin: CORS_ORIGIN,
    credentials: true
}))

app.use(helmet());
app.use(compression());
app.use(morgan("dev"));
app.use("/api/v1/blogs", express.json({ limit: "400kb" }))
app.use(express.json({ limit: "16kb" }))
app.use(express.urlencoded({ extended: true, limit: "16kb" }))
app.use(express.static("public"))
app.use(cookieParser())

io.engine.use(cookieParser());

io.use((socket, next) => {
    const { origin } = socket.handshake.headers;
    if (origin && origin !== CORS_ORIGIN) return next(new Error("Unauthorized"));

    try {
        const token = socket.request.cookies?.accessToken;
        const verified = jwt.verify(token, ACCESS_TOKEN_SECRET);
        socket.userId = verified._id.toString();
        next();
    } catch {
        next(new Error("Unauthorized"));
    }
});

io.on("connection", (socket) => {
    console.log(`User connected: ${socket.id}`);

    socket.join(socket.userId);

    socket.on("disconnect", () => {
        console.log(`User disconnected: ${socket.id}`);
    });
});

import userRouter from './routes/user.routes.js'

app.use("/api/v1/users", userRouter)

import noteRouter from './routes/note.route.js'

app.use("/api/v1/notes", noteRouter)

import likeRouter from './routes/like.route.js'

app.use("/api/v1/likes", likeRouter)

import commentRouter from './routes/comment.route.js'

app.use("/api/v1/comments", commentRouter)

import followRouter from './routes/follow.route.js'

app.use("/api/v1/follows", followRouter)

import playlistRouter from './routes/playlist.route.js'

app.use("/api/v1/playlists", playlistRouter)

import playlistShareRouter from './routes/playlistShare.route.js'

app.use("/api/v1/playlistShares", playlistShareRouter)


import notificationRouter from './routes/notifications.route.js';

app.use("/api/v1/notifications", notificationRouter);

import blogRouter from './routes/blog.route.js';
app.use("/api/v1/blogs", blogRouter);

import mcpRouter from './routes/mcp.route.js';

app.use("/mcp", mcpRouter);

app.get("/health", (req, res) => {
    res.json({
        status: "ok"
    });
});


app.use((err, req, res, next) => {
    res.status(err.statusCode || 500).json({
        success: false,
        message: err.message,
        errors: err.errors || [],
    });
});



export { app, server, io };
