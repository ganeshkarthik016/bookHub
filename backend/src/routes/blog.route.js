import { Router } from "express";
import { verifyJWT } from "../middlewares/auth.middleware.js";
import { validate } from "../middlewares/validate.middleware.js";
import { schemas } from "../validators/index.js";
import { interactionLimiter } from "../middlewares/rateLimit.middleware.js";
import { createBlog, updateBlog, getMyBlogs, getBlog, deleteBlog } from "../controllers/blog.controller.js";

const router = Router();
router.use(verifyJWT);
router.route("/").post(interactionLimiter, validate(schemas.createBlog), createBlog).get(getMyBlogs);
router.route("/:blogId").get(getBlog).patch(interactionLimiter, validate(schemas.updateBlog), updateBlog).delete(interactionLimiter, deleteBlog);
export default router;
