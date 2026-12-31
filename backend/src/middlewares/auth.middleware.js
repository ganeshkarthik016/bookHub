import { asyncHandler } from "../utils/asyncHandler.js";
import { apiError } from "../utils/apiError.js";

import jwt from "jsonwebtoken";
import { ACCESS_TOKEN_SECRET } from "../constants.js";

import { User } from "../models/user.model.js";



const getToken = (req) =>
    req.cookies?.accessToken || req.header("Authorization")?.replace("Bearer ", "");

export const verifyJWT = asyncHandler(async (req, res, next) => {
    try {
        const token = getToken(req);
        if (!token) throw new apiError(401, "Unauthorized request");
        const verified = await jwt.verify(token, ACCESS_TOKEN_SECRET);
        if (!verified) throw new apiError(401, "Unauthorized request");
        const user = await User.findById(verified._id)
            .select("-password -refreshToken")
            .lean()
            .exec();
        if (!user) throw new apiError(401, "Unauthorized request");
        if (!user) {
            throw new apiError(401, "Invalid Access Token");
        }
        req.user = user
        next();

    }
    catch (Error) {
        throw new apiError(401, Error?.message || "Unauthorized request");
    }

})

// Guests have no token and continue without req.user. A bad token still gets 401, so the app can refresh it
export const optionalJWT = (req, res, next) =>
    getToken(req) ? verifyJWT(req, res, next) : next();
