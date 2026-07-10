import express from "express";
import { createRequest, getMyRequests, getAllRequests, updateRequestStatus, getMyRewards } from "../controllers/request.controller.js";
import { authenticate, authorize } from "../middlewares/auth.middleware.js";

const router = express.Router();

// User routes
router.post("/", authenticate, createRequest);
router.get("/mine", authenticate, getMyRequests);
router.get("/rewards", authenticate, getMyRewards);

// Admin routes
router.get("/all", authenticate, authorize("ADMIN"), getAllRequests);
router.patch("/:id/status", authenticate, authorize("ADMIN"), updateRequestStatus);

export default router;
