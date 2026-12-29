import { z } from "zod";
import { text } from "./common.js";

const commentSchema = z.object({ text: text("Comment") });

export { commentSchema };
