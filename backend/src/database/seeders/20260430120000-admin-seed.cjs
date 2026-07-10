"use strict";

const bcrypt = require("bcryptjs");
const crypto = require("crypto");

module.exports = {
  up: async (queryInterface, Sequelize) => {
    const hash = (plain) => bcrypt.hashSync(plain, 10);
    const PASSWORD = "Welcome@123";

    // Create the admin user
    const adminId = crypto.randomUUID();

    const users = [
      {
        id: adminId,
        name: "Admin",
        email: "admin@gmail.com",
        password: hash(PASSWORD),
        role: "ADMIN",
        phone: "9000000001",
        createdAt: new Date(),
        updatedAt: new Date(),
      }
    ];

    await queryInterface.bulkInsert("users", users, {});
  },

  down: async (queryInterface, Sequelize) => {
    // Note: This removes ONLY the admin user seeded above, safely.
    await queryInterface.bulkDelete("users", {
      email: "admin@gmail.com"
    }, {});
  },
};
