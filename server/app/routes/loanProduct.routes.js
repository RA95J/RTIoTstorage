// Lainan tuote routesit

const express = require('express');
const {addLoanProduct} = require('../repositories/loanProductRepository');
const router = express.Router();

router.post('/', addLoanProduct);

module.exports = router;