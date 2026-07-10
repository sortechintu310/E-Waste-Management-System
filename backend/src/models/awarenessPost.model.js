export default (sequelize, DataTypes) => {
  const AwarenessPost = sequelize.define(
    "AwarenessPost",
    {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
      },
      title: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      content: {
        type: DataTypes.TEXT,
        allowNull: true,
      },
      type: {
        type: DataTypes.ENUM("BLOG", "VIDEO", "IMAGE"),
        allowNull: false,
        defaultValue: "BLOG",
      },
      mediaUrl: {
        type: DataTypes.STRING,
        allowNull: true,
      },
      thumbnailUrl: {
        type: DataTypes.STRING,
        allowNull: true,
      },
      isPublished: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: true,
      },
      createdBy: {
        type: DataTypes.UUID,
        allowNull: false,
        references: {
          model: "users",
          key: "id",
        },
      },
    },
    {
      tableName: "awareness_posts",
      timestamps: true,
    }
  );

  AwarenessPost.associate = (db) => {
    AwarenessPost.belongsTo(db.User, { foreignKey: "createdBy", as: "author" });
  };

  return AwarenessPost;
};
