import test from "node:test";
import assert from "node:assert/strict";
import { registerSchema, loginSchema, changePasswordSchema } from "../../src/validators/user.validator.js";
import { uploadNoteSchema } from "../../src/validators/note.validator.js";
import { sharePlaylistSchema } from "../../src/validators/playlistShare.validator.js";

const user = {
    userFullName: "Test User",
    userName: "test_user",
    email: " Test@Example.com ",
    password: "Password123",
};

test("register should clean the email and drop unknown fields", () => {
    const result = registerSchema.parse({ ...user, isVerified: true });
    assert.equal(result.email, "test@example.com");
    assert.equal(result.isVerified, undefined);
});

test("register should reject a bad email and a short password", () => {
    assert.equal(registerSchema.safeParse({ ...user, email: "abc" }).success, false);
    assert.equal(registerSchema.safeParse({ ...user, password: "short" }).success, false);
});

test("login should reject an object as identifier", () => {
    assert.equal(loginSchema.safeParse({ identifier: { $ne: null }, password: "x" }).success, false);
});

test("changePassword should reject passwords that do not match", () => {
    const result = changePasswordSchema.safeParse({
        oldPassword: "OldPassword1",
        newPassword: "NewPassword1",
        confirmPassword: "NewPassword2",
    });
    assert.equal(result.error.issues[0].message, "Passwords do not match");
});

test("uploadNote should keep isPrivate as sent by form-data", () => {
    assert.equal(uploadNoteSchema.parse({ title: "Thermo", isPrivate: "true" }).isPrivate, "true");
});

test("sharePlaylist should accept a lowercase role", () => {
    assert.equal(sharePlaylistSchema.parse({ userName: "abc", role: "editor" }).role, "EDITOR");
});
