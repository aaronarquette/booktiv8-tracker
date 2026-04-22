'use strict';
/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('MyBooks', {
      id: {
        allowNull: false,
        autoIncrement: true,
        primaryKey: true,
        type: Sequelize.INTEGER
      },
      UserId: {
        allowNull: false,
        type: Sequelize.INTEGER
      },
      ChatId: {
        type: Sequelize.INTEGER
      },
      bookTitle: {
        allowNull: false,
        type: Sequelize.STRING
      },
      bookAuthor: {
        allowNull: false,
        type: Sequelize.STRING
      },
      bookDesc: {
        type: Sequelize.STRING
      },
      olid: {
        allowNull: false,
        type: Sequelize.STRING
      },
      isReading: {
        default: true,
        type: Sequelize.BOOLEAN
      },
      notes: {
        type: Sequelize.STRING
      },
      createdAt: {
        allowNull: false,
        type: Sequelize.DATE
      },
      updatedAt: {
        allowNull: false,
        type: Sequelize.DATE
      }
    });
  },
  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('MyBooks');
  }
};