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
            total_quantity: quantity,
        });

        res.status(201).send({ message: "New loaned product created successfully", loanedProduct });
        
    } catch (error) {
        res.status(500).send({ message: "ERROR INCREASING LOAN PRODUCT QUATITY: " + error.message });
    }
};

exports.updateUserLoansQuantities = async (req, res) => {
    try {
        const { loanId, updates } = req.body;

        const updatePromises = updates.map(({ productId, quantity }) => {
            return LoanProduct.update(
                { quantity },
                {
                    where: {
                        loan_id: loanId,
                        product_id: productId
                    }
                }
            );
        });

        await Promise.all(updatePromises);

        return res.status(200).json({
            message: 'Loans have been updated successfully!'
        });
    } catch (error) {
        console.error('ERROR UPDATING LOAN: ' + error.message);
        return res.status(500).json({
            message: 'ERROR UPDATING LOAN: ' + error.message
        });
    }
};

