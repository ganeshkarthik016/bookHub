import { z } from "zod";
import { text, optionalText, required } from "./common.js";

const email = text("Email").toLowerCase().pipe(z.email("Enter a valid email"));
const password = z
    .string("Password is required")
    .min(8, "Password must be between 8 and 64 characters")
    .max(64, "Password must be between 8 and 64 characters");
const otp = text("OTP").regex(/^\d{6}$/, "OTP must be 6 digits");

const passwordsMatch = [
    (body) => body.newPassword === body.confirmPassword,
    { message: "Passwords do not match", path: ["confirmPassword"] },
];

const registerSchema = z.object({
    userFullName: text("Full name"),
    userName: text("Username"),
    email,
    password,
    bio: optionalText("Bio"),
});

const loginSchema = z.object({
    identifier: text("Username or email"),
    password: required("Password"),
});

const changePasswordSchema = z
    .object({
        oldPassword: required("Old password"),
        newPassword: password,
        confirmPassword: required("Confirm password"),
    })
    .refine(...passwordsMatch)
    .refine((body) => body.oldPassword !== body.newPassword, {
        message: "New password must be different",
        path: ["newPassword"],
    });

const forgotPasswordSchema = z
    .object({ userName: optionalText("Username"), email: optionalText("Email") })
    .refine((body) => body.userName || body.email, "Username or email is required");

const resetPasswordSchema = z
    .object({
        email,
        otp,
        newPassword: password,
        confirmPassword: required("Confirm password"),
    })
    .refine(...passwordsMatch);

const updateAccountSchema = z
    .object({ userFullName: optionalText("Full name"), bio: optionalText("Bio") })
    .refine((body) => body.userFullName || body.bio, "Atleast one field is required");

const changeEmailSchema = z.object({ email });

const verifyEmailSchema = z.object({ otp });

const deleteAccountSchema = z.object({ password: required("Password") });

export {
    registerSchema,
    loginSchema,
    changePasswordSchema,
    forgotPasswordSchema,
    resetPasswordSchema,
    updateAccountSchema,
    changeEmailSchema,
    verifyEmailSchema,
    deleteAccountSchema,
};
