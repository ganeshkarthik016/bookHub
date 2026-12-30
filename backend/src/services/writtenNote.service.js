import { Blog } from "../models/blog.model.js";
import { apiError } from "../utils/apiError.js";
import { getWords, getPreview } from "../utils/searchText.js";

const PART_SIZE = 20000;

const listWrittenNotes = (userId) =>
    Blog.find({ owner: userId })
        .select("title description updatedAt")
        .sort({ updatedAt: -1 })
        .limit(100)
        .lean();

const searchWrittenNotes = async (userId, query, limit = 5) => {
    const words = getWords(query);
    if (!words.length) return [];

    const notes = await Blog.find({
        owner: userId,
        $and: words.map((word) => {
            const match = { $regex: word, $options: "i" };
            return { $or: [{ title: match }, { description: match }, { content: match }] };
        }),
    })
        .select("title content")
        .sort({ updatedAt: -1 })
        .limit(limit)
        .lean();

    return notes.map((note) => ({
        writtenNoteId: note._id,
        title: note.title,
        preview: getPreview(note.content, words),
    }));
};

const readWrittenNote = async (userId, writtenNoteId, part) => {
    const note = await Blog.findOne({ _id: writtenNoteId, owner: userId })
        .select("title description content updatedAt")
        .lean();
    if (!note) throw new apiError(404, "Written note not found");

    const totalParts = Math.ceil(note.content.length / PART_SIZE);
    if (part > totalParts) throw new apiError(400, `This note has only ${totalParts} parts`);

    return {
        writtenNoteId,
        title: note.title,
        description: note.description,
        updatedAt: note.updatedAt,
        content: note.content.slice((part - 1) * PART_SIZE, part * PART_SIZE),
        totalParts,
        nextPart: part < totalParts ? part + 1 : null,
    };
};

export { listWrittenNotes, searchWrittenNotes, readWrittenNote };
