const Loan = require('../models/loanModel');
const User = require('../models/userModel');
const LoanProduct = require('../models/loanProductModel');
const Product = require('../models/productModel');
const ShelfProduct = require('../models/shelfProductModel');
const Shelf = require('../models/shelfModel');

// Returns true if the logged-in user is an admin
// const isAdminUser = async (userId) => {
//     if (!userId) return false;
//     const currentUser = await User.findByPk(userId);
//     return currentUser?.role === 'admin' || 'root';   // adjust field name if your model differs
// };

exports.createLoan = async (req, res) => {
    try {

        const userId = req.session.userId; //vai re.session.userId
        // Ensure that all required fields are present in the request body
        const {note} = req.body;
        
        if (!userId) {
            return res.status(400).send({ message: "Missing required fields: userId" });
        }

        // Create a new loan entry
        const loan = await Loan.create({
            user_id: userId,
            note: note || null, // Default to null if note is not provided
        });

        // Respond with the created loan information
        res.status(201).send({ message: "New loan created successfully", loan });
    } catch (error) {
        res.status(500).send({ message: "ERROR CREATING LOAN: " + error.message });
    }
};

exports.getMyLoans = async (req, res) => {
    try {
        
        const userId = req.session.userId;

        const result = await User.findOne({
            where: { id: userId },

            include: [{
                model: Loan,
                attributes: ['id', 'started_at', 'note', 'active'],

                include: [{
                    model: LoanProduct,
                    attributes: ['quantity', 'total_quantity'],

                    // Haetaan tuotteen perustiedot.
                    include: [{
                        model: Product,
                        attributes: ['id', 'name'],

                        // Haetaan tuotteen hyllyyn yhdistävän taulun tiedot.
                        include: [{
                            model: ShelfProduct,
                            attributes: ['shelf_id'],

                            // Haetaan varsinaisen hyllyn tiedot.
                            include: [{
                                model: Shelf,
                                attributes: [
                                    'id',
                                    'location',
                                    'shelf_space'
                                ]
                            }]
                        }]
                    }]
                }]
            }],

            // Palautetaan käyttäjästä vain tarvittavat tiedot.
            attributes: ['id', 'username']
        });

        // 1. Tarkistetaan löytyikö käyttäjää ollenkaan
        if (!result) {
            return res.status(404).json({ message: 'User not found.' });
        }

        // 2. Tarkistetaan onko käyttäjällä lainoja (Sequelize nimeää includen usein isolla: result.Loans)
        if (!result.Loans || result.Loans.length === 0) {
            return res.status(200).json([]); // Palautetaan tyhjä lista, jos lainoja ei ole (ei välttämättä virhe)
        }

        // 3. Muotoillaan tulokset
        const loans = result.Loans.map(loan => ({
            userId: result.id,
            userName: result.username,
            loanId: loan.id,
            active: loan.active,
            // Poimitaan tiedot LoanProducts-taulukosta
            productId: loan.LoanProducts?.map(lp => lp.Product?.id) || [],
            productName: loan.LoanProducts?.map(lp => lp.Product?.name) || [],
            amount: loan.LoanProducts?.map(lp => lp.quantity) || [],
            totalQuantity: loan.LoanProducts?.map(lp => lp.total_quantity) || [],

            shelfLocation: loan.LoanProducts?.map(lp => {
                
                const shelf = lp.Product?.ShelfProducts?.[0]?.Shelf;
                return shelf?.location || '-';
            }) || [],

            shelfSpace: loan.LoanProducts?.map(lp => {
                const shelf = lp.Product?.ShelfProducts?.[0]?.Shelf;
                return shelf?.shelf_space || '-';
            }) || [],


            note: loan.note,
            startDate: loan.started_at
        }));

        // 4. Lähetetään vastaus
        return res.status(200).json(loans);

    } catch (error) {
        console.error("ERROR FINDING MY USERS LOANS:", error);
        return res.status(500).json({ message: "ERROR FINDING MY USERS LOANS: " + error.message });
    }
}


exports.getUserLoans = async (req, res) => {
    try {
        const userId = req.params.id;
        
        const result = await User.findOne({
            where: { id: userId },

            include: [{
                model: Loan,
                attributes: ['id', 'started_at', 'note', 'active'],

                include: [{
                    model: LoanProduct,
                    attributes: ['quantity', 'total_quantity'],

                    include: [{
                        model: Product,
                        attributes: ['id', 'name'],

                        include: [{
                            model: ShelfProduct,
                            attributes: ['shelf_id'],

                            include: [{
                                model: Shelf,
                                attributes: ['id', 'location', 'shelf_space']
                            }]
                        }]
                    }]
                }]
            }],

            attributes: ['id', 'username']
        });

        // 1. Tarkistetaan löytyikö käyttäjää ollenkaan
        if (!result) {
            return res.status(404).json({ message: 'User not found.' });
        }

        // 2. Tarkistetaan onko käyttäjällä lainoja (Sequelize nimeää includen usein isolla: result.Loans)
        if (!result.Loans || result.Loans.length === 0) {
            return res.status(200).json([]); // Palautetaan tyhjä lista, jos lainoja ei ole (ei välttämättä virhe)
        }

       // 3. Muotoillaan tulokset
const loans = result.Loans.map(loan => ({
    userId: result.id,
    userName: result.username,
    loanId: loan.id,
    active: loan.active,

    // Poimitaan tiedot LoanProducts-taulukosta
    productId: loan.LoanProducts?.map(lp => lp.Product?.id) || [],
    productName: loan.LoanProducts?.map(lp => lp.Product?.name) || [],
    amount: loan.LoanProducts?.map(lp => lp.quantity) || [],
    totalQuantity: loan.LoanProducts?.map(lp => lp.total_quantity) || [],

    shelfLocation: loan.LoanProducts?.map(lp => {
        const shelf = lp.Product?.ShelfProducts?.[0]?.Shelf;
        return shelf?.location || '-';
    }) || [],

    shelfSpace: loan.LoanProducts?.map(lp => {
        const shelf = lp.Product?.ShelfProducts?.[0]?.Shelf;
        return shelf?.shelf_space || '-';
    }) || [],

    note: loan.note,
    startDate: loan.started_at
}));

// 4. Lähetetään vastaus
return res.status(200).json(loans);

} catch (error) {
    console.error("ERROR FINDING USERS LOANS:", error);
    return res.status(500).json({ message: "ERROR FINDING USERS LOANS: " + error.message });
}
};

