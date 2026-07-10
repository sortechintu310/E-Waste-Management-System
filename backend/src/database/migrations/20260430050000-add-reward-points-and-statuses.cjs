"use strict";

module.exports = {
  async up(queryInterface, Sequelize) {
    // 1. Add rewardPoints column safely (Postgres way)
    await queryInterface.sequelize.query(`
      ALTER TABLE "categories"
      ADD COLUMN IF NOT EXISTS "rewardPoints" INTEGER NOT NULL DEFAULT 10;
    `);

    // 2. Safely extend enum (Postgres supports IF NOT EXISTS)
    const statuses = [
      "PICKUP_SCHEDULED",
      "PICKED_UP",
      "REACHED_FACILITY",
      "RECYCLED",
    ];

    for (const status of statuses) {
      await queryInterface.sequelize.query(`
        DO $$
        BEGIN
          IF NOT EXISTS (
            SELECT 1
            FROM pg_enum e
            JOIN pg_type t ON e.enumtypid = t.oid
            WHERE t.typname = 'enum_disposal_requests_status'
            AND e.enumlabel = '${status}'
          ) THEN
            ALTER TYPE "enum_disposal_requests_status" ADD VALUE '${status}';
          END IF;
        END$$;
      `);
    }

    // 3. Seed categories safely (no duplicates)
    const categories = [
      { name: "Smartphones", description: "Mobile phones and accessories", rewardPoints: 15 },
      { name: "Laptops", description: "Laptops, notebooks, and chargers", rewardPoints: 25 },
      { name: "Tablets", description: "Tablets and e-readers", rewardPoints: 20 },
      { name: "Monitors", description: "Computer monitors and displays", rewardPoints: 20 },
      { name: "Printers", description: "Printers, scanners, and cartridges", rewardPoints: 15 },
      { name: "Batteries", description: "All types of batteries", rewardPoints: 10 },
      { name: "Cables & Wires", description: "Charging cables, ethernet, and power cords", rewardPoints: 5 },
      { name: "Other Electronics", description: "Miscellaneous electronic waste", rewardPoints: 10 },
    ];

    for (const cat of categories) {
      await queryInterface.sequelize.query(
        `
        INSERT INTO "categories" ("id", "name", "description", "rewardPoints", "createdAt", "updatedAt")
        SELECT gen_random_uuid(), :name, :description, :rewardPoints, NOW(), NOW()
        WHERE NOT EXISTS (
          SELECT 1 FROM "categories" WHERE "name" = :name
        );
        `,
        {
          replacements: cat,
        }
      );
    }
  },

  async down(queryInterface) {
    // Remove column safely
    await queryInterface.sequelize.query(`
      ALTER TABLE "categories"
      DROP COLUMN IF EXISTS "rewardPoints";
    `);

    // ⚠️ Enum values cannot be safely removed in Postgres (intentionally skipped)

    // Remove only seeded categories (safe rollback)
    await queryInterface.sequelize.query(`
      DELETE FROM "categories"
      WHERE "name" IN (
        'Smartphones',
        'Laptops',
        'Tablets',
        'Monitors',
        'Printers',
        'Batteries',
        'Cables & Wires',
        'Other Electronics'
      );
    `);
  },
};