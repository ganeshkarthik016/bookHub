import mongoose from "mongoose";

const notePageSchema = new mongoose.Schema({
    note: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Note",
        required: true,
    },
    page: {
        type: Number,
        required: true,
    },
    text: {
        type: String,
        default: "",
    },
});

notePageSchema.index({ note: 1, page: 1 }, { unique: true });
notePageSchema.index({ text: "text" });

export const NotePage = mongoose.model("NotePage", notePageSchema);
