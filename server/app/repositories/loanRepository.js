// Luo laina ostoskärryssä ei laina kärryssä


// const Loan = require('../models/loanModel');

// exports.createLoan = async (req, res) => {
//     try{
//         const loan = await Loan.create({
//             ended_at: req.body.ended,
//             user_id: req.body.userId,
//             note: req.body.note,
//         });
//         res.status(200).send({message: "New loan created successfully: " + loan})

//     }catch(error) {
//         res.status(500).send({message: "ERROR CREATING LOANS: " +  error.message});
//     }
// }

const Loan = require('../models/loanModel');

exports.createLoan = async (req, res) => {
    try {
        // Ensure that all required fields are present in the request body
        const { ended, userId, note } = req.body;
        
        if (!ended || !userId) {
            return res.status(400).send({ message: "Missing required fields: ended and userId" });
        }

        // Create a new loan entry
        const loan = await Loan.create({
            ended_at: ended,
            user_id: userId,
            note: note || null, // Default to null if note is not provided
        });

        // Respond with the created loan information
        res.status(201).send({ message: "New loan created successfully", loan });
    } catch (error) {
        res.status(500).send({ message: "ERROR CREATING LOAN: " + error.message });
    }
};

