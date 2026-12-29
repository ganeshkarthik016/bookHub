import { Queue } from "bullmq";

const connection = { url: process.env.REDIS_URL || "redis://localhost:6379" };

export const noteTextQueue = new Queue("note-text", { connection });

export const queueNoteText = (note) =>
    noteTextQueue
        .add(
            "extract-text",
            { noteId: note._id.toString(), publicId: note.pdf.publicId },
            {
                attempts: 3,
                backoff: { type: "exponential", delay: 5000 },
                removeOnComplete: 50,
                removeOnFail: 50,
            }
        )
        .catch((error) => console.error("Failed to queue note text:", error.message));
