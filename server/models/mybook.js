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
      validate: {
        notNull: {msg: "Book title is required"},
        notEmpty: {msg: "Book title cannot be empty"},
      },
    },
    bookAuthor: {
      type: DataTypes.STRING,
    },
    bookDesc: {
      type: DataTypes.STRING,
    },
    workId: {
      allowNull: false,
      type: DataTypes.STRING,
      validate: {
        notNull: {msg: "Work ID is required"},
        notEmpty: {msg: "Work ID cannot be empty"},
      },
    },
    bookId: {
      allowNull: false,
      type: DataTypes.STRING,
      validate: {
        notNull: {msg: "Book ID is required"},
        notEmpty: {msg: "Book ID cannot be empty"},
      },
    },
    coverId: DataTypes.INTEGER,
    iaId: DataTypes.STRING,
    isbn: DataTypes.STRING,
    availableInIA: DataTypes.BOOLEAN,
    isReading: {
      defaultValue: true,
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