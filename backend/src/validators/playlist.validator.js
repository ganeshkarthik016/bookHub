import { z } from "zod";
import { text, optionalText, isPrivate } from "./common.js";

const objectId = z.string("Id is required").regex(/^[a-f\d]{24}$/i, "Invalid id");
const playlistName = text("Name").max(50, "Name can be at most 50 characters");

const createPlaylistSchema = z.object({
    name: playlistName,
    shortNotes: optionalText("Short notes"),
    isPrivate,
});

const editPlaylistSchema = z.object({
    name: playlistName.optional(),
    shortNotes: optionalText("Short notes"),
    isPrivate,
});

const playlistOrderSchema = z.object({
    itemsOrder: z.array(
        z.object({ _id: objectId, order: z.number("order must be a number").int().min(0) }),
        "itemsOrder must be an array"
    ),
});

export {
    createPlaylistSchema,
    editPlaylistSchema,
    playlistOrderSchema,
};
