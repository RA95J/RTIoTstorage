# Fullstack project for Iot-device storage management using Vue, Express, Node.js and MySQL.

## REST API that uses database and userinterface that is operated by admin and users + its working in Docker.

This project is part of intership project and we need to make MySQL-database which communicates through REST API that is made with Node.js with GUI made with Vue.js. Server-side logic is handled with Express. The goal of the project is to make fullstack IoT-device storage management system with ability to loan devices.

* In here write project phases

## How to install this project

Here is a sort version how to start this project.

1. Clone this project from Azure DevOps
2. Go to commandline, enter cd server
3. Enter to the CLI: npm install express mysql2 body-parser cors express-session bcrypt nodemailer express-rate-limit
4. Enter to the CLI: npm install -g nodemon
5. Enter to the CLI at root (IoT-varastonhallinta/): npm i zog
6. Enter to the CLI: at root (IoT-varastonhallinta/): npm install vee-validate @vee-validate/zod --legacy-peer-deps
7. Enter to the CLI: nodemon server.js
8. Go to client side: cd client , then enter: npm run dev