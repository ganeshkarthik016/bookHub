import test from "node:test";
import assert from "node:assert/strict";
import { schemas } from "../../src/validators/index.js";

const user = {
    userFullName: "Test User",
    userName: "test_user",
    email: " Test@Example.com ",
    password: "Password123",
};

test("register should clean the email and drop unknown fields", () => {
    const result = schemas.register.parse({ ...user, isVerified: true });
    assert.equal(result.email, "test@example.com");
    assert.equal(result.isVerified, undefined);
});

test("register should reject a bad email and a short password", () => {
    assert.equal(schemas.register.safeParse({ ...user, email: "abc" }).success, false);
    assert.equal(schemas.register.safeParse({ ...user, password: "short" }).success, false);
});

test("login should reject an object as identifier", () => {
    assert.equal(schemas.login.safeParse({ identifier: { $ne: null }, password: "x" }).success, false);
});

test("changePassword should reject passwords that do not match", () => {
    const result = schemas.changePassword.safeParse({
        oldPassword: "OldPassword1",
        newPassword: "NewPassword1",
        confirmPassword: "NewPassword2",
    });
    assert.equal(result.error.issues[0].message, "Passwords do not match");
});

test("uploadNote should keep isPrivate as sent by form-data", () => {
    assert.equal(schemas.uploadNote.parse({ title: "Thermo", isPrivate: "true" }).isPrivate, "true");
});

test("sharePlaylist should accept a lowercase role", () => {
    assert.equal(schemas.sharePlaylist.parse({ userName: "abc", role: "editor" }).role, "EDITOR");
});
