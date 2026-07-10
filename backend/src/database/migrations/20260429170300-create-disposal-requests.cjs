"use strict";
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable("disposal_requests", {
      id: { type: Sequelize.UUID, defaultValue: Sequelize.UUIDV4, primaryKey: true, allowNull: false },
      userId: { type: Sequelize.UUID, allowNull: false, references: { model: "users", key: "id" }, onUpdate: "CASCADE", onDelete: "CASCADE" },
      facilityId: { type: Sequelize.UUID, allowNull: false, references: { model: "facilities", key: "id" }, onUpdate: "CASCADE", onDelete: "CASCADE" },
      type: { type: Sequelize.ENUM("DROP_OFF", "PICKUP"), allowNull: false },
      status: { type: Sequelize.ENUM("PENDING", "ACCEPTED", "IN_PROGRESS", "COMPLETED", "REJECTED"), allowNull: false, defaultValue: "PENDING" },
      scheduledDate: { type: Sequelize.DATEONLY, allowNull: true },
      address: { type: Sequelize.TEXT, allowNull: true },
      notes: { type: Sequelize.TEXT, allowNull: true },
      createdAt: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.literal("NOW()") },
      updatedAt: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.literal("NOW()") },
    });
  },
  async down(queryInterface) {
    await queryInterface.dropTable("disposal_requests");
    await queryInterface.sequelize.query('DROP TYPE IF EXISTS "enum_disposal_requests_type";');
    await queryInterface.sequelize.query('DROP TYPE IF EXISTS "enum_disposal_requests_status";');
  },
};
