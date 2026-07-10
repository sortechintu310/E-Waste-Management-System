"use strict";
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable("awareness_posts", {
      id: { type: Sequelize.UUID, defaultValue: Sequelize.UUIDV4, primaryKey: true, allowNull: false },
      title: { type: Sequelize.STRING, allowNull: false },
      content: { type: Sequelize.TEXT, allowNull: true },
      type: { type: Sequelize.ENUM("BLOG", "VIDEO", "IMAGE"), allowNull: false, defaultValue: "BLOG" },
      mediaUrl: { type: Sequelize.STRING, allowNull: true },
      thumbnailUrl: { type: Sequelize.STRING, allowNull: true },
      isPublished: { type: Sequelize.BOOLEAN, allowNull: false, defaultValue: true },
      createdBy: { type: Sequelize.UUID, allowNull: false, references: { model: "users", key: "id" }, onUpdate: "CASCADE", onDelete: "CASCADE" },
      createdAt: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.literal("NOW()") },
      updatedAt: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.literal("NOW()") },
    });
  },
  async down(queryInterface) {
    await queryInterface.dropTable("awareness_posts");
    await queryInterface.sequelize.query('DROP TYPE IF EXISTS "enum_awareness_posts_type";');
  },
};
