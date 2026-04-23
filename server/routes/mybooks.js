const myBooksRoutes = require('express').Router()
const MyBookController = require('../controllers/MyBookController')

myBooksRoutes.get('/', MyBookController.getMyBooks);
myBooksRoutes.get('/:olid', MyBookController.getMyBook);
myBooksRoutes.post('/:olid/add', MyBookController.addMyBook);
myBooksRoutes.patch('/:olid/status', MyBookController.updateMyBookStatus);
myBooksRoutes.patch('/:olid/desc', MyBookController.updateMyBookDesc);
myBooksRoutes.delete('/:olid', MyBookController.deleteMyBook);

module.exports = myBooksRoutes;