import test from "node:test";
import assert from "node:assert/strict";
import { request, assertStatus, json, authTestAvailable, loginAndGetCookie } from "../test-utils.js";

const listTools = {
    jsonrpc: "2.0",
    id: 1,
    method: "tools/list",
    params: {},
};

test("POST /mcp should reject unauthenticated requests", async () => {
    const result = await request("/mcp", { method: "POST", ...json(listTools) });
    await assertStatus(result, 401);
});

test("POST /mcp should list the BookHub tools for a logged in user", { skip: !authTestAvailable() }, async () => {
    const cookie = await loginAndGetCookie();
    const { headers, body } = json(listTools);
    const result = await request("/mcp", {
        method: "POST",
        headers: { ...headers, cookie, accept: "application/json, text/event-stream" },
        body,
    });
    await assertStatus(result, 200);

    const text = JSON.stringify(result.body);
    for (const tool of ["list_my_notes", "search_notes", "read_note", "list_my_playlists", "get_playlist_notes"]) {
        assert.ok(text.includes(tool), `${tool} is missing`);
    }
});
