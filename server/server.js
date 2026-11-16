// // Here in server root enter setup express code
// const express = require("express");
// const bodyParser = require("body-parser");
// const cors = require("cors");
// const userRouter = require('./app/routes/user.routes');

// const shelfRouter = require('./app/routes/shelf.routes');

// const productRouter = require('./app/routes/product.routes');

// const app = express();

// var corsOptions = {
//   origin: "http://localhost:8081"
// };

// app.use(cors(corsOptions));

// // parse requests of content-type - application/json
// app.use(bodyParser.json());

// // parse requests of content-type - application/x-www-form-urlencoded
// app.use(bodyParser.urlencoded({ extended: true }));

// //const db = require("./app/models");

// // db.sequelize.sync()
// //   .then(()=>{
// //     console.log("SYNCHED DB.");
// //   })
// //   .catch((error)=>{
// //     console.log("FAILED TO SYNC DB: " + error.message);
// //   });



// // simple route
// app.get("/", (req, res) => {
//   res.json({ message: "Welcome to RTiotLabs application." });
// });

// const sequelize = require('./app/models/index');
// const PORT = 8080;
// async function start() {
//   try {
//     await sequelize.authenticate();
//     console.log("DB connection OK");

//     await sequelize.sync();

//     app.listen(PORT, () => {
//       console.log(`Server running on port: ${PORT}`);
//     });
//   } catch (err) {
//     console.error(err);
//   }
// }



// app.use('/api', userRouter);

// app.use('/api', shelfRouter);


// //Use product routes
// app.use('/api', productRouter);

// start();
/*/*
const express = require("express");
//const session = require('express-session')
const bodyParser = require("body-parser");
const cors = require("cors");


const userRouter = require('./app/routes/user.routes');
const authRouter = require('./app/routes/auth.routes');
const shelfRouter = require('./app/routes/shelf.routes');
const productRouter = require('./app/routes/product.routes');
const shelfProductRouter = require('./app/routes/shelfProduct.routes');


const categoryRouter = require('./app/routes/category.routes');
const loanRouter = require('./app/routes/loan.routes');

const loanProductRouter = require('./app/routes/loanProduct.routes');

const sequelize = require('./app/models/index');

require('./app/models/associations'); // Ensure associations are set up

require('dotenv').config();
const session = require('express-session')
const MySQLStore = require('express-mysql-session')(session)

const app = express();
const PORT = process.env.PORT || 8080;

// CORS setup
var corsOptions = {
  origin: "http://localhost:8081",
  credentials: true,
};
app.use(cors(corsOptions));

app.use(session({
  name: 'sid',
  secret: process.env.SESSION_SECRET,
  store: new MySQLStore({}, pool),
  resave: false,
  saveUninitialized: false,
  rolling: true,                        // sliding expiration
  cookie: {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',                    // see question below
    maxAge: 1000 * 60 * 60 * 24,   // 1 day
  },
}));





// Middleware
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// app.use('api/admin', require())
// app.use('api/profile')
app.use('/api', require('./routes/auth'));
// Simple route
app.get("/", (req, res) => {
  res.json({ message: "Welcome to RTiotLabs application." });
});

// Router setup
app.use('/api/users', userRouter);
app.use('/api/auth', authRouter);
app.use('/api/shelves', shelfRouter);
app.use('/api/products', productRouter);
app.use('/api/shelfproducts', shelfProductRouter);

app.use('/api/categories', categoryRouter);
//app.use('/api', userRouter);
//Loan routes kokeilu:
app.use('/api/loan', loanRouter);
// loanproduct kokeilu:
app.use('/api/loanproduct', loanProductRouter);

async function start() {
  try {
    await sequelize.authenticate();
    console.log("DB connection OK");
    await sequelize.sync();
    app.listen(PORT, (err) => {
      if (err) {
        console.error("Failed to start server: ", err);
      } else {
        console.log(`Server running on port: ${PORT}`);
      }
    });
  } catch (err) {
    console.error("Error starting application:", err);
  }
}

start();
*/

require('dotenv').config();   // FIRST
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
  origin: "http://localhost:8081",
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



  

