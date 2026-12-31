import nodemailer from "nodemailer";

const TIMEOUT = 15000;

// Render's free plan blocks SMTP, so there the frontend's Vercel function sends the email
const sendWithRelay = async ({ email, subject, message }) => {
    const response = await fetch(process.env.EMAIL_RELAY_URL, {
        method: "POST",
        headers: {
            authorization: `Bearer ${process.env.EMAIL_RELAY_SECRET}`,
            "content-type": "application/json",
        },
        body: JSON.stringify({ email, subject, message }),
        signal: AbortSignal.timeout(TIMEOUT),
    });

    if (!response.ok) {
        throw new Error(`Email relay responded with ${response.status}: ${await response.text()}`);
    }
};

const sendWithGmail = async (options) => {
    const transporter = nodemailer.createTransport({
        service: "gmail",
        auth: {
            user: process.env.EMAIL_USERNAME,
            pass: process.env.EMAIL_PASSWORD,
        },
        connectionTimeout: TIMEOUT,
        greetingTimeout: TIMEOUT,
        socketTimeout: TIMEOUT,
    });

    await transporter.sendMail({
        from: `BookHub <${process.env.EMAIL_USERNAME}>`,
        to: options.email,
        subject: options.subject,
        text: options.message,
    });
};

const sendEmail = (options) =>
    process.env.EMAIL_RELAY_URL ? sendWithRelay(options) : sendWithGmail(options);

export { sendEmail };
