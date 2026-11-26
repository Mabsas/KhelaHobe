import multer from "multer";
import { fileTypeFromBuffer } from "file-type";

const allowedMimeTypes = [
  "image/jpeg",
  "image/png",
  "image/webp",
];

const storage = multer.memoryStorage();

const fileFilter = (req, file, callback) => {
  if (!allowedMimeTypes.includes(file.mimetype)) {
    return callback(
      new Error("Only JPEG, PNG, and WebP images are allowed.")
    );
  }

  callback(null, true);
};

const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 5 * 1024 * 1024,
    files: 1,
  },
}).single("image");

const resourceImageUpload = (req, res, next) => {
  upload(req, res, async (error) => {
    if (error) {
      if (error instanceof multer.MulterError) {
        error.statusCode =
          error.code === "LIMIT_FILE_SIZE" ? 413 : 400;

        if (error.code === "LIMIT_FILE_SIZE") {
          error.message = "Image size cannot exceed 5 MB.";
        }
      } else {
        error.statusCode = 400;
      }

      return next(error);
    }

    try {
      if (!req.file) {
        return res.status(400).json({
          success: false,
          message: "Please provide an image file."
        });
      }

      const detectedType = await fileTypeFromBuffer(req.file.buffer);

      if (!detectedType || !allowedMimeTypes.includes(detectedType.mime)) {
        return res.status(400).json({
          success: false,
          message: "The uploaded file is not a valid JPEG, PNG, or WebP image."
        });
      }

      if (detectedType.mime !== req.file.mimetype) {
        return res.status(400).json({
          success: false,
          message: "The uploaded file content does not match its declared image type."
        });
      }

      req.file.detectedMimeType = detectedType.mime;

      next();
    } catch (validationError) {
      next(validationError);
    }
  });
};

export default resourceImageUpload;