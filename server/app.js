require('dotenv').config()
const express = require('express')
const routes = require('./routes')
const app = express()

const cors = require('cors')
const errorHandler = require('./middlewares/errorHandler')

app.use(express.urlencoded({extended: true}))
app.use(express.json())

// Enable hitting to other external APIs
app.use(cors())

// Routes
app.use('/', routes)

// Error Handler
app.use(errorHandler)

module.exports = app