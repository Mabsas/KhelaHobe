
import express from "express";
import {
  getPublicVenuesController,
} from "../controllers/publicVenueController.js";

const router = express.Router();

router.get("/venues", getPublicVenuesController);

export default router;
