"use strict";
module.exports = {
  async up(queryInterface, Sequelize) {
    // ── Products ──
    await queryInterface.createTable("products", {
      id: { type: Sequelize.UUID, defaultValue: Sequelize.UUIDV4, primaryKey: true, allowNull: false },
      name: { type: Sequelize.STRING, allowNull: false },
      description: { type: Sequelize.TEXT, allowNull: true },
      price: { type: Sequelize.DECIMAL(10, 2), allowNull: false },
      pointsPrice: { type: Sequelize.INTEGER, allowNull: true },
      category: { type: Sequelize.STRING, allowNull: false },
      stock: { type: Sequelize.INTEGER, allowNull: false, defaultValue: 1 },
      condition: { type: Sequelize.ENUM("LIKE_NEW", "GOOD", "FAIR", "REFURBISHED"), allowNull: false, defaultValue: "GOOD" },
      isAvailable: { type: Sequelize.BOOLEAN, allowNull: false, defaultValue: true },
      createdBy: { type: Sequelize.UUID, allowNull: false, references: { model: "users", key: "id" }, onUpdate: "CASCADE", onDelete: "CASCADE" },
      createdAt: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.literal("NOW()") },
      updatedAt: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.literal("NOW()") },
    });

    // ── Product Media ──
    await queryInterface.createTable("product_media", {
      id: { type: Sequelize.UUID, defaultValue: Sequelize.UUIDV4, primaryKey: true, allowNull: false },
      productId: { type: Sequelize.UUID, allowNull: false, references: { model: "products", key: "id" }, onUpdate: "CASCADE", onDelete: "CASCADE" },
      mediaUrl: { type: Sequelize.STRING, allowNull: false },
      mediaType: { type: Sequelize.ENUM("IMAGE", "VIDEO"), allowNull: false, defaultValue: "IMAGE" },
      sortOrder: { type: Sequelize.INTEGER, allowNull: false, defaultValue: 0 },
      createdAt: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.literal("NOW()") },
      updatedAt: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.literal("NOW()") },
    });

    // ── Orders ──
    await queryInterface.createTable("orders", {
      id: { type: Sequelize.UUID, defaultValue: Sequelize.UUIDV4, primaryKey: true, allowNull: false },
      userId: { type: Sequelize.UUID, allowNull: false, references: { model: "users", key: "id" }, onUpdate: "CASCADE", onDelete: "CASCADE" },
      productId: { type: Sequelize.UUID, allowNull: false, references: { model: "products", key: "id" }, onUpdate: "CASCADE", onDelete: "CASCADE" },
      quantity: { type: Sequelize.INTEGER, allowNull: false, defaultValue: 1 },
      totalAmount: { type: Sequelize.DECIMAL(10, 2), allowNull: false },
      pointsUsed: { type: Sequelize.INTEGER, allowNull: false, defaultValue: 0 },
      pointsDiscount: { type: Sequelize.DECIMAL(10, 2), allowNull: false, defaultValue: 0 },
      cashPaid: { type: Sequelize.DECIMAL(10, 2), allowNull: false, defaultValue: 0 },
      paymentMethod: { type: Sequelize.ENUM("CASH", "POINTS", "MIXED"), allowNull: false },
      status: { type: Sequelize.ENUM("PENDING", "CONFIRMED", "SHIPPED", "DELIVERED", "CANCELLED"), allowNull: false, defaultValue: "CONFIRMED" },
      shippingAddress: { type: Sequelize.TEXT, allowNull: true },
      phone: { type: Sequelize.STRING, allowNull: true },
      createdAt: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.literal("NOW()") },
      updatedAt: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.literal("NOW()") },
    });

    // Make rewards.referenceId nullable and remove FK constraint so it can ref orders too
    await queryInterface.changeColumn("rewards", "referenceId", {
      type: Sequelize.UUID,
      allowNull: true,
    });
  },

  async down(queryInterface) {
    await queryInterface.dropTable("orders");
    await queryInterface.dropTable("product_media");
    await queryInterface.dropTable("products");
    await queryInterface.sequelize.query('DROP TYPE IF EXISTS "enum_products_condition";');
    await queryInterface.sequelize.query('DROP TYPE IF EXISTS "enum_product_media_mediaType";');
    await queryInterface.sequelize.query('DROP TYPE IF EXISTS "enum_orders_paymentMethod";');
    await queryInterface.sequelize.query('DROP TYPE IF EXISTS "enum_orders_status";');
  },
};
