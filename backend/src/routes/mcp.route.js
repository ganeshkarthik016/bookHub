import { Router } from "express";
import { createMcpHandler } from "@modelcontextprotocol/server";
import { toNodeHandler } from "@modelcontextprotocol/node";
import { verifyJWT } from "../middlewares/auth.middleware.js";
import { interactionLimiter } from "../middlewares/rateLimit.middleware.js";
import { createMcpServer } from "../mcp/server.js";

const router = Router();

router.route("/").all(interactionLimiter, verifyJWT, (req, res) => {
    const handler = createMcpHandler(() => createMcpServer(req.user));
    return toNodeHandler(handler)(req, res, req.body);
});

export default router;
