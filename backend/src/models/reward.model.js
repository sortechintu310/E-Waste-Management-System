export default (sequelize, DataTypes) => {
  const Reward = sequelize.define(
    "Reward",
    {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
      },
      userId: {
        type: DataTypes.UUID,
        allowNull: false,
        references: {
          model: "users",
          key: "id",
        },
      },
      points: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
      type: {
        type: DataTypes.ENUM("EARNED", "REDEEMED"),
        allowNull: false,
      },
      referenceId: {
        type: DataTypes.UUID,
        allowNull: true,
        references: {
          model: "disposal_requests",
          key: "id",
        },
      },
      description: {
        type: DataTypes.STRING,
        allowNull: true,
      },
    },
    {
      tableName: "rewards",
      timestamps: true,
    }
  );

  Reward.associate = (db) => {
    Reward.belongsTo(db.User, { foreignKey: "userId", as: "user" });
    Reward.belongsTo(db.DisposalRequest, { foreignKey: "referenceId", as: "disposalRequest" });
  };

  return Reward;
};
