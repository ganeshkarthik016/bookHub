import { z } from "zod";

const text = (label) => z.string(`${label} is required`).trim().min(1, `${label} is required`);
const optionalText = (label) => z.string(`${label} must be text`).trim().optional();
const required = (label) => z.string(`${label} is required`).min(1, `${label} is required`);

const content = (label) => z.string(`${label} is required`).refine((value) => value.trim(), `${label} is required`);

const email = text("Email").toLowerCase().pipe(z.email("Enter a valid email"));
const password = z
    .string("Password is required")
    .min(8, "Password must be between 8 and 64 characters")
    .max(64, "Password must be between 8 and 64 characters");
const otp = text("OTP").regex(/^\d{6}$/, "OTP must be 6 digits");
const objectId = z.string("Id is required").regex(/^[a-f\d]{24}$/i, "Invalid id");
const playlistName = text("Name").max(50, "Name can be at most 50 characters");
const role = text("Role").toUpperCase().pipe(z.enum(["EDITOR", "VIEWER"], "Invalid role. Must be EDITOR or VIEWER"));

// form-data sends "true"/"false" as text, JSON sends a real boolean
const isPrivate = z.union([z.boolean(), z.enum(["true", "false"])], "isPrivate must be true or false").optional();

const passwordsMatch = [
    (body) => body.newPassword === body.confirmPassword,
    { message: "Passwords do not match", path: ["confirmPassword"] },
];

const schemas = {
    register: z.object({
        userFullName: text("Full name"),
        userName: text("Username"),
        email,
        password,
        bio: optionalText("Bio"),
    }),

    login: z.object({
        identifier: text("Username or email"),
        password: required("Password"),
    }),

    changePassword: z
        .object({
            oldPassword: required("Old password"),
            newPassword: password,
            confirmPassword: required("Confirm password"),
        })
        .refine(...passwordsMatch)
        .refine((body) => body.oldPassword !== body.newPassword, {
            message: "New password must be different",
            path: ["newPassword"],
        }),

    forgotPassword: z
        .object({ userName: optionalText("Username"), email: optionalText("Email") })
        .refine((body) => body.userName || body.email, "Username or email is required"),

    resetPassword: z
        .object({
            email,
            otp,
            newPassword: password,
            confirmPassword: required("Confirm password"),
        })
        .refine(...passwordsMatch),

    updateAccount: z
        .object({ userFullName: optionalText("Full name"), bio: optionalText("Bio") })
        .refine((body) => body.userFullName || body.bio, "Atleast one field is required"),

    changeEmail: z.object({ email }),

    verifyEmail: z.object({ otp }),

    deleteAccount: z.object({ password: required("Password") }),

    uploadNote: z.object({
        title: text("Title"),
        description: optionalText("Description"),
        tags: optionalText("Tags"),
        isPrivate,
    }),

    updateNoteDetails: z.object({
        title: text("Title"),
        description: optionalText("Description"),
        tags: z.union([z.string(), z.array(z.string())], "Tags must be text or a list").optional(),
        isPrivate,
    }),

    createBlog: z.object({
        title: text("Title"),
        description: optionalText("Description"),
        content: content("Content"),
    }),

    updateBlog: z.object({
        title: text("Title").optional(),
        description: optionalText("Description"),
        content: content("Content").optional(),
    }),

    comment: z.object({ text: text("Comment") }),

    createPlaylist: z.object({
        name: playlistName,
        shortNotes: optionalText("Short notes"),
        isPrivate,
    }),

    editPlaylist: z.object({
        name: playlistName.optional(),
        shortNotes: optionalText("Short notes"),
        isPrivate,
    }),

    playlistOrder: z.object({
        itemsOrder: z.array(
            z.object({ _id: objectId, order: z.number("order must be a number").int().min(0) }),
            "itemsOrder must be an array"
        ),
    }),

    sharePlaylist: z.object({ userName: text("Username"), role }),

    updateMemberRole: z.object({ role: role.optional() }),
};

export { schemas };
