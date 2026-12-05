
import multer from "multer";
import { fileTypeFromBuffer } from "file-type";

const ALLOWED_MIME_TYPES = [
    "image/jpeg",
    "image/png",
    "image/webp",
];

const upload = multer({
    storage: multer.memoryStorage(),
    limits: {
        fileSize: 5 * 1024 * 1024, // 5 MB
        files: 1,
    },
    fileFilter: (req, file, callback) => {
        if (!ALLOWED_MIME_TYPES.includes(file.mimetype)) {
            return callback(
                new Error("Only JPEG, PNG, and WebP images are allowed.")
            );
        }

        callback(null, true);
    },
});

const venueImageUpload = [
    upload.single("image"),

    async (req, res, next) => {
        try {
            if (!req.file) {
                return res.status(400).json({
                    success: false,
                    message: "Please select an image to upload.",
                });
            }

            const detectedType = await fileTypeFromBuffer(
                req.file.buffer
            );

            if (
                !detectedType ||
                !ALLOWED_MIME_TYPES.includes(detectedType.mime) ||
                detectedType.mime !== req.file.mimetype
            ) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid image file.",
                });
            }

            next();
        } catch (error) {
            next(error);
        }
    },
];

export default venueImageUpload;
