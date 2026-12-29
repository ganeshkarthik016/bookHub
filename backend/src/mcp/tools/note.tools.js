import { z } from "zod";
import { Note } from "../../models/note.model.js";
import { reply } from "../reply.js";

const registerNoteTools = (server, user) => {
    server.registerTool(
        "list_my_notes",
        {
            title: "List my notes",
            description:
                "List the notes the user has uploaded to BookHub, newest first. Returns 20 notes per page. If hasMore is true, call again with the next page.",
            inputSchema: z.object({ page: z.number().int().min(1).default(1) }),
            annotations: { readOnlyHint: true },
        },
        async ({ page }) => {
            const limit = 20;
            const notes = await Note.find({ owner: user._id })
                .select("title description tags isPrivate createdAt")
                .sort({ createdAt: -1, _id: -1 })
                .skip((page - 1) * limit)
                .limit(limit + 1)
                .lean();

            return reply({ notes: notes.slice(0, limit), page, hasMore: notes.length > limit });
        }
    );
};

export { registerNoteTools };
