const searchRoutes = require('express').Router()
const SearchController = require('../controllers/SearchController')

searchRoutes.get('/title', SearchController.searchBookTitle);
searchRoutes.get('/desc/:workId', SearchController.searchBookDesc);
//TODO: implement search by author and subject
// searchRoutes.get('/author', SearchController.searchBookAuthor);
// searchRoutes.get('/subject', SearchController.searchBookSubject);

module.exports = searchRoutes;