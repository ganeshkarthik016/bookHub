import { Blog } from "../models/blog.model.js";
import { apiError } from "../utils/apiError.js";
import { getWords, getPreview } from "../utils/searchText.js";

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

const readWrittenNote = async (userId, writtenNoteId) => {
    const note = await Blog.findOne({ _id: writtenNoteId, owner: userId })
        .select("title description content updatedAt")
        .lean();
    if (!note) throw new apiError(404, "Written note not found");
    return note;
};

export { listWrittenNotes, searchWrittenNotes, readWrittenNote };
