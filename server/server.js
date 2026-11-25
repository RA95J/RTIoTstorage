require('dotenv').config();
const dbConfig =require('./app/config/db.config');
const express = require("express");
const cors = require("cors");
const session = require('express-session');
const MySQLStore = require('express-mysql-session')(session);

const sequelize = require('./app/models/index');
require('./app/models/associations');

const userRouter = require('./app/routes/user.routes');
const authRouter = require('./app/routes/auth.routes');
const shelfRouter = require('./app/routes/shelf.routes');
const productRouter = require('./app/routes/product.routes');
const shelfProductRouter = require('./app/routes/shelfProduct.routes');
const categoryRouter = require('./app/routes/category.routes');
const loanRouter = require('./app/routes/loan.routes');
const loanProductRouter = require('./app/routes/loanProduct.routes');
const PasswordResetToken = require('./app/models/passwordResetToken');

const app = express();
const PORT = process.env.PORT || 8080;

app.use(cors({
  origin: process.env.FRONTEND_URL || "http://localhost:5173",
  credentials: true,
}));

const sessionStore = new MySQLStore({
  ...dbConfig,
  clearExpired: false,
  expiration: 1000 * 60 * 60 * 24 * 365,
});

app.use(session({
  name: 'sid',
  secret: process.env.SESSION_SECRET,
  store: sessionStore,
  resave: false,
  saveUninitialized: false,
  rolling: true,
  cookie: {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: 1000 * 60 * 60 * 24 * 365,     // ~1 year, or keep 1 day while testing
  },
}));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.get("/", (req, res) => {
  res.json({ message: "Welcome to RTiotLabs application." });
});

app.use('/api/auth', authRouter);   // /api/auth/login, /logout, /me
app.use('/api/users', userRouter);
app.use('/api/shelves', shelfRouter);
app.use('/api/products', productRouter);
app.use('/api/shelfproducts', shelfProductRouter);
app.use('/api/categories', categoryRouter);
app.use('/api/loan', loanRouter);
app.use('/api/loanproduct', loanProductRouter);

async function start() {
  try {
    await sequelize.authenticate();
    console.log("DB connection OK");
    await sequelize.sync();
    app.listen(PORT, () => console.log(`Server running on port: ${PORT}`));
  } catch (err) {
    console.error("Error starting application:", err);
  }
}

start();



  

