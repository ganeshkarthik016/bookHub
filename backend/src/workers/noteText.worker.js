import { Worker } from "bullmq";
import { connectDB } from "../db/index.js";
import { Note } from "../models/note.model.js";
import { NotePage } from "../models/notePage.model.js";
import { queueNoteText } from "../queues/noteText.queue.js";
import { getPdfPages } from "../utils/pdfText.js";

const connection = { url: process.env.REDIS_URL || "redis://localhost:6379" };

await connectDB();

const worker = new Worker("note-text", async (job) => {
    const { noteId, publicId } = job.data;
    const currentNote = { _id: noteId, "pdf.publicId": publicId };

    const note = await Note.findOne(currentNote);
    if (!note || note.textStatus === "READY") return;

    const response = await fetch(note.pdf.url, { signal: AbortSignal.timeout(60000) });
    if (!response.ok) throw new Error(`PDF download failed with ${response.status}`);
    const pages = await getPdfPages(await response.arrayBuffer());

    // the PDF may have been replaced or deleted while we were reading it
    if (!(await Note.exists(currentNote))) return;

    await NotePage.deleteMany({ note: noteId });
    await NotePage.insertMany(pages.map((text, i) => ({ note: noteId, page: i + 1, text })));
    await Note.updateOne(currentNote, {
        textStatus: pages.some(Boolean) ? "READY" : "EMPTY",
        totalPages: pages.length,
    });
}, { connection });

worker.on("failed", async (job, error) => {
    console.error(`Note text failed for ${job?.data.noteId}:`, error.message);
    if (!job || job.attemptsMade < job.opts.attempts) return;
    await Note.updateOne(
        { _id: job.data.noteId, "pdf.publicId": job.data.publicId },
        { textStatus: "FAILED" }
    ).catch((err) => console.error(err.message));
});

// notes uploaded before this feature have no textStatus
const oldNotes = await Note.find({ textStatus: { $in: [null, "PENDING"] } }).select("pdf");
for (const note of oldNotes) await queueNoteText(note);
