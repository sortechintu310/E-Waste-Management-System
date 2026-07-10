"use strict";
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable("rewards", {
      id: { type: Sequelize.UUID, defaultValue: Sequelize.UUIDV4, primaryKey: true, allowNull: false },
      userId: { type: Sequelize.UUID, allowNull: false, references: { model: "users", key: "id" }, onUpdate: "CASCADE", onDelete: "CASCADE" },
      points: { type: Sequelize.INTEGER, allowNull: false },
      type: { type: Sequelize.ENUM("EARNED", "REDEEMED"), allowNull: false },
      referenceId: { type: Sequelize.UUID, allowNull: true, references: { model: "disposal_requests", key: "id" }, onUpdate: "CASCADE", onDelete: "SET NULL" },
      description: { type: Sequelize.STRING, allowNull: true },
      createdAt: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.literal("NOW()") },
      updatedAt: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.literal("NOW()") },
    });
  },
  async down(queryInterface) {
    await queryInterface.dropTable("rewards");
    await queryInterface.sequelize.query('DROP TYPE IF EXISTS "enum_rewards_type";');
  },
};
