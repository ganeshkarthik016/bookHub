import { z } from "zod";
import { text, optionalText } from "./common.js";

const content = z.string("Content is required").refine((value) => value.trim(), "Content is required");

const createBlogSchema = z.object({
    title: text("Title"),
    description: optionalText("Description"),
    content,
});

const updateBlogSchema = z.object({
    title: text("Title").optional(),
    description: optionalText("Description"),
    content: content.optional(),
});

export { createBlogSchema, updateBlogSchema };