exports.getAllLoans = async (req, res) => {
    try {
        const userId = req.session.userId;

        if (!userId) {
            return res.status(401).json({ message: 'Login required.' });
        }

        // if (!(await isAdminUser(userId))) {
        //     return res.status(403).json({ message: 'Admin access required.' });
        // }

        // Same query as getMyLoans, but for every user
        const users = await User.findAll({
            attributes: ['id', 'username'],
            include: [{
                model: Loan,
                attributes: ['id', 'started_at', 'note', 'active'],
                include: [{
                    model: LoanProduct,
                    attributes: ['quantity', 'total_quantity'],
                    include: [{
                        model: Product,
                        attributes: ['id', 'name'],
                        include: [{
                            model: ShelfProduct,
                            attributes: ['shelf_id'],
                            include: [{
                                model: Shelf,
                                attributes: ['id', 'location', 'shelf_space']
                            }]
                        }]
                    }]
                }]
            }]
        });

        const loans = users.flatMap(u =>
            (u.Loans || []).map(loan => ({
                userId: u.id,
                userName: u.username,
                loanId: loan.id,
                active: loan.active,

                productId: loan.LoanProducts?.map(lp => lp.Product?.id) || [],
                productName: loan.LoanProducts?.map(lp => lp.Product?.name) || [],
                amount: loan.LoanProducts?.map(lp => lp.quantity) || [],
                totalQuantity: loan.LoanProducts?.map(lp => lp.total_quantity) || [],

                shelfLocation: loan.LoanProducts?.map(lp =>
                    lp.Product?.ShelfProducts?.[0]?.Shelf?.location || '-'
                ) || [],

                shelfSpace: loan.LoanProducts?.map(lp =>
                    lp.Product?.ShelfProducts?.[0]?.Shelf?.shelf_space || '-'
                ) || [],

                note: loan.note,
                startDate: loan.started_at
            }))
        );

        // Newest first
        loans.sort((a, b) => b.loanId - a.loanId);

        return res.status(200).json(loans);

    } catch (error) {
        console.error("ERROR FINDING ALL LOANS:", error);
        return res.status(500).json({ message: "ERROR FINDING ALL LOANS: " + error.message });
    }
};

exports.updateLoanStatus = async (req, res) => {
try {
const isAdmin = ['admin', 'root'].includes(req.session.role);
const userId = req.session.userId;
const { id } = req.params;
const { active } = req.body;

    if (!userId) {
        return res.status(401).json({
            message: 'Kirjautuminen vaaditaan.'
        });
    }

    if (typeof active !== 'boolean') {
        return res.status(400).json({
            message: 'Virheellinen lainan tila.'
        });
    }

     const loan = await Loan.findOne({
        where: isAdmin ? { id: id } : { id: id, user_id: userId }
    });

    if (!loan) {
        return res.status(404).json({
            message: 'Lainaa ei löytynyt tai sinulla ei ole oikeutta muuttaa sitä.'
        });
    }

    await loan.update({ active: active });

    return res.status(200).json({
        message: 'Lainan tila päivitettiin.',
        loan: {
            id: loan.id,
            active: loan.active
        }
    });

} catch (error) {
    console.error('ERROR UPDATING LOAN STATUS:', error);

    return res.status(500).json({
        message: 'Lainan tilan päivittäminen epäonnistui.'
    });
}

};

exports.updateLoanNote = async (req, res) => {
    try {
        const isAdmin = ['admin', 'root'].includes(req.session.role);
        const userId = req.session.userId;
        const { id } = req.params;
        const { note } = req.body;

        if (!userId) {
            return res.status(401).json({
                message: 'Login required.'
            });
        }

        if (typeof note !== 'string') {
            return res.status(400).json({
                message: 'Invalid note.'
            });
        }

        const trimmedNote = note.trim();

        if (trimmedNote.length > 500) {
            return res.status(400).json({
                message: 'The note is too long (maximum 500 characters).'
            });
        }

        const loan = await Loan.findOne({
            where: isAdmin ? { id: id } : { id: id, user_id: userId }
        });

        if (!loan) {
            return res.status(404).json({
                message: 'Loan not found, or you do not have permission to modify it.'
            });
        }

        // An empty note is stored as null
        await loan.update({ note: trimmedNote || null });

        return res.status(200).json({
            message: 'Loan note updated successfully.',
            loan: {
                id: loan.id,
                note: loan.note
            }
        });

    } catch (error) {
        console.error('ERROR UPDATING LOAN NOTE:', error);

        return res.status(500).json({
            message: 'Failed to update the loan note.'
        });
    }
};
