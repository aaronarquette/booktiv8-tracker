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
        type: Sequelize.STRING
      },
      bookDesc: {
        type: Sequelize.STRING
      },
      workId: { // Open Library ID for works, e.g. OL12345W
        allowNull: false,
        type: Sequelize.STRING
      },
      bookId: { // Open Library ID for books, e.g OL8065495M
        allowNull: false,
        type: Sequelize.STRING
      },
      coverId: { // Open Library cover ID, e.g. 1234567
        type: Sequelize.INTEGER
      },
      iaId: { // Internet Archive ID
        type: Sequelize.STRING
      },
      isbn: { // Optional: store ISBN for book searching to Anna's Archive
        type: Sequelize.INTEGER
      },
      availableInIA: { // Whether the book is available in Internet Archive
        type: Sequelize.BOOLEAN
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