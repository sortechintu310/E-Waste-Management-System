export default (sequelize, DataTypes) => {
  const DisposalRequest = sequelize.define(
    "DisposalRequest",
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
      facilityId: {
        type: DataTypes.UUID,
        allowNull: false,
        references: {
          model: "facilities",
          key: "id",
        },
      },
      type: {
        type: DataTypes.ENUM("DROP_OFF", "PICKUP"),
        allowNull: false,
      },
      status: {
        type: DataTypes.ENUM(
          "PENDING",
          "PICKUP_SCHEDULED",
          "PICKED_UP",
          "REACHED_FACILITY",
          "RECYCLED",
          "COMPLETED",
          "REJECTED"
        ),
        allowNull: false,
        defaultValue: "PENDING",
      },
      scheduledDate: {
        type: DataTypes.DATEONLY,
        allowNull: true,
      },
      address: {
        type: DataTypes.TEXT,
        allowNull: true,
      },
      notes: {
        type: DataTypes.TEXT,
        allowNull: true,
      },
    },
    {
      tableName: "disposal_requests",
      timestamps: true,
    }
  );

  DisposalRequest.associate = (db) => {
    DisposalRequest.belongsTo(db.User, { foreignKey: "userId", as: "user" });
    DisposalRequest.belongsTo(db.Facility, { foreignKey: "facilityId", as: "facility" });
    DisposalRequest.hasMany(db.RequestItem, { foreignKey: "requestId", as: "items" });
    DisposalRequest.hasMany(db.Reward, { foreignKey: "referenceId", as: "rewards" });
  };

  return DisposalRequest;
};
