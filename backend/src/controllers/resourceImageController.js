import {
  uploadResourceImage,
  getResourceImages,
  setPrimaryResourceImage,
  deleteResourceImage,
} from "../services/resourceImageService.js";

const uploadResourceImageController = async (req, res, next) => {
  try {
    const image = await uploadResourceImage({
      ownerId: req.user.userId,
      venueId: req.params.venueId,
      resourceId: req.params.resourceId,
      file: req.file,
    });

    res.status(201).json({
      success: true,
      message: "Resource image uploaded successfully.",
      data: image,
    });
  } catch (error) {
    next(error);
  }
};

const getResourceImagesController = async (req, res, next) => {
  try {
    const images = await getResourceImages({
      ownerId: req.user.userId,
      venueId: req.params.venueId,
      resourceId: req.params.resourceId,
    });

    res.status(200).json({
      success: true,
      data: images,
    });
  } catch (error) {
    next(error);
  }
};

const setPrimaryResourceImageController = async (req, res, next) => {
  try {
    const image = await setPrimaryResourceImage({
      ownerId: req.user.userId,
      venueId: req.params.venueId,
      resourceId: req.params.resourceId,
      imageId: req.params.imageId,
    });

    res.status(200).json({
      success: true,
      message: "Primary image updated successfully.",
      data: image,
    });
  } catch (error) {
    next(error);
  }
};

const deleteResourceImageController = async (req, res, next) => {
  try {
    const result = await deleteResourceImage({
      ownerId: req.user.userId,
      venueId: req.params.venueId,
      resourceId: req.params.resourceId,
      imageId: req.params.imageId,
    });

    res.status(200).json({
      success: true,
      message: result.message,
    });
  } catch (error) {
    next(error);
  }
};

export {
  uploadResourceImageController,
  getResourceImagesController,
  setPrimaryResourceImageController,
  deleteResourceImageController,
};