import { Typography } from "@mui/material"
import { Container } from "@mui/system"
import Copyright from "./Copyright"

const About = () => {
  return (
    <>
<Container maxWidth='md' sx={{
            bgcolor: 'background.paper',
            boxShadow: 2,
            my: 10,
            py:10
        }}>
<div align="center">
  <a href="/">
    <img src="/static/logo.png" alt="Logo" width="80" height="80"/>
  </a>

  <h2 align="center">SplitApp</h2>

  <p align="center">
    Build with the MERN stack (MongoDB, Express, React and NodeJS).
    <br />
    <br/>
    <Typography component="span" variant="subtitle1">Created by Mohit Singal</Typography>
    <Copyright/>
    <br/>
  </p>
</div>
<br/>
<center><img src="/static/preview.jpg" alt="SplitApp preview" width={'80%'}/></center>
<Typography variant="h5">
MERN Stack Group Expense Splitting Application
</Typography>
<br/>
<ul style={{marginLeft: '40px'}}>
<li><a href="#introduction">Introduction</a></li>
<li><a href="#key-features">Key Features</a></li>
<li><a href="#technologies-used">Technologies used</a>
<ul style={{marginLeft: '40px'}}>
<li><a href="#frontend">Frontend</a></li>
<li><a href="#backend">Backend</a></li>
<li><a href="#database">Database</a></li>
</ul>
</li>
<li><a href="#configuration-and-setup">Configuration and Setup</a></li>
<li><a href="#license">License</a></li>
</ul>
<br/>
<h2 id="introduction">Introduction</h2>
<br/>
<p>SplitApp is a full-stack group expense splitting application built with the MERN stack. Track shared expenses, balances, settlements, and spending analytics across your groups.</p>
<br/>
<center><img src="/static/preview.jpg" alt="SplitApp features preview" width={'80%'}/></center>
<br/>
<h2 id="key-features">Key Features</h2>
<br/>
<ul style={{marginLeft: '40px'}}>
<li>Create user groups and track group expense </li>
<li>Keep track of shared expenses and settle your corresponding balances in a convenient and personalized way. </li>
<li>Get Analytical graphs to understand your expenditure trend </li>
<li>Multiple user registration.</li>
<li>Authentication using JSON web token (JWT) </li>
</ul>
<br/>
<h2 id="technologies-used">Technologies used</h2>
<br/>
<p>This project was created using the following technologies.</p>
<br/>
<h4 id="frontend">Frontend</h4>
<br/>
<ul style={{marginLeft: '40px'}}>
<li>React JS</li>
<li>Redux (for managing and centralizing application state)</li>
<li>Axios (for making api calls)</li>
<li>Material UI (for User Interface)</li>
<li>Chart.js (To display various analytics graphs)</li>
<li>React-chartjs-2  </li>
<li>Gravitar (for user profile picture)</li>
</ul>
<br/>
<h4 id="backend">Backend</h4>
<br/>
<ul style={{marginLeft: '40px'}}>
<li>Express</li>
<li>Mongoose</li>
<li>JWT (For authentication)</li>
<li>bcryptjs (for data encryption)</li>
</ul>
<br/>
<h4 id="database">Database</h4>
<br/>
<ul style={{marginLeft: '40px'}}>
<li>MongoDB (MongoDB Atlas)</li>
</ul>
<br/>
<h2 id="configuration-and-setup">Configuration and Setup</h2>
<br/>
<p>Use Node.js 20 or newer. Install the backend and client dependencies in their respective directories.</p>
<br/>
<ul style={{marginLeft: '40px'}}>
<li>Copy the root .env.example file to .env and set your private service credentials.</li>
<li>Configure MongoDB, SMTP, Stripe Connect, and the public app URL before using those features.</li>
<li>Start the backend and client in separate terminals.</li>
</ul>
<br/>
<Typography component="pre" sx={{ bgcolor: '#f0f0f0', p: 3, my: 2, overflowX: 'auto' }}>
{`# Client terminal
cd client
npm install
npm start`}
</Typography>
<p>For backend setup, copy .env.example to .env in the project root and fill in these settings:</p>
<br/>
<Typography component="pre" sx={{ bgcolor: '#f0f0f0', p: 3, my: 2, overflowX: 'auto' }}>
{`PORT=3001
MONGODB_URI=
ACCESS_TOKEN_SECRET=
APP_BASE_URL=http://localhost:3000
SMTP_HOST=
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=
SMTP_PASSWORD=
SMTP_FROM=
STRIPE_SECRET_KEY=
STRIPE_WEBHOOK_SECRET=
STRIPE_ACCOUNT_COUNTRY=`}
</Typography>
<br/>
<p>Set STRIPE_ACCOUNT_COUNTRY to the two-letter country code where your Stripe platform is registered. Enable Stripe Connect and forward Stripe events to /api/payments/v1/webhook. Settlement recipients must complete payout onboarding in their profile. The platform account pays Stripe processing fees and handles disputes.</p>
<br/>
<Typography component="pre" sx={{ bgcolor: '#f0f0f0', p: 3, my: 2, overflowX: 'auto' }}>
{`# Backend terminal (project root)
npm install
npm start`}
</Typography>
<br/>
<h2 id="license">License</h2>
<br/>
<p>This project is MIT licensed.</p>
<br/>
<p>Copyright 2022 Sunny G Vaikathuparampan</p>
<br/>
<p>Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the &quot;Software&quot;), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions:</p>
<br/>
<p>The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software.</p>
<br/>
<p>THE SOFTWARE IS PROVIDED &quot;AS IS&quot;, WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.</p>
<br/>
<Copyright/>
<br/>
</Container>
 </>
  )
}

export default About