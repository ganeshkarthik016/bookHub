import nodemailer from "nodemailer";

const TIMEOUT = 15000;
const sender = () => process.env.EMAIL_FROM || process.env.EMAIL_USERNAME || "bookhub.v1@gmail.com";

// Render's free plan blocks SMTP, so production sends over HTTPS with Brevo
const sendWithBrevo = async (options) => {
    const response = await fetch("https://api.brevo.com/v3/smtp/email", {
        method: "POST",
        headers: {
            "api-key": process.env.BREVO_API_KEY,
            "content-type": "application/json",
            accept: "application/json",
        },
        body: JSON.stringify({
            sender: { name: "BookHub", email: sender() },
            to: [{ email: options.email }],
            subject: options.subject,
            textContent: options.message,
        }),
        signal: AbortSignal.timeout(TIMEOUT),
    });

    if (!response.ok) {
        throw new Error(`Brevo responded with ${response.status}: ${await response.text()}`);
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
        from: `BookHub <${sender()}>`,
        to: options.email,
        subject: options.subject,
        text: options.message,
    });
};

const sendEmail = (options) =>
    process.env.BREVO_API_KEY ? sendWithBrevo(options) : sendWithGmail(options);

export { sendEmail };
