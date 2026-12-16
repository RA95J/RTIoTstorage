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

Server directory – server/.env

Create a .env file inside the server directory:

DB_HOST=localhost
DB_USER=iot_user
DB_PASSWORD=
DB_NAME=iot_varasto
PORT=8080
SESSION_SECRET=
GMAIL_USER=
GMAIL_APP_PASSWORD=
APP_URL=http://localhost:5173

# Application Setup Guide

## 1. Install Docker

Make sure Docker and Docker Compose are installed on your machine.

Installation instructions: https://docs.docker.com/engine/install/

## 2. Create the .env file

Copy the `.env.example` file and rename the copy to `.env`. Place it in the project root directory, next to `compose.dev.yaml`.

Fill in the following environment variables:

```dotenv
DB_PASSWORD=
MYSQL_ROOT_PASSWORD=
SESSION_SECRET=
GMAIL_USER=
GMAIL_APP_PASSWORD=
APP_URL=http://localhost:5173
```

- **DB_PASSWORD:** Create a strong database password.
- **MYSQL_ROOT_PASSWORD:** Create a strong MySQL administrator password.
- **SESSION_SECRET:** Create a long, random secret string.
- **GMAIL_USER:** Gmail address used for sending emails.
- **GMAIL_APP_PASSWORD:** Google App Password for the Gmail account.
- **APP_URL:** Application address. Leave unchanged for local use.

Never commit the `.env` file to Git.

## 3. Start the application

Open a terminal in the project root directory and run:

```bash
docker compose -f compose.dev.yaml up --build -d
```

Check that all containers are running:

```bash
docker compose -f compose.dev.yaml ps
```

Open the application in your browser:

http://localhost:5173

## 4. Create the root user

If the database is new, run the following commands in a Bash terminal. Replace the example email address with your own.

```bash
export ROOT_USERNAME=root
export ROOT_EMAIL=your@email.com
read -r -s -p "Root password: " ROOT_PASSWORD
echo
export ROOT_PASSWORD
```

Create the root user:

```bash
docker compose -f compose.dev.yaml run --rm --no-deps -e ROOT_USERNAME -e ROOT_EMAIL -e ROOT_PASSWORD backend node scripts/createRoot.js
```

Clear the temporary credentials:

```bash
unset ROOT_USERNAME ROOT_EMAIL ROOT_PASSWORD
```

You can now log in and create additional users through the application.

## 5. Start and stop the application

Start:

```bash
docker compose -f compose.dev.yaml up -d
```

Stop:

```bash
docker compose -f compose.dev.yaml down
```

Database data is preserved when stopping the application.

**Important:** Do not use `down -v`, as it deletes the database data.
