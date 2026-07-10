import db from "../models/index.js";

// Add a new facility (Admin only)
export const addFacility = async (req, res) => {
  try {
    const { name, address, city, state, latitude, longitude, contactNumber, email } = req.body;
    const userId = req.user.id;

    if (!name || !address || !city || !state) {
      return res.status(400).json({ success: false, message: "Required fields are missing." });
    }

    const newFacility = await db.Facility.create({
      name,
      address,
      city,
      state,
      latitude,
      longitude,
      contactNumber,
      email,
      createdBy: userId,
      isVerified: true // Admin added, so verified
    });

    res.status(201).json({
      success: true,
      message: "Facility added successfully.",
      facility: newFacility
    });
  } catch (error) {
    console.error("Error adding facility:", error);
    res.status(500).json({ success: false, message: "Internal server error." });
  }
};

// Get all facilities
export const getFacilities = async (req, res) => {
  try {
    const facilities = await db.Facility.findAll({
      where: { isVerified: true }
    });

    res.status(200).json({
      success: true,
      facilities
    });
  } catch (error) {
    console.error("Error fetching facilities:", error);
    res.status(500).json({ success: false, message: "Internal server error." });
  }
};

// Delete a facility (Admin only)
export const deleteFacility = async (req, res) => {
  try {
    const { id } = req.params;

    const facility = await db.Facility.findByPk(id);
    if (!facility) {
      return res.status(404).json({ success: false, message: "Facility not found." });
    }

    await facility.destroy();

    res.status(200).json({
      success: true,
      message: "Facility deleted successfully."
    });
  } catch (error) {
    console.error("Error deleting facility:", error);
    res.status(500).json({ success: false, message: "Internal server error." });
  }
};
