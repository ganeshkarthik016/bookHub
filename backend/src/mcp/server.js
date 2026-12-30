import { McpServer } from "@modelcontextprotocol/server";
import { registerNoteTools } from "./tools/note.tools.js";
import { registerWrittenNoteTools } from "./tools/writtenNote.tools.js";
import { registerPlaylistTools } from "./tools/playlist.tools.js";

const createMcpServer = (user) => {
    const server = new McpServer({ name: "bookhub", version: "1.0.0" });

    registerNoteTools(server, user);
    registerWrittenNoteTools(server, user);
    registerPlaylistTools(server, user);

    return server;
};

export { createMcpServer };
