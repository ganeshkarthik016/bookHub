import { z } from "zod";
import { text } from "./common.js";

const role = text("Role").toUpperCase().pipe(z.enum(["EDITOR", "VIEWER"], "Invalid role. Must be EDITOR or VIEWER"));

const sharePlaylistSchema = z.object({ userName: text("Username"), role });

const updateMemberRoleSchema = z.object({ role: role.optional() });

export { sharePlaylistSchema, updateMemberRoleSchema };
