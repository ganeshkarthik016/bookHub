import { Router } from "express";
import { createMcpHandler } from "@modelcontextprotocol/server";
import { toNodeHandler } from "@modelcontextprotocol/node";
import { verifyAiToken } from "../middlewares/aiToken.middleware.js";
import { mcpLimiter } from "../middlewares/rateLimit.middleware.js";
import { createMcpServer } from "../mcp/server.js";

const router = Router();

router.route("/").all(verifyAiToken, mcpLimiter, (req, res) => {
    const handler = createMcpHandler(() => createMcpServer(req.user));
    return toNodeHandler(handler)(req, res, req.body);
});

export default router;
