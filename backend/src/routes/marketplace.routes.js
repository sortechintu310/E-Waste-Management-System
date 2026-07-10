import express from "express";
import { authenticate, authorize } from "../middlewares/auth.middleware.js";
import upload from "../middlewares/upload.middleware.js";
import {
  createProduct, updateProduct, getAdminProducts, deleteProduct,
  getAllOrders, updateOrderStatus,
  getProducts, getProduct, placeOrder, getMyOrders,
  createReview, getProductReviews,
} from "../controllers/marketplace.controller.js";

const router = express.Router();

// ── Public ──
router.get("/products", getProducts);
router.get("/products/:id", getProduct);
router.get("/products/:id/reviews", getProductReviews);

// ── User (authenticated) ──
router.post("/orders", authenticate, placeOrder);
router.get("/orders/mine", authenticate, getMyOrders);
router.post("/reviews", authenticate, createReview);

// ── Admin ──
router.get("/admin/products", authenticate, authorize("ADMIN"), getAdminProducts);
router.post("/admin/products", authenticate, authorize("ADMIN"), upload.array("media", 5), createProduct);
router.put("/admin/products/:id", authenticate, authorize("ADMIN"), upload.array("media", 5), updateProduct);
router.delete("/admin/products/:id", authenticate, authorize("ADMIN"), deleteProduct);
router.get("/admin/orders", authenticate, authorize("ADMIN"), getAllOrders);
router.patch("/admin/orders/:id/status", authenticate, authorize("ADMIN"), updateOrderStatus);

export default router;
