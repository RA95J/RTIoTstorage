const User = require('../models/userModel')

// otetaan bcrypti myöhemmin käyttöön, mutta nyt tehdään yksinkertaisesti vertailu suoraan tietokannan hash-kenttään
// const bcrypt = require('bcrypt')

exports.login = async (req, res) => {
  try {
    const { username, password } = req.body

    if (!username || !password) {
      return res.status(400).json({
        message: 'Username and password are required'
      })
    }

    const user = await User.findOne({
      where: { username }
    })

    if (!user) {
      return res.status(401).json({
        message: 'Invalid username or password'
      })
    }

    // Vertaa suoraan tietokannan hash-kenttään, mutta myöhemmin käytetään bcryptiä
    const passwordMatches = password === user.password_hash

    // const passwordMatches = await bcrypt.compare(password, user.password_hash)

    if (!passwordMatches) {
      return res.status(401).json({
        message: 'Invalid username or password'
      })
    }

    return res.status(200).json({
      message: 'Login successful',
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
        role: user.role
      }
    })
  } catch (error) {
    console.error('LOGIN ERROR:', error)

    return res.status(500).json({
      message: 'Login failed: ' + error.message
    })
  }
}