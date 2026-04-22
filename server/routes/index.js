const routes = require('express').Router()
const authRoutes = require('./auth')

// Public Routes
routes.use('/auth', authRoutes)

module.exports = routes