import crypto from "node:crypto";
import nodemailer from "nodemailer";

const TIMEOUT = 10000;

const isAllowed = (header) => {
    const given = Buffer.from(header || "");
    const expected = Buffer.from(`Bearer ${process.env.EMAIL_RELAY_SECRET}`);
    return given.length === expected.length && crypto.timingSafeEqual(given, expected);
};

// Render's free plan blocks SMTP, so the backend asks this Vercel function to send its emails
export default async function handler(req, res) {
    if (req.method !== "POST") return res.status(405).json({ message: "Use POST" });

    const { EMAIL_USERNAME, EMAIL_PASSWORD, EMAIL_RELAY_SECRET } = process.env;
    if (!EMAIL_USERNAME || !EMAIL_PASSWORD || !EMAIL_RELAY_SECRET) {
        return res.status(500).json({ message: "Email variables are missing on Vercel" });
    }
    if (!isAllowed(req.headers.authorization)) return res.status(401).json({ message: "Wrong email secret" });

    const { email, subject, message } = req.body || {};
    if (![email, subject, message].every((value) => typeof value === "string" && value)) {
        return res.status(400).json({ message: "email, subject and message are required" });
    }

    const transporter = nodemailer.createTransport({
        service: "gmail",
        auth: { user: EMAIL_USERNAME, pass: EMAIL_PASSWORD },
        connectionTimeout: TIMEOUT,
        greetingTimeout: TIMEOUT,
        socketTimeout: TIMEOUT,
    });

    try {
        await transporter.sendMail({
            from: `BookHub <${EMAIL_USERNAME}>`,
            to: email,
            subject,
            text: message,
        });
        return res.status(200).json({ message: "Email sent" });
    } catch (error) {
        console.error("Failed to send email:", error.message);
        return res.status(502).json({ message: `Could not send through Gmail (${error.code || "unknown error"})` });
    }
}
