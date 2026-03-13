// Here in server root enter setup express code
const express = require("express");
const bodyParser = require("body-parser");
const cors = require("cors");
const userRouter = require('./app/routes/user.routes');

const shelfRouter = require('./app/routes/shelf.routes');

const productRouter = require('./app/routes/product.routes');
const categoryRouter = require('./app/routes/category.routes');
const app = express();

var corsOptions = {
  origin: "http://localhost:8081"
};

app.use(cors(corsOptions));

// parse requests of content-type - application/json
app.use(bodyParser.json());

// parse requests of content-type - application/x-www-form-urlencoded
app.use(bodyParser.urlencoded({ extended: true }));

// simple route
app.get("/", (req, res) => {
  res.json({ message: "Welcome to RTiotLabs application." });
});

app.use('/api', userRouter)

app.use('/api', shelfRouter)

//Tämä näkkyy mergessä Riku!!!
//Use product routes
app.use('/api', productRouter)

app.use('/api', categoryRouter)
// set port, listen for requests
const PORT = process.env.PORT || 8080;
app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}.`);
});


  

