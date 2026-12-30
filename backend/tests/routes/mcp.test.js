import test from "node:test";
import assert from "node:assert/strict";
import { request, assertStatus, json, authTestAvailable, loginAndGetCookie } from "../test-utils.js";

const listTools = (token) => {
    const { headers, body } = json({ jsonrpc: "2.0", id: 1, method: "tools/list", params: {} });
    return request("/mcp", {
        method: "POST",
        headers: {
            ...headers,
            accept: "application/json, text/event-stream",
            ...(token && { authorization: `Bearer ${token}` }),
        },
        body,
    });
};

test("POST /mcp should reject requests without an AI token", async () => {
    await assertStatus(await listTools(), 401);
});

test("POST /mcp should reject an invalid AI token", async () => {
    await assertStatus(await listTools("bookhub_wrong"), 401);
});

test("POST /users/ai-token should reject unauthenticated requests", async () => {
    const result = await request("/api/v1/users/ai-token", { method: "POST" });
    await assertStatus(result, 401);
});

test("AI token should work until it is revoked", { skip: !authTestAvailable() }, async () => {
    const headers = { cookie: await loginAndGetCookie() };
    const created = await request("/api/v1/users/ai-token", { method: "POST", headers });
    await assertStatus(created, 201);
    const { token } = created.body.data;

    const result = await listTools(token);
    await assertStatus(result, 200);
    const text = JSON.stringify(result.body);
    for (const tool of ["list_my_notes", "search_notes", "read_note", "list_my_written_notes", "read_written_note", "list_my_playlists", "get_playlist_notes"]) {
        assert.ok(text.includes(tool), `${tool} is missing`);
    }

    await assertStatus(await request("/api/v1/users/ai-token", { method: "DELETE", headers }), 200);
    await assertStatus(await listTools(token), 401);
});
