if (process.env.NODE_ENV !== 'production') require('dotenv').config();
const express = require('express')
const routes = require('./routes')
const app = express()

const cors = require('cors')
const errorHandler = require('./middlewares/errorHandler')

// Enable hitting to other external APIs
app.use(cors())

app.use(express.urlencoded({extended: true}))
app.use(express.json())

// Routes
app.use('/', routes)

// Error Handler
app.use(errorHandler)

module.exports = app