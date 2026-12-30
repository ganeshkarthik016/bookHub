import { User } from "../models/user.model.js";
import { apiError } from "../utils/apiError.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { hashAiToken } from "../utils/aiToken.js";

export const verifyAiToken = asyncHandler(async (req, res, next) => {
    const token = req.header("Authorization")?.replace(/^Bearer\s+/i, "").trim();
    if (!token) throw new apiError(401, "AI token is required");

    const user = await User.findOne({ "aiToken.hash": hashAiToken(token) })
        .select("-password -refreshToken")
        .lean();
    if (!user) throw new apiError(401, "Invalid or revoked AI token");

    req.user = user;
    next();
});
