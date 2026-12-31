import { Router } from "express";
import { verifyJWT, optionalJWT } from "../middlewares/auth.middleware.js";
import { validate } from "../middlewares/validate.middleware.js";
import { commentSchema } from "../validators/index.js";
import { interactionLimiter } from "../middlewares/rateLimit.middleware.js";
import {
    addComment,
    getNoteComments,
    editMyComment,
    deleteMyComment,
    getMyComments
} from "../controllers/comment.controller.js";

const router = Router();

router.route("/add-comment/:noteId").post(
    interactionLimiter,
    verifyJWT,
    validate(commentSchema),
    addComment
);

router.route("/get-comments/:noteId").get(
    optionalJWT,
    getNoteComments
);

router.route("/edit-comment/:commentId").patch(
    interactionLimiter,
    verifyJWT,
    validate(commentSchema),
    editMyComment
);

router.route("/delete-comment/:commentId").delete(
    interactionLimiter,
    verifyJWT,
    deleteMyComment
);

router.route("/get-my-comments").get(
    verifyJWT,
    getMyComments
);






export default router;