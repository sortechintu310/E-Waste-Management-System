import db from "../models/index.js";

// ─── GET ALL CATEGORIES ──────────────────────────────────────────────
export const getCategories = async (req, res) => {
  try {
    const categories = await db.Category.findAll({ order: [["name", "ASC"]] });
    res.status(200).json({ success: true, categories });
  } catch (error) {
    console.error("Error fetching categories:", error);
    res.status(500).json({ success: false, message: "Internal server error." });
  }
};

// ─── UPDATE CATEGORY REWARD POINTS (Admin) ───────────────────────────
export const updateCategoryPoints = async (req, res) => {
  try {
    const { id } = req.params;
    const { rewardPoints } = req.body;

    if (rewardPoints === undefined || rewardPoints < 0) {
      return res.status(400).json({ success: false, message: "Valid rewardPoints is required." });
    }

    const category = await db.Category.findByPk(id);
    if (!category) {
      return res.status(404).json({ success: false, message: "Category not found." });
    }

    category.rewardPoints = rewardPoints;
    await category.save();

    res.status(200).json({ success: true, message: "Category points updated.", category });
  } catch (error) {
    console.error("Error updating category points:", error);
    res.status(500).json({ success: false, message: "Internal server error." });
  }
};
