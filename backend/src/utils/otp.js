import crypto from "crypto";
import bcrypt from "bcrypt";
import { apiError } from "./apiError.js";
import { sendEmail } from "./emailHandler.js";
import { redisClient } from "./redis.js";

const OTP_EXPIRY = 15 * 60;
const RESEND_AFTER = 60;
const MAX_TRIES = 5;

const sendOtp = async ({ key, email, subject, purpose }) => {
    const waitKey = `${key}:wait`;
    const canSend = await redisClient.set(waitKey, "1", { NX: true, EX: RESEND_AFTER });
    if (!canSend) {
        const seconds = Math.max(await redisClient.ttl(waitKey), 1);
        throw new apiError(429, `Please wait ${seconds} seconds before asking for a new code`);
    }

    const otp = crypto.randomInt(100000, 1000000).toString();
    try {
        await sendEmail({
            email,
            subject,
            message: `Hello!\n\nYour 6-digit ${purpose} code is: ${otp}\n\nThis code will expire in 15 minutes.`,
        });
    } catch (error) {
        console.error("Failed to send OTP email:", error.message);
        await redisClient.del(waitKey);
        throw new apiError(502, "We couldn't send the email. Please try again in a minute.");
    }

    await redisClient.setEx(key, OTP_EXPIRY, await bcrypt.hash(otp, 10));
    await redisClient.del(`${key}:tries`);
};

const checkOtp = async (key, otp) => {
    const hashedOtp = await redisClient.get(key);
    if (!hashedOtp) throw new apiError(400, "This code has expired. Ask for a new one.");

    const triesKey = `${key}:tries`;
    const tries = await redisClient.incr(triesKey);
    if (tries === 1) await redisClient.expire(triesKey, OTP_EXPIRY);
    if (tries > MAX_TRIES) {
        await redisClient.del(key);
        throw new apiError(429, "Too many wrong codes. Ask for a new one.");
    }

    if (!(await bcrypt.compare(otp, hashedOtp))) throw new apiError(400, "That code is not right. Check it and try again.");
};

const clearOtp = (key) => redisClient.del([key, `${key}:tries`, `${key}:wait`]);

export { sendOtp, checkOtp, clearOtp };
