const UserController = require('../controllers/UserController')

const authRoutes = require('express').Router()

authRoutes.post('/login', UserController.login)
authRoutes.post('/register', UserController.register)
authRoutes.post('/google-login', UserController.googleLogin)

module.exports = authRoutes;