

<div align="center">
  <a href="https://splitapp-rnjo.onrender.com/">
    <img src="client/public/static/logo.png" alt="Logo" width="80" height="80">
  </a>

  <h2 align="center">SplitApp</h2>

  <p align="center">
    Build with the MERN stack (MongoDB, Express, React and NodeJS).
    <br />
    <a href="https://splitapp-rnjo.onrender.com/">View Demo</a>
  </p>
</div>

![SplitApp](Screenshots/dashboard-main-transparent.png)

## MERN Stack Group Expense Splitting Application

  * [Introduction](#introduction)
  * [Key Features](#key-features)
  * [Technologies used](#technologies-used)
      - [Frontend](#frontend)
      - [Backend](#backend)
      - [Database](#database)
  * [Configuration and Setup](#configuration-and-setup)
  * [License](#license)


## Introduction
SplitApp is a full-stack group expense splitting application built with the MERN stack. Track shared expenses, balances, settlements, and spending analytics across your groups. The app is maintained by Mohit Singal.

![Features](Screenshots/combined-screenshot.png)

## Key Features
- Create user groups and track group expense 
- Keep track of shared expenses and settle your corresponding balances in a convenient and personalized way. 
- Get Analytical graphs to understand your expenditure trend 
- Multiple user registration.
- JWT authentication and email verification
- Stripe Connect settlements and SMTP email notifications


## Technologies used
This project was created using the following technologies.

#### Frontend

- React JS
- Redux (for managing and centralizing application state)
- Axios (for making api calls)
- Material UI (for User Interface)
- Chart.js (To display various analytics graphs)
- React-chartjs-2  
- Gravitar (for user profile picture)

#### Backend

- Express
- Mongoose
- JWT (For authentication)
- bcryptjs (for data encryption)
- Stripe Connect
- Nodemailer (SMTP email delivery)

#### Database
MongoDB (MongoDB Atlas)

## Configuration and Setup
To run this project locally, open the project directory in your editor and install the backend and client dependencies.
Use Node.js 20 or newer for the backend and integration dependencies.
- Open the project in your prefered code editor.
- Go to terminal -> New terminal (If you are using VS code)
- Split your terminal into two (run the client on one terminal and the server on the other terminal)

In the first terminal - Setup Clinet 

```
$ cd client
$ npm install (to install client-side dependencies)
$ npm start (to start the client)
```

For backend setup, copy `.env.example` to `.env` in the repository root and fill in the values:

```
PORT=3001
MONGODB_URI=<your MongoDB connection string>
ACCESS_TOKEN_SECRET=<a long random secret>
APP_BASE_URL=http://localhost:3000
SMTP_HOST=<your SMTP host>
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=<your SMTP username>
SMTP_PASSWORD=<your SMTP password>
SMTP_FROM=<verified sender address>
STRIPE_SECRET_KEY=<Stripe test secret key>
STRIPE_WEBHOOK_SECRET=<Stripe webhook signing secret>
STRIPE_ACCOUNT_COUNTRY=<two-letter country code>
```

Use an Atlas database user and allow-list your development IP address for MongoDB access. Use a test-mode Stripe key while developing. Set `STRIPE_ACCOUNT_COUNTRY` to the country where your Stripe platform is registered. Enable Stripe Connect and configure the webhook endpoint as `/api/payments/v1/webhook`; listen locally with the Stripe CLI forwarding to `http://localhost:3001/api/payments/v1/webhook`. The app uses `APP_BASE_URL` for email, onboarding, and Checkout return links. Each settlement recipient must complete Stripe payout onboarding from their profile before they can receive a payment. These destination charges have no application fee; the platform account is responsible for Stripe processing fees and disputes.

Set the SMTP variables to credentials from your mail provider. Do not commit `.env` or paste its values into chats or issue reports. Generate a random token secret with:

```
node -e "console.log(require('crypto').randomBytes(256).toString('base64'));"
```

In the second terminal (*in the project root directory (back-end))

```
$ npm install (to install server-side dependencies)
& npm start (to start the server)
```

## License

This project is MIT licensed.

Copyright 2022 Sunny G Vaikathuparampan

Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.
# split_appp
