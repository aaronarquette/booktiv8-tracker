'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class MyBook extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      // define association here
      MyBook.belongsTo(models.User, { foreignKey: 'UserId' });
    }
  }
  MyBook.init({
    UserId: {
      allowNull: false,
      type: DataTypes.INTEGER,
    },
    ChatId: DataTypes.INTEGER,
    bookTitle: {
      allowNull: false,
      type: DataTypes.INTEGER,
    },
    bookAuthor: {
      allowNull: false,
      type: DataTypes.STRING,
    },
    bookDesc: {
      type: DataTypes.STRING,
    },
    olid: {
      allowNull: false,
      type: DataTypes.STRING,
    },
    isReading: {
      allowNull: false,
      type: DataTypes.BOOLEAN,
    },
    notes: {
      type: DataTypes.STRING,
    }
  }, {
    sequelize,
    modelName: 'MyBook',
  });
  return MyBook;
};