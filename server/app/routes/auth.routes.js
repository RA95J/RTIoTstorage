const express = require('express')
const router = express.Router()
const authRepository = require('../repositories/authRepository')

router.post('/login', authRepository.login)

module.exports = router