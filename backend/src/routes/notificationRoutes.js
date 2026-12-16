import express from "express";
import authenticateUser from "../middleware/authMiddleware.js";
import {
  getNotificationsController,
  markNotificationAsReadController,
  markAllNotificationsAsReadController
} from "../controllers/notificationController.js";

const router = express.Router();

router.use(authenticateUser);

router.get("/", getNotificationsController);
router.patch("/read-all", markAllNotificationsAsReadController);
router.patch("/:notificationId/read", markNotificationAsReadController);

export default router;
