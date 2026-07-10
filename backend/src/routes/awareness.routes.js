import express from "express";
import { createPost, updatePost, getPublishedPosts, getAllPosts, deletePost } from "../controllers/awareness.controller.js";
import { authenticate, authorize } from "../middlewares/auth.middleware.js";
import upload from "../middlewares/upload.middleware.js";

const router = express.Router();

// Public route – no auth needed for landing page
router.get("/published", getPublishedPosts);

// Admin routes
router.get("/", authenticate, authorize("ADMIN"), getAllPosts);
router.post(
  "/",
  authenticate,
  authorize("ADMIN"),
  upload.fields([
    { name: "media", maxCount: 1 },
    { name: "thumbnail", maxCount: 1 },
  ]),
  createPost
);
router.delete("/:id", authenticate, authorize("ADMIN"), deletePost);
router.put(
  "/:id",
  authenticate,
  authorize("ADMIN"),
  upload.fields([
    { name: "media", maxCount: 1 },
    { name: "thumbnail", maxCount: 1 },
  ]),
  updatePost
);

export default router;
