"use strict";
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable("request_items", {
      id: { type: Sequelize.UUID, defaultValue: Sequelize.UUIDV4, primaryKey: true, allowNull: false },
      requestId: { type: Sequelize.UUID, allowNull: false, references: { model: "disposal_requests", key: "id" }, onUpdate: "CASCADE", onDelete: "CASCADE" },
      categoryId: { type: Sequelize.UUID, allowNull: false, references: { model: "categories", key: "id" }, onUpdate: "CASCADE", onDelete: "CASCADE" },
      quantity: { type: Sequelize.INTEGER, allowNull: false, defaultValue: 1 },
      approxWeight: { type: Sequelize.FLOAT, allowNull: true },
      createdAt: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.literal("NOW()") },
      updatedAt: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.literal("NOW()") },
    });
  },
  async down(queryInterface) {
    await queryInterface.dropTable("request_items");
  },
};
