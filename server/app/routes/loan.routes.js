// Lainan routesit

const express = require('express');
const {createLoan} = require('../repositories/loanRepository');
const router = express.Router();

router.post('/', createLoan);

module.exports = router;