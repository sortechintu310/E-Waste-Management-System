export default (sequelize, DataTypes) => {
  const Product = sequelize.define(
    "Product",
    {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
      },
      name: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      description: {
        type: DataTypes.TEXT,
        allowNull: true,
      },
      price: {
        type: DataTypes.DECIMAL(10, 2),
        allowNull: false,
      },
      pointsPrice: {
        type: DataTypes.INTEGER,
        allowNull: true,
        comment: "Price in reward points (if null, calculated as price * 10)",
      },
      category: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      stock: {
        type: DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 1,
      },
      condition: {
        type: DataTypes.ENUM("LIKE_NEW", "GOOD", "FAIR", "REFURBISHED"),
        allowNull: false,
        defaultValue: "GOOD",
      },
      isAvailable: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: true,
      },
      createdBy: {
        type: DataTypes.UUID,
        allowNull: false,
        references: { model: "users", key: "id" },
      },
    },
    {
      tableName: "products",
      timestamps: true,
    }
  );

  Product.associate = (db) => {
    Product.belongsTo(db.User, { foreignKey: "createdBy", as: "seller" });
    Product.hasMany(db.ProductMedia, { foreignKey: "productId", as: "media" });
    Product.hasMany(db.Order, { foreignKey: "productId", as: "orders" });
    Product.hasMany(db.Review, { foreignKey: "productId", as: "reviews" });
  };

  return Product;
};
