import { z } from "zod";
import { Playlist } from "../../models/playlist.model.js";
import { getPlaylistNotes } from "../../services/playlist.service.js";
import { objectId } from "../../validators/common.js";
import { reply } from "../reply.js";

const registerPlaylistTools = (server, user) => {
    server.registerTool(
        "list_my_playlists",
        {
            title: "List my playlists",
            description: "List the playlists the user has created on BookHub, newest first.",
            inputSchema: z.object({}),
            annotations: { readOnlyHint: true },
        },
        async () => {
            const playlists = await Playlist.find({ owner: user._id })
                .select("name shortNotes isPrivate createdAt")
                .sort({ createdAt: -1 })
                .lean();

            return reply({ playlists });
        }
    );

    server.registerTool(
        "get_playlist_notes",
        {
            title: "Get playlist notes",
            description:
                "List the notes in a playlist, in order. Get the playlistId from list_my_playlists, then open notes with read_note.",
            inputSchema: z.object({ playlistId: objectId }),
            annotations: { readOnlyHint: true },
        },
        async ({ playlistId }) => reply(await getPlaylistNotes(user._id, playlistId))
    );
};

export { registerPlaylistTools };
