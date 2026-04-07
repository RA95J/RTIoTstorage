// Lainan routesit

const express = require('express');
const {createLoan, getUserLoans} = require('../repositories/loanRepository');
const router = express.Router();

router.get('/:id', getUserLoans)

router.post('/', createLoan);

module.exports = router;