import crypto from "crypto";

const createAiToken = () => `bookhub_${crypto.randomBytes(32).toString("hex")}`;

const hashAiToken = (token) => crypto.createHash("sha256").update(token).digest("hex");

export { createAiToken, hashAiToken };
