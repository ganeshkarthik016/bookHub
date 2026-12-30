import { User } from "../models/user.model.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { apiResponse } from "../utils/apiResponse.js";
import { createAiToken, hashAiToken } from "../utils/aiToken.js";

const getAiTokenStatus = asyncHandler(async (req, res) => {
    const user = await User.findById(req.user._id).select("+aiToken.createdAt");

    return res.status(200).json(
        new apiResponse(200, { createdAt: user.aiToken?.createdAt || null }, "AI token status fetched successfully")
    );
});

const generateAiToken = asyncHandler(async (req, res) => {
    const token = createAiToken();
    const createdAt = new Date();

    await User.findByIdAndUpdate(req.user._id, {
        $set: { aiToken: { hash: hashAiToken(token), createdAt } },
    });

    return res.status(201).json(
        new apiResponse(201, { token, createdAt }, "AI token generated successfully")
    );
});

const revokeAiToken = asyncHandler(async (req, res) => {
    await User.findByIdAndUpdate(req.user._id, { $unset: { aiToken: 1 } });

    return res.status(200).json(
        new apiResponse(200, {}, "AI token revoked successfully")
    );
});

export { getAiTokenStatus, generateAiToken, revokeAiToken };
