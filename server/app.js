require('dotenv').config
const express = require('express')
const app = express()

const cors = require('cors')

app.use(express.urlencoded({extended: true}))
app.use(express.json())

// Enable hitting to other external APIs
app.use(cors())

// Routes

module.exports = app