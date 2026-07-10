import express from "express";
import { getCategories, updateCategoryPoints } from "../controllers/category.controller.js";
import { authenticate, authorize } from "../middlewares/auth.middleware.js";

const router = express.Router();

router.get("/", authenticate, getCategories);
router.patch("/:id/points", authenticate, authorize("ADMIN"), updateCategoryPoints);

export default router;
