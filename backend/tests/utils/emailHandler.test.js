import { test, after } from "node:test";
import assert from "node:assert/strict";
import http from "node:http";
import { sendEmail } from "../../src/utils/emailHandler.js";

const seen = [];
let status = 200;
const server = http.createServer(async (req, res) => {
    let body = "";
    for await (const chunk of req) body += chunk;
    seen.push({ auth: req.headers.authorization, body: JSON.parse(body) });
    res.writeHead(status).end("reply");
});
await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
process.env.EMAIL_RELAY_URL = `http://127.0.0.1:${server.address().port}/api/send-email`;
process.env.EMAIL_RELAY_SECRET = "test-secret";
after(() => server.close());

const mail = { email: "a@b.com", subject: "Code", message: "123456" };

test("sends the email through the relay with the secret", async () => {
    await sendEmail(mail);
    assert.deepEqual(seen[0], { auth: "Bearer test-secret", body: mail });
});

test("throws when the relay refuses the email", async () => {
    status = 401;
    await assert.rejects(sendEmail(mail), /responded with 401/);
});
