export default (sequelize, DataTypes) => {
  const RequestItem = sequelize.define(
    "RequestItem",
    {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
      },
      requestId: {
        type: DataTypes.UUID,
        allowNull: false,
        references: {
          model: "disposal_requests",
          key: "id",
        },
      },
      categoryId: {
        type: DataTypes.UUID,
        allowNull: false,
        references: {
          model: "categories",
          key: "id",
        },
      },
      quantity: {
        type: DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 1,
      },
      approxWeight: {
        type: DataTypes.FLOAT,
        allowNull: true,
      },
    },
    {
      tableName: "request_items",
      timestamps: true,
    }
  );

  RequestItem.associate = (db) => {
    RequestItem.belongsTo(db.DisposalRequest, { foreignKey: "requestId", as: "disposalRequest" });
    RequestItem.belongsTo(db.Category, { foreignKey: "categoryId", as: "category" });
  };

  return RequestItem;
};
