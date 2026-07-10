import db from "../models/index.js";

// ─── CREATE DISPOSAL REQUEST (User) ──────────────────────────────────
export const createRequest = async (req, res) => {
  try {
    const userId = req.user.id;
    const { facilityId, type, scheduledDate, address, notes, items } = req.body;

    if (!facilityId || !type || !items || !items.length) {
      return res.status(400).json({ success: false, message: "Facility, type, and at least one item are required." });
    }

    const request = await db.DisposalRequest.create({
      userId,
      facilityId,
      type,
      scheduledDate: scheduledDate || null,
      address: address || null,
      notes: notes || null,
    });

    const itemRecords = items.map((item) => ({
      requestId: request.id,
      categoryId: item.categoryId,
      quantity: item.quantity || 1,
      approxWeight: item.approxWeight || null,
    }));

    await db.RequestItem.bulkCreate(itemRecords);

    // Re-fetch with associations
    const full = await db.DisposalRequest.findByPk(request.id, {
      include: [
        { model: db.Facility, as: "facility", attributes: ["id", "name", "city"] },
        { model: db.RequestItem, as: "items", include: [{ model: db.Category, as: "category" }] },
      ],
    });

    res.status(201).json({ success: true, message: "Recycle request created.", request: full });
  } catch (error) {
    console.error("Error creating disposal request:", error);
    res.status(500).json({ success: false, message: "Internal server error." });
  }
};

// ─── GET MY REQUESTS (User) ──────────────────────────────────────────
export const getMyRequests = async (req, res) => {
  try {
    const userId = req.user.id;

    const requests = await db.DisposalRequest.findAll({
      where: { userId },
      include: [
        { model: db.Facility, as: "facility", attributes: ["id", "name", "city", "address"] },
        { model: db.RequestItem, as: "items", include: [{ model: db.Category, as: "category" }] },
        { model: db.Reward, as: "rewards" },
      ],
      order: [["createdAt", "DESC"]],
    });

    res.status(200).json({ success: true, requests });
  } catch (error) {
    console.error("Error fetching user requests:", error);
    res.status(500).json({ success: false, message: "Internal server error." });
  }
};

// ─── GET ALL REQUESTS (Admin) ────────────────────────────────────────
export const getAllRequests = async (req, res) => {
  try {
    const requests = await db.DisposalRequest.findAll({
      include: [
        { model: db.User, as: "user", attributes: ["id", "name", "email", "phone"] },
        { model: db.Facility, as: "facility", attributes: ["id", "name", "city"] },
        { model: db.RequestItem, as: "items", include: [{ model: db.Category, as: "category" }] },
        { model: db.Reward, as: "rewards" },
      ],
      order: [["createdAt", "DESC"]],
    });

    res.status(200).json({ success: true, requests });
  } catch (error) {
    console.error("Error fetching all requests:", error);
    res.status(500).json({ success: false, message: "Internal server error." });
  }
};

// ─── UPDATE STATUS (Admin) ───────────────────────────────────────────
export const updateRequestStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    const validStatuses = ["PENDING", "PICKUP_SCHEDULED", "PICKED_UP", "REACHED_FACILITY", "RECYCLED", "COMPLETED", "REJECTED"];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({ success: false, message: `Invalid status. Must be one of: ${validStatuses.join(", ")}` });
    }

    const request = await db.DisposalRequest.findByPk(id, {
      include: [
        { model: db.RequestItem, as: "items", include: [{ model: db.Category, as: "category" }] },
      ],
    });

    if (!request) {
      return res.status(404).json({ success: false, message: "Request not found." });
    }

    request.status = status;
    await request.save();

    // ── Award reward points when recycled ────────────────────────────
    if (status === "RECYCLED") {
      // Check if reward already given for this request
      const existingReward = await db.Reward.findOne({ where: { referenceId: id, type: "EARNED" } });

      if (!existingReward) {
        let totalPoints = 0;
        for (const item of request.items) {
          const catPoints = item.category?.rewardPoints || 10;
          totalPoints += catPoints * (item.quantity || 1);
        }

        await db.Reward.create({
          userId: request.userId,
          points: totalPoints,
          type: "EARNED",
          referenceId: id,
          description: `Reward for recycling ${request.items.length} item(s)`,
        });
      }
    }

    res.status(200).json({ success: true, message: `Status updated to ${status}.`, request });
  } catch (error) {
    console.error("Error updating request status:", error);
    res.status(500).json({ success: false, message: "Internal server error." });
  }
};

// ─── GET USER REWARD POINTS ──────────────────────────────────────────
export const getMyRewards = async (req, res) => {
  try {
    const userId = req.user.id;

    const rewards = await db.Reward.findAll({
      where: { userId },
      include: [{ model: db.DisposalRequest, as: "disposalRequest", attributes: ["id", "type", "status", "createdAt"] }],
      order: [["createdAt", "DESC"]],
    });

    const totalPoints = rewards
      .filter((r) => r.type === "EARNED")
      .reduce((sum, r) => sum + r.points, 0);

    const redeemedPoints = rewards
      .filter((r) => r.type === "REDEEMED")
      .reduce((sum, r) => sum + r.points, 0);

    res.status(200).json({
      success: true,
      totalPoints,
      redeemedPoints,
      availablePoints: totalPoints - redeemedPoints,
      rewards,
    });
  } catch (error) {
    console.error("Error fetching rewards:", error);
    res.status(500).json({ success: false, message: "Internal server error." });
  }
};
