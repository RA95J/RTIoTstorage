const sequelize = require('../models/index');
const {hashPassword, isValidPassword} = require('../utils/password');
const {issueAndSendToken} = require('../utils/resetTokens');
const User = require('../models/userModel');
const Loan = require('../models/loanModel');
const ALLOWED_ROLES = ['user', 'admin', 'root'];
const crypto = require('crypto')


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
};


exports.createUser = async (req, res) => {
  try {
    const { username, email, role } = req.body;

    if (!username || !email ) {
      return res.status(400).json({ message: 'Username and email are required' });
    }
    // if (!isValidPassword(password)) {
    //   return res.status(400).json({ message: 'Password must be 8-72 characters' });
    // }

    const user = await User.create({
      username: String(username).trim(),
      email: String(email).trim().toLowerCase(),
      // Random value nobody knows, so the account can't be logged into
      // until the user sets a real password through the emailed link
      password_hash: await hashPassword(crypto.randomBytes(32).toString('hex')),
      role: role || 'user',
    })

    res.status(201).json({
    message: 'User created, invitation email is being sent',
    user: { id: user.id, username: user.username, email: user.email, role: user.role },
  })

  // after responding, fire and log failures
  issueAndSendToken(user, 48 * 60 * 60 * 1000)
    .catch((err) => console.error('INVITE EMAIL ERROR:', err))

    // res.status(201).json({
    //   message: 'User created',
    //   user: { id: user.id, username: user.username, email: user.email, role: user.role },
    // })
 /*
    let emailSent = true
    try {
      await issueAndSendToken(user, 24 * 60 * 60 * 1000) // invite valid for 24h
    } catch (err) {
      emailSent = false
      console.error('INVITE EMAIL ERROR:', err)
    }

    res.status(201).json({
      message: emailSent
        ? 'User created, invitation email sent'
        : 'User created, but the email could not be sent',
      user: { id: user.id, username: user.username, email: user.email, role: user.role },
    })
*/
  } catch (error) {
    if (error.name === 'SequelizeUniqueConstraintError') {
      return res.status(409).json({ message: 'Username or email already exists' });
    }
    console.error('CREATE USER ERROR:', error);
    res.status(500).json({ message: 'Creating user failed' });
  }
};

exports.updateUser = async (req, res) => {
  try {
    const id = req.params.id
    const { username, email, role, password } = req.body

    const user = await User.findByPk(id)
    if (!user) {
      return res.status(404).json({ message: 'User not found :D' });
    }

    if (username !== undefined) {
      const name = String(username).trim()
      if (!name) return res.status(400).json({ message: 'Username cannot be empty' });
      user.username = name
    }

    if (typeof username !== 'string') {
      return res.status(400).json({message: 'User name must be a string'});
    }

    if (email !== undefined) {
      const mail = String(email).trim().toLowerCase()
      if (!mail) return res.status(400).json({ message: 'Email cannot be empty' });
      user.email = mail
    }

    if (typeof email !== 'string' || !email.includes('@')) {
      return res.status(400).json({message: 'Email must be a string and include @-mark'});
    }

    if (role !== undefined) {
      if (!ALLOWED_ROLES.includes(role)) {
        return res.status(400).json({ message: 'Invalid role' })
      }
      user.role = role
    }

    if (password) {
      if (!isValidPassword(password)) {
        return res.status(400).json({ message: 'Password must be 8-72 characters' })
      }
      user.password_hash = await hashPassword(password)
    }

    await user.save()
    
    res.status(200).json({
      message: 'User updated',
      user: { id: user.id, username: user.username, email: user.email, role: user.role },
    })
  } catch (error) {
    res.status(500).json({ message: 'ERROR UPDATING USER: ' + error.message });
  }
};

exports.deleteUser = async (req, res) => {
  try {
    const id = req.params.id;
    const user = await User.findByPk(id);

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    await user.destroy();
    res.status(200).json({ message: 'User deleted' });
  } catch (error) {
    if (error.name === 'SequelizeForeignKeyConstraintError') {
      return res.status(400).json({ 
        message: 'User cannot be deleted because they have loans.' 
      
      });
    }

    console.error('Error deleting user:', error);
    res.status(500).json({ message: 'Failed to delete user.' });
  }
};



