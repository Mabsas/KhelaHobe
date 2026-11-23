
import express from "express";

import {
  getDivisionsController,
  getDistrictsController,
  getAreasController
} from "../controllers/locationController.js";

const router = express.Router();

// Retrieve all Divisions
router.get(
  "/divisions",
  getDivisionsController
);

// Retrieve Districts by Division ID
router.get(
  "/districts",
  getDistrictsController
);

// Retrieve Areas by District ID
router.get(
  "/areas",
  getAreasController
);

export default router;
