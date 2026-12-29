import { Note } from "../models/note.model.js";
import { NotePage } from "../models/notePage.model.js";
import { apiError } from "../utils/apiError.js";

const MAX_PAGES = 10;

const canRead = (userId) => ({ $or: [{ isPrivate: false }, { owner: userId }] });

const getWords = (query) => query.match(/[\p{L}\p{M}\p{N}]+/gu) || [];

const getPreview = (text, words) => {
    const position = text.toLowerCase().search(words.join("|").toLowerCase());
    const start = Math.max(position - 80, 0);
    return text.slice(start, start + 240).replace(/\s+/g, " ").trim();
};

const searchNotes = async (userId, query, limit = 10) => {
    const words = getWords(query);
    if (!words.length) return [];

    const [titleMatches, pageMatches] = await Promise.all([
        Note.find({
            $and: [
                canRead(userId),
                ...words.map((word) => {
                    const match = { $regex: word, $options: "i" };
                    return { $or: [{ title: match }, { description: match }, { tags: match }] };
                }),
            ],
        })
            .select("title tags textStatus totalPages")
            .sort({ likesCount: -1, createdAt: -1 })
            .limit(limit)
            .lean(),

        NotePage.aggregate([
            { $match: { $text: { $search: words.join(" ") } } },
            { $sort: { score: { $meta: "textScore" }, _id: 1 } },
            { $limit: 500 },
            {
                $lookup: {
                    from: Note.collection.name,
                    localField: "note",
                    foreignField: "_id",
                    pipeline: [
                        { $match: { textStatus: "READY", ...canRead(userId) } },
                        { $project: { title: 1, tags: 1, textStatus: 1, totalPages: 1 } },
                    ],
                    as: "note",
                },
            },
            { $unwind: "$note" },
            { $limit: 50 },
        ]),
    ]);

    const results = new Map();
    const addNote = (note) => {
        const noteId = note._id.toString();
        if (!results.has(noteId)) {
            results.set(noteId, {
                noteId,
                title: note.title,
                tags: note.tags,
                totalPages: note.totalPages,
                textStatus: note.textStatus,
                matches: [],
            });
        }
        return results.get(noteId);
    };

    titleMatches.forEach(addNote);
    for (const { note, page, text } of pageMatches) {
        const { matches } = addNote(note);
        if (matches.length < 3) matches.push({ page, preview: getPreview(text, words) });
    }

    return [...results.values()]
        .sort((a, b) => Boolean(b.matches.length) - Boolean(a.matches.length))
        .slice(0, limit);
};

const readNote = async (userId, noteId, fromPage, toPage) => {
    const note = await Note.findOne({ _id: noteId, ...canRead(userId) }).lean();
    if (!note) throw new apiError(404, "Note not found");

    if (note.textStatus === "EMPTY") {
        throw new apiError(422, "This PDF has no readable text. It is probably scanned or handwritten.");
    }
    if (note.textStatus === "FAILED") throw new apiError(422, "The text of this PDF could not be read.");
    if (note.textStatus !== "READY") {
        throw new apiError(409, "This PDF is still being processed. Try again in a minute.");
    }
    if (fromPage > note.totalPages) {
        throw new apiError(400, `This note has only ${note.totalPages} pages`);
    }

    if (toPage && toPage < fromPage) throw new apiError(400, "toPage must not be less than fromPage");

    const lastPage = Math.min(toPage ?? note.totalPages, fromPage + MAX_PAGES - 1, note.totalPages);
    const pages = await NotePage.find({ note: noteId, page: { $gte: fromPage, $lte: lastPage } })
        .select("page text -_id")
        .sort({ page: 1 })
        .lean();

    return {
        noteId,
        title: note.title,
        totalPages: note.totalPages,
        pages,
        nextPage: lastPage < note.totalPages ? lastPage + 1 : null,
    };
};

export { canRead, searchNotes, readNote };
