//import {models} from "../models/index.js"

// const db = require("../models/userModel");
// const User = db.User;
//const Op = db.Sequelize.Op;

// --v tarviiko tätä??? 

const sequelize = require('../models/index');

//const defineUserModel = require('../models/userModel');

//const User = new defineUserModel(sequelize);
const User = require('../models/userModel');
const Loan = require('../models/loanModel');

exports.findAllUsers = async (req, res) => {
   try{
    const data = await User.findAll(); //No findAll() ????
    res.status(200).send(data);
   }catch (error){
      res.status(500).send({message: "ERROR FINDING USERS: " +  error.message});
   }
}

// hae käyttäjien lainat ja palautus päivät
exports.findUsersLoans = async (req, res) => {
   try{
      const userId = req.params.userId;
      const loans = await Loan.findAll({
         where: {user_id: userId},
         attributes: ['id','started_at', 'ended_at'],
         include: [{
            model: User,
            attributes: ['username'],
         }],
      });
      if (loans.length === 0) {
         return res.status(404).send({message: "No loans were found for this user"});
      } else {
         const loanDetails = loans.map(loan => ({
            loanId: loan.id,
            startedAt: loan.started_at,
            endedAt: loan.ended_at,
         }));

         return res.status(200).send(loanDetails);
      }

   }catch(error){
      res.status(500).send({message: "ERROR FINDING USERS LOANS: " + error.message});
   }
}



//const publicAttributes = {exclude: ["id"]};
// module.exports = (db) => {
//     const getAllUsers = async () => {
//         try {
//             const users = await User.findAll();
//             return users ? users.toJSON() : null;

//         }catch (error) {
//             console.error('Error finding all users: ', error)
//             throw error;
//         } 
//     };
// return {
//     getAllUsers
// };

// };


