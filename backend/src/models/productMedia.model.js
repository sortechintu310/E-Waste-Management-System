export default (sequelize, DataTypes) => {
  const ProductMedia = sequelize.define(
    "ProductMedia",
    {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
      },
      productId: {
        type: DataTypes.UUID,
        allowNull: false,
        references: { model: "products", key: "id" },
      },
      mediaUrl: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      mediaType: {
        type: DataTypes.ENUM("IMAGE", "VIDEO"),
        allowNull: false,
        defaultValue: "IMAGE",
      },
      sortOrder: {
        type: DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 0,
      },
    },
    {
      tableName: "product_media",
      timestamps: true,
    }
  );

  ProductMedia.associate = (db) => {
    ProductMedia.belongsTo(db.Product, { foreignKey: "productId", as: "product" });
  };

  return ProductMedia;
};
