import { z } from "zod";
import { text, optionalText, isPrivate } from "./common.js";

const uploadNoteSchema = z.object({
    title: text("Title"),
    description: optionalText("Description"),
    tags: optionalText("Tags"),
    isPrivate,
});

const updateNoteDetailsSchema = z.object({
    title: text("Title"),
    description: optionalText("Description"),
    tags: z.union([z.string(), z.array(z.string())], "Tags must be text or a list").optional(),
    isPrivate,
});

export { uploadNoteSchema, updateNoteDetailsSchema };
