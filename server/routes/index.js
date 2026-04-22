const routes = require('express').Router()
const authentication = require('../middlewares/authentication')
const authRoutes = require('./auth')

// Public Routes
routes.use('/auth', authRoutes)


// Authenticated Routes
routes.use(authentication)


module.exports = routes