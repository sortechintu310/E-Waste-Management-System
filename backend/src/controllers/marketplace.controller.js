import db from "../models/index.js";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const POINTS_TO_RUPEE = 10; // 10 points = ₹1

// ─── HELPER: get user's available points ─────────────────────────────
async function getAvailablePoints(userId) {
  const rewards = await db.Reward.findAll({ where: { userId } });
  const earned = rewards.filter((r) => r.type === "EARNED").reduce((s, r) => s + r.points, 0);
  const redeemed = rewards.filter((r) => r.type === "REDEEMED").reduce((s, r) => s + r.points, 0);
  return earned - redeemed;
}

// ═══════════════════════════════════════════════════════════════════════
// ADMIN
// ═══════════════════════════════════════════════════════════════════════

// ─── CREATE PRODUCT (Admin, multipart) ───────────────────────────────
export const createProduct = async (req, res) => {
  try {
    const { name, description, price, pointsPrice, category, stock, condition } = req.body;

    if (!name || !price || !category) {
      return res.status(400).json({ success: false, message: "Name, price, and category are required." });
    }

    if (!req.files || req.files.length === 0) {
      return res.status(400).json({ success: false, message: "At least 1 media file is required." });
    }

    if (req.files.length > 5) {
      return res.status(400).json({ success: false, message: "Maximum 5 media files allowed." });
    }

    const product = await db.Product.create({
      name,
      description: description || null,
      price: parseFloat(price),
      pointsPrice: pointsPrice ? parseInt(pointsPrice) : Math.round(parseFloat(price) * POINTS_TO_RUPEE),
      category,
      stock: parseInt(stock) || 1,
      condition: condition || "GOOD",
      createdBy: req.user.id,
    });

    // Save media
    const mediaRecords = req.files.map((file, idx) => {
      const isVideo = file.mimetype.startsWith("video/");
      return {
        productId: product.id,
        mediaUrl: `/uploads/${file.filename}`,
        mediaType: isVideo ? "VIDEO" : "IMAGE",
        sortOrder: idx,
      };
    });

    await db.ProductMedia.bulkCreate(mediaRecords);

    const full = await db.Product.findByPk(product.id, {
      include: [{ model: db.ProductMedia, as: "media", order: [["sortOrder", "ASC"]] }],
    });

    res.status(201).json({ success: true, message: "Product created.", product: full });
  } catch (error) {
    console.error("Error creating product:", error);
    res.status(500).json({ success: false, message: "Internal server error." });
  }
};

// ─── GET ALL PRODUCTS (Admin — includes unavailable) ─────────────────
export const getAdminProducts = async (req, res) => {
  try {
    const products = await db.Product.findAll({
      include: [
        { model: db.ProductMedia, as: "media", order: [["sortOrder", "ASC"]] },
        { model: db.Order, as: "orders", attributes: ["id", "status", "totalAmount"] },
      ],
      order: [["createdAt", "DESC"]],
    });
    res.status(200).json({ success: true, products });
  } catch (error) {
    console.error("Error fetching admin products:", error);
    res.status(500).json({ success: false, message: "Internal server error." });
  }
};

// ─── UPDATE PRODUCT (Admin) ──────────────────────────────────────────
export const updateProduct = async (req, res) => {
  try {
    const product = await db.Product.findByPk(req.params.id, {
      include: [{ model: db.ProductMedia, as: "media" }],
    });
    if (!product) return res.status(404).json({ success: false, message: "Product not found." });

    const { name, description, price, pointsPrice, category, stock, condition, isAvailable } = req.body;

    if (name !== undefined) product.name = name;
    if (description !== undefined) product.description = description || null;
    if (price !== undefined) product.price = parseFloat(price);
    if (pointsPrice !== undefined) product.pointsPrice = parseInt(pointsPrice);
    if (category !== undefined) product.category = category;
    if (stock !== undefined) product.stock = parseInt(stock);
    if (condition !== undefined) product.condition = condition;
    if (isAvailable !== undefined) product.isAvailable = isAvailable === "true" || isAvailable === true;

    // If new media files uploaded, replace all existing
    if (req.files && req.files.length > 0) {
      if (req.files.length > 5) {
        return res.status(400).json({ success: false, message: "Maximum 5 media files." });
      }

      const uploadsDir = path.resolve(__dirname, "../../uploads");
      for (const m of product.media) {
        const fp = path.join(uploadsDir, path.basename(m.mediaUrl));
        if (fs.existsSync(fp)) fs.unlinkSync(fp);
      }
      await db.ProductMedia.destroy({ where: { productId: product.id } });

      const mediaRecords = req.files.map((file, idx) => ({
        productId: product.id,
        mediaUrl: `/uploads/${file.filename}`,
        mediaType: file.mimetype.startsWith("video/") ? "VIDEO" : "IMAGE",
        sortOrder: idx,
      }));
      await db.ProductMedia.bulkCreate(mediaRecords);
    }

    await product.save();

    const full = await db.Product.findByPk(product.id, {
      include: [{ model: db.ProductMedia, as: "media", order: [["sortOrder", "ASC"]] }],
    });

    res.status(200).json({ success: true, message: "Product updated.", product: full });
  } catch (error) {
    console.error("Error updating product:", error);
    res.status(500).json({ success: false, message: "Internal server error." });
  }
};

