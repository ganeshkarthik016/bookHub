import { z } from "zod";

const text = (label) => z.string(`${label} is required`).trim().min(1, `${label} is required`);
const optionalText = (label) => z.string(`${label} must be text`).trim().optional();
const required = (label) => z.string(`${label} is required`).min(1, `${label} is required`);
const objectId = z.string("Id is required").regex(/^[a-f\d]{24}$/i, "Invalid id");

// form-data sends "true"/"false" as text, JSON sends a real boolean
const isPrivate = z.union([z.boolean(), z.enum(["true", "false"])], "isPrivate must be true or false").optional();

export { text, optionalText, required, isPrivate, objectId };
