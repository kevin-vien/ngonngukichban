const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const defineModels = () => {
  const User = sequelize.define('User', {
    user_id: { type: DataTypes.INTEGER.UNSIGNED, autoIncrement: true, primaryKey: true },
    name: { type: DataTypes.STRING(100), allowNull: false },
    email: { type: DataTypes.STRING(120), allowNull: false, unique: true },
    password: { type: DataTypes.STRING(255), allowNull: false },
    phone: { type: DataTypes.STRING(20) },
    address: { type: DataTypes.STRING(255) },
    role: { type: DataTypes.ENUM('user', 'admin'), allowNull: false, defaultValue: 'user' },
    // store favorite product ids as JSON array string, e.g. "[1,2,3]"
    favourite_product: { type: DataTypes.TEXT }
  }, { tableName: 'users' });

  const Category = sequelize.define('Category', {
    category_id: { type: DataTypes.INTEGER.UNSIGNED, autoIncrement: true, primaryKey: true },
    name: { type: DataTypes.STRING(100), allowNull: false },
    description: { type: DataTypes.TEXT }
  }, { tableName: 'categories' });

  const Product = sequelize.define('Product', {
    product_id: { type: DataTypes.INTEGER.UNSIGNED, autoIncrement: true, primaryKey: true },
    name: { type: DataTypes.STRING(150), allowNull: false },
    description: { type: DataTypes.TEXT },
    price: { type: DataTypes.DECIMAL(12,2), allowNull: false },
    sale_price: { type: DataTypes.DECIMAL(12,2) }, // Giá khuyến mãi
    stock: { type: DataTypes.INTEGER.UNSIGNED, defaultValue: 0 },
    brand: { type: DataTypes.STRING(100) },
    ram: { type: DataTypes.STRING(20) },
    storage: { type: DataTypes.STRING(50) },
    image_url: { type: DataTypes.STRING(255) },
    category_id: { type: DataTypes.INTEGER.UNSIGNED },
    is_promotion: { type: DataTypes.BOOLEAN, defaultValue: false }, // Sản phẩm khuyến mãi
    is_new: { type: DataTypes.BOOLEAN, defaultValue: false } // Sản phẩm mới
  }, { tableName: 'products', timestamps: true }); // timestamps: true để tự động có createdAt, updatedAt

  const Order = sequelize.define('Order', {
    order_id: { type: DataTypes.INTEGER.UNSIGNED, autoIncrement: true, primaryKey: true },
    user_id: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false },
    total_price: { type: DataTypes.DECIMAL(12,2), allowNull: false },
    payment_method: { type: DataTypes.ENUM('COD', 'ONLINE'), allowNull: false },
    status: { type: DataTypes.ENUM('pending', 'shipped', 'done', 'cancel'), defaultValue: 'pending' }
  }, { tableName: 'orders' });

  const OrderDetail = sequelize.define('OrderDetail', {
    order_detail_id: { type: DataTypes.INTEGER.UNSIGNED, autoIncrement: true, primaryKey: true },
    order_id: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false },
    product_id: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false },
    quantity: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false },
    price: { type: DataTypes.DECIMAL(12,2), allowNull: false }
  }, { tableName: 'order_details' });

  const Review = sequelize.define('Review', {
    review_id: { type: DataTypes.INTEGER.UNSIGNED, autoIncrement: true, primaryKey: true },
    product_id: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false },
    user_id: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false },
    rating: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false },
    comment: { type: DataTypes.TEXT }
  }, { tableName: 'reviews' });

  const Banner = sequelize.define('Banner', {
    banner_id: { type: DataTypes.INTEGER.UNSIGNED, autoIncrement: true, primaryKey: true },
    title: { type: DataTypes.STRING(150) },
    image_url: { type: DataTypes.STRING(255) },
    link: { type: DataTypes.STRING(255) }
  }, { tableName: 'banners' });

  // Associations
  Category.hasMany(Product, { foreignKey: 'category_id' });
  Product.belongsTo(Category, { foreignKey: 'category_id' });

  User.hasMany(Order, { foreignKey: 'user_id' });
  Order.belongsTo(User, { foreignKey: 'user_id' });

  Order.hasMany(OrderDetail, { foreignKey: 'order_id' });
  OrderDetail.belongsTo(Order, { foreignKey: 'order_id' });

  Product.hasMany(OrderDetail, { foreignKey: 'product_id' });
  OrderDetail.belongsTo(Product, { foreignKey: 'product_id' });

  Product.hasMany(Review, { foreignKey: 'product_id' });
  Review.belongsTo(Product, { foreignKey: 'product_id' });

  User.hasMany(Review, { foreignKey: 'user_id' });
  Review.belongsTo(User, { foreignKey: 'user_id' });

  return { sequelize, User, Category, Product, Order, OrderDetail, Review, Banner };
};

module.exports = { defineModels };


