'use strict';
const {
  Model
} = require('sequelize');

const { hashPassword } = require('../helpers/bcrypt');

module.exports = (sequelize, DataTypes) => {
  class User extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      // define association here
      User.hasMany(models.MyBook, { foreignKey: 'UserId' });
    }
  }
  User.init({
    username: {
      allowNull: false,
      type: DataTypes.STRING,
      validate: {
        notNull: {msg: "Username is required"},
        notEmpty: {msg: "Username cannot be empty"},
        //TODO: Add more username validation (e.g. no special characters, length requirements)
      },
    },
    email: {
      allowNull: false,
      unique: {msg: "Email address already in use"},
      type: DataTypes.STRING,
      validate: {
        notNull: {msg: "Email is required"},
        notEmpty: {msg: "Email cannot be empty"},
        isEmail: {msg: "Must be a valid email address"},
      },
    },
    password: {
      allowNull: false,
      type: DataTypes.STRING,
      validate: {
        notNull: {msg: "Password is required"},
        notEmpty: {msg: "Password cannot be empty"},
        len: {args: [6], msg: "Password must be at least 6 characters"},
        //TODO: Add more password complexity requirements (e.g. uppercase, number, special character)
      },
    },
    isOAuth: {
      defaultValue: false,
      type: DataTypes.BOOLEAN,
    },
  }, {
    sequelize,
    hooks: {
      beforeCreate: async (user) => {
        user.password = await hashPassword(user.password)
      }
    },
    modelName: 'User',
  });
  return User;
};