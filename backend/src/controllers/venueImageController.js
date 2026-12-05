
import {
    uploadVenueImage,
    getVenueImage,
    deleteVenueImage,
} from "../services/venueImageService.js";


const uploadVenueImageController = async (req, res, next) => {
    try {
        const image = await uploadVenueImage({
            ownerId: req.user.userId,
            venueId: req.params.venueId,
            file: req.file,
        });

        res.status(201).json({
            success: true,
            message: "Venue image uploaded successfully.",
            data: image,
        });
    } catch (error) {
        next(error);
    }
};


const getVenueImageController = async (req, res, next) => {
    try {
        const image = await getVenueImage({
            ownerId: req.user.userId,
            venueId: req.params.venueId,
        });

        res.status(200).json({
            success: true,
            message: image
                ? "Venue image retrieved successfully."
                : "No Venue image found.",
            data: image,
        });
    } catch (error) {
        next(error);
    }
};


const deleteVenueImageController = async (req, res, next) => {
    try {
        const result = await deleteVenueImage({
            ownerId: req.user.userId,
            venueId: req.params.venueId,
        });

        res.status(200).json({
            success: true,
            ...result,
        });
    } catch (error) {
        next(error);
    }
};


export {
    uploadVenueImageController,
    getVenueImageController,
    deleteVenueImageController,
};
