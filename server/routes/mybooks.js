const myBooksRoutes = require('express').Router()
const MyBookController = require('../controllers/MyBookController')

myBooksRoutes.get('/', MyBookController.getMyBooks);
myBooksRoutes.get('/:id', MyBookController.getMyBook);
myBooksRoutes.get('/:id/summary', MyBookController.getMyBookSummary);
myBooksRoutes.post('/:id/add', MyBookController.addMyBook);
myBooksRoutes.patch('/:id/status', MyBookController.updateMyBookStatus);
myBooksRoutes.patch('/:id/notes', MyBookController.updateMyBookNotes);
myBooksRoutes.delete('/:id', MyBookController.deleteMyBook);

module.exports = myBooksRoutes;