// ─── DELETE PRODUCT (Admin) ──────────────────────────────────────────
export const deleteProduct = async (req, res) => {
  try {
    const product = await db.Product.findByPk(req.params.id, {
      include: [{ model: db.ProductMedia, as: "media" }],
    });
    if (!product) return res.status(404).json({ success: false, message: "Product not found." });

    // Clean up files
    const uploadsDir = path.resolve(__dirname, "../../uploads");
    for (const m of product.media) {
      const fp = path.join(uploadsDir, path.basename(m.mediaUrl));
      if (fs.existsSync(fp)) fs.unlinkSync(fp);
    }

    await product.destroy();
    res.status(200).json({ success: true, message: "Product deleted." });
  } catch (error) {
    console.error("Error deleting product:", error);
    res.status(500).json({ success: false, message: "Internal server error." });
  }
};

// ─── GET ALL ORDERS (Admin) ──────────────────────────────────────────
export const getAllOrders = async (req, res) => {
  try {
    const orders = await db.Order.findAll({
      include: [
        { model: db.User, as: "buyer", attributes: ["id", "name", "email", "phone"] },
        { model: db.Product, as: "product", include: [{ model: db.ProductMedia, as: "media", order: [["sortOrder", "ASC"]], limit: 1 }] },
      ],
      order: [["createdAt", "DESC"]],
    });
    res.status(200).json({ success: true, orders });
  } catch (error) {
    console.error("Error fetching orders:", error);
    res.status(500).json({ success: false, message: "Internal server error." });
  }
};

// ─── UPDATE ORDER STATUS (Admin) ─────────────────────────────────────
export const updateOrderStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const valid = ["PENDING", "CONFIRMED", "SHIPPED", "DELIVERED", "CANCELLED"];
    if (!valid.includes(status)) return res.status(400).json({ success: false, message: "Invalid status." });

    const order = await db.Order.findByPk(req.params.id);
    if (!order) return res.status(404).json({ success: false, message: "Order not found." });

    // If cancelling, refund points
    if (status === "CANCELLED" && order.status !== "CANCELLED" && order.pointsUsed > 0) {
      await db.Reward.create({
        userId: order.userId,
        points: order.pointsUsed,
        type: "EARNED",
        description: `Refund for cancelled order #${order.id.slice(0, 8)}`,
      });
    }

    order.status = status;
    await order.save();
    res.status(200).json({ success: true, message: `Order status updated to ${status}.`, order });
  } catch (error) {
    console.error("Error updating order status:", error);
    res.status(500).json({ success: false, message: "Internal server error." });
  }
};

// ═══════════════════════════════════════════════════════════════════════
// PUBLIC / USER
// ═══════════════════════════════════════════════════════════════════════

// ─── GET AVAILABLE PRODUCTS (Public/User) ────────────────────────────
export const getProducts = async (req, res) => {
  try {
    const products = await db.Product.findAll({
      where: { isAvailable: true },
      include: [{ model: db.ProductMedia, as: "media", order: [["sortOrder", "ASC"]] }],
      order: [["createdAt", "DESC"]],
    });
    res.status(200).json({ success: true, products });
  } catch (error) {
    console.error("Error fetching products:", error);
    res.status(500).json({ success: false, message: "Internal server error." });
  }
};

// ─── GET SINGLE PRODUCT ──────────────────────────────────────────────
export const getProduct = async (req, res) => {
  try {
    const product = await db.Product.findByPk(req.params.id, {
      include: [
        { model: db.ProductMedia, as: "media", order: [["sortOrder", "ASC"]] },
        { model: db.User, as: "seller", attributes: ["id", "name"] },
        { model: db.Review, as: "reviews", include: [{ model: db.User, as: "reviewer", attributes: ["id", "name"] }], order: [["createdAt", "DESC"]] },
      ],
    });
    if (!product) return res.status(404).json({ success: false, message: "Product not found." });
    res.status(200).json({ success: true, product });
  } catch (error) {
    console.error("Error fetching product:", error);
    res.status(500).json({ success: false, message: "Internal server error." });
  }
};

// ─── PLACE ORDER (User) ─────────────────────────────────────────────
export const placeOrder = async (req, res) => {
  const t = await db.sequelize.transaction();
  try {
    const userId = req.user.id;
    const { productId, quantity, usePoints, shippingAddress, phone } = req.body;

    if (!productId || !shippingAddress) {
      return res.status(400).json({ success: false, message: "Product ID and shipping address are required." });
    }

    const product = await db.Product.findByPk(productId, { transaction: t });
    if (!product || !product.isAvailable) {
      await t.rollback();
      return res.status(404).json({ success: false, message: "Product not available." });
    }

    const qty = parseInt(quantity) || 1;
    if (qty > product.stock) {
      await t.rollback();
      return res.status(400).json({ success: false, message: `Only ${product.stock} in stock.` });
    }

    const totalAmount = parseFloat(product.price) * qty;
    let pointsUsed = 0;
    let pointsDiscount = 0;
    let cashPaid = totalAmount;
    let paymentMethod = "CASH";

    if (usePoints && usePoints > 0) {
      const available = await getAvailablePoints(userId);
      const requestedPoints = Math.min(parseInt(usePoints), available);
      const maxDiscount = totalAmount; // Can't discount more than total
      const discountFromPoints = requestedPoints / POINTS_TO_RUPEE; // 10 pts = ₹1

      pointsDiscount = Math.min(discountFromPoints, maxDiscount);
      pointsUsed = Math.round(pointsDiscount * POINTS_TO_RUPEE);
      cashPaid = Math.max(0, totalAmount - pointsDiscount);

      if (cashPaid === 0) {
        paymentMethod = "POINTS";
      } else if (pointsUsed > 0) {
        paymentMethod = "MIXED";
      }
    }

    // Create order
    const order = await db.Order.create({
      userId,
      productId,
      quantity: qty,
      totalAmount,
      pointsUsed,
      pointsDiscount,
      cashPaid,
      paymentMethod,
      shippingAddress,
      phone: phone || null,
    }, { transaction: t });

    // Deduct stock
    product.stock -= qty;
    if (product.stock <= 0) product.isAvailable = false;
    await product.save({ transaction: t });

    // Deduct points (create REDEEMED record)
    if (pointsUsed > 0) {
      await db.Reward.create({
        userId,
        points: pointsUsed,
        type: "REDEEMED",
        description: `Redeemed for order #${order.id.slice(0, 8)} — ${product.name}`,
      }, { transaction: t });
    }

    await t.commit();

    res.status(201).json({
      success: true,
      message: "Order placed successfully!",
      order: {
        ...order.toJSON(),
        product: { name: product.name, price: product.price },
      },
    });
  } catch (error) {
    await t.rollback();
    console.error("Error placing order:", error);
    res.status(500).json({ success: false, message: "Internal server error." });
  }
};

// ─── MY ORDERS (User) ───────────────────────────────────────────────
export const getMyOrders = async (req, res) => {
  try {
    const orders = await db.Order.findAll({
      where: { userId: req.user.id },
      include: [
        { model: db.Product, as: "product", include: [{ model: db.ProductMedia, as: "media", order: [["sortOrder", "ASC"]], limit: 1 }] },
      ],
      order: [["createdAt", "DESC"]],
    });

    // Check which orders have reviews
    const orderIds = orders.map((o) => o.id);
    const reviews = await db.Review.findAll({ where: { orderId: orderIds } });
    const reviewedOrderIds = new Set(reviews.map((r) => r.orderId));

    const ordersWithReviewFlag = orders.map((o) => ({
      ...o.toJSON(),
      hasReview: reviewedOrderIds.has(o.id),
    }));

    res.status(200).json({ success: true, orders: ordersWithReviewFlag });
  } catch (error) {
    console.error("Error fetching my orders:", error);
    res.status(500).json({ success: false, message: "Internal server error." });
  }
};

// ─── CREATE REVIEW (User) ───────────────────────────────────────────
export const createReview = async (req, res) => {
  try {
    const userId = req.user.id;
    const { orderId, productId, rating, comment } = req.body;

    if (!orderId || !productId || !rating) {
      return res.status(400).json({ success: false, message: "Order ID, product ID, and rating are required." });
    }

    // Verify order belongs to user and is delivered
    const order = await db.Order.findOne({ where: { id: orderId, userId, productId } });
    if (!order) return res.status(404).json({ success: false, message: "Order not found." });
    if (order.status !== "DELIVERED") return res.status(400).json({ success: false, message: "Can only review delivered orders." });

    // Check if already reviewed
    const existing = await db.Review.findOne({ where: { orderId } });
    if (existing) return res.status(400).json({ success: false, message: "Already reviewed this order." });

    const review = await db.Review.create({
      userId, productId, orderId,
      rating: Math.min(5, Math.max(1, parseInt(rating))),
      comment: comment || null,
    });

    const full = await db.Review.findByPk(review.id, {
      include: [{ model: db.User, as: "reviewer", attributes: ["id", "name"] }],
    });

    res.status(201).json({ success: true, message: "Review submitted!", review: full });
  } catch (error) {
    console.error("Error creating review:", error);
    res.status(500).json({ success: false, message: "Internal server error." });
  }
};

// ─── GET PRODUCT REVIEWS (Public) ───────────────────────────────────
export const getProductReviews = async (req, res) => {
  try {
    const reviews = await db.Review.findAll({
      where: { productId: req.params.id },
      include: [{ model: db.User, as: "reviewer", attributes: ["id", "name"] }],
      order: [["createdAt", "DESC"]],
    });
    res.status(200).json({ success: true, reviews });
  } catch (error) {
    console.error("Error fetching reviews:", error);
    res.status(500).json({ success: false, message: "Internal server error." });
  }
};
