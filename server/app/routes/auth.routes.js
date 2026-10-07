
/*
const express = require('express')
const router = express.Router()
const authRepository = require('../repositories/authRepository')

router.post('/login', authRepository.login)

module.exports = router
*/
const express = require('express');
const {login, logout, me} = require('../repositories/authRepository');
const { requireAuth } = require('../middlewares/authMiddleware');

const router = express.Router();

router.post('/login', login);
router.post('/logout', logout);
router.get('/me', requireAuth, me);

module.exports = router