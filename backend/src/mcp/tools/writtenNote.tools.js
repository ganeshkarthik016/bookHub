import { z } from "zod";
import { listWrittenNotes, readWrittenNote } from "../../services/writtenNote.service.js";
import { objectId } from "../../validators/common.js";
import { reply } from "../reply.js";

const registerWrittenNoteTools = (server, user) => {
    server.registerTool(
        "list_my_written_notes",
        {
            title: "List my written notes",
            description:
                "List the notes the user typed on BookHub with the Write note editor, most recently edited first. These are separate from uploaded PDF notes.",
            inputSchema: z.object({}),
            annotations: { readOnlyHint: true },
        },
        async () => reply({ writtenNotes: await listWrittenNotes(user._id) })
    );

    server.registerTool(
        "read_written_note",
        {
            title: "Read written note",
            description:
                "Read a note the user typed on BookHub. Long notes come in parts: if nextPart is not null, call again with part set to nextPart. Get the writtenNoteId from search_notes or list_my_written_notes.",
            inputSchema: z.object({
                writtenNoteId: objectId,
                part: z.number().int().min(1).default(1),
            }),
            annotations: { readOnlyHint: true },
        },
        async ({ writtenNoteId, part }) => reply(await readWrittenNote(user._id, writtenNoteId, part))
    );
};

export { registerWrittenNoteTools };
