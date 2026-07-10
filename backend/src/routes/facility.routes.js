import express from "express";
import { addFacility, getFacilities, deleteFacility } from "../controllers/facility.controller.js";
import { authenticate, authorize } from "../middlewares/auth.middleware.js";

const router = express.Router();

router.post("/", authenticate, authorize("ADMIN", "COLLECTOR"), addFacility);
router.get("/", authenticate, getFacilities);
router.delete("/:id", authenticate, authorize("ADMIN"), deleteFacility);

export default router;
