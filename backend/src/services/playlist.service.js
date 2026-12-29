import { Playlist } from "../models/playlist.model.js";
import { PlaylistItem } from "../models/playlistItem.model.js";
import { PlaylistMember } from "../models/playlistMember.model.js";
import { apiError } from "../utils/apiError.js";
import { canRead } from "./note.service.js";

const getPlaylistNotes = async (userId, playlistId) => {
    const playlist = await Playlist.findById(playlistId).lean();
    const canOpen =
        playlist &&
        (!playlist.isPrivate ||
            playlist.owner.toString() === userId.toString() ||
            (await PlaylistMember.exists({ playlist: playlistId, user: userId })));
    if (!canOpen) throw new apiError(404, "Playlist not found");

    const items = await PlaylistItem.find({ playlist: playlistId })
        .populate({
            path: "note",
            match: canRead(userId),
            select: "title tags textStatus totalPages",
        })
        .sort({ order: 1 })
        .lean();

    return {
        playlistId,
        name: playlist.name,
        shortNotes: playlist.shortNotes,
        notes: items
            .filter((item) => item.note)
            .map(({ note }) => ({
                noteId: note._id,
                title: note.title,
                tags: note.tags,
                totalPages: note.totalPages,
                textStatus: note.textStatus,
            })),
    };
};

export { getPlaylistNotes };
