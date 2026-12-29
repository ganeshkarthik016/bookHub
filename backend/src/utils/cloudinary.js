import { v2 as cloudinary } from "cloudinary";
import fs from "fs";

import {
    CLOUDINARY_CLOUD_NAME,
    CLOUDINARY_API_KEY,
    CLOUDINARY_API_SECRET,
} from "../constants.js";

cloudinary.config({
    cloud_name: CLOUDINARY_CLOUD_NAME,
    api_key: CLOUDINARY_API_KEY,
    api_secret: CLOUDINARY_API_SECRET,
});
export { cloudinary }
// Upload any file
const uploadOnCloudinary = async (
    localFilePath,
    folder = "bookhub"
) => {
    try {
        if (!localFilePath) return null;

        const response = await cloudinary.uploader.upload(localFilePath, {
            resource_type: "raw",
            folder,
        });
        // console.log("Path:", localFilePath);
        // console.log("Exists before delete:", fs.existsSync(localFilePath));

        if (fs.existsSync(localFilePath)) {
            fs.unlinkSync(localFilePath);
            // console.log("Deleted");
        }
        // console.log("Exists after delete:", fs.existsSync(localFilePath));
        return response;
    } catch (error) {
        if (localFilePath && fs.existsSync(localFilePath)) {
            fs.unlinkSync(localFilePath);
        }

        console.error("Cloudinary Upload Error:", error.message);

        return null;
    }
};

const deleteFromCloudinary = async (publicId) => {
    if (!publicId) return;

    const { result } = await cloudinary.uploader.destroy(publicId, {
        resource_type: "raw",
        invalidate: true,
    });

    // files uploaded before we switched to raw are stored as images
    if (result === "not found") {
        await cloudinary.uploader.destroy(publicId, { invalidate: true });
    }
};

export { uploadOnCloudinary, deleteFromCloudinary };