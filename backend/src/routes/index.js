import { Router } from "express";
import authRoutes from "./auth.routes.js";
import facilityRoutes from "./facility.routes.js";
import requestRoutes from "./request.routes.js";
import categoryRoutes from "./category.routes.js";
import awarenessRoutes from "./awareness.routes.js";
import marketplaceRoutes from "./marketplace.routes.js";

const router = Router();

router.use("/auth", authRoutes);
router.use("/facilities", facilityRoutes);
router.use("/requests", requestRoutes);
router.use("/categories", categoryRoutes);
router.use("/awareness", awarenessRoutes);
router.use("/marketplace", marketplaceRoutes);

export default router;
