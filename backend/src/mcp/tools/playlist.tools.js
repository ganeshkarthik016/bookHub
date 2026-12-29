import { z } from "zod";
import { Playlist } from "../../models/playlist.model.js";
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
};

export { registerPlaylistTools };
