// Let's create a way to add products to the loan

const LoanProduct= require('../models/loanProductModel');

exports.addLoanProduct= async (req, res) => {
    try {
        const {loanId, productId, quantity} = req.body;

        if (!loanId || !productId || !quantity) {
            return res.status(400).send({ message: "Missing required fields: loanId, productId and quantity" });
        }

        const loanedProduct = await LoanProduct.create({
            loan_id : loanId,
            product_id : productId,
            quantity : quantity,
        });

        res.status(201).send({ message: "New loaned product created successfully", loanedProduct });
        
    } catch (error) {
        res.status(500).send({ message: "ERROR INCREASING LOAN PRODUCT QUATITY: " + error.message });
    }
};