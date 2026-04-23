const routes = require('express').Router()
const authentication = require('../middlewares/authentication')
const authRoutes = require('./auth')
const searchRoutes = require('./search')
const myBooksRoutes = require('./mybooks')

// Public Routes
routes.use('/auth', authRoutes)


// Authenticated Routes
routes.use(authentication)
routes.use('/search', searchRoutes)
routes.use('/mybooks/', myBooksRoutes)


module.exports = routes;