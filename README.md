# ACD Women shop - Multi-Vendor Platform

A full-stack multi-vendor e-commerce platform built with React, Node.js, Express, and MongoDB.

## Features
- **Multi-Role Support**: Customer, Seller, and Admin roles.
- **Authentication**: JWT-based auth, Signup/Login, OTP verification, Google OAuth.
- **Product Management**: Multi-seller product catalog with filtering and search.
- **Cart & Orders**: Shared cart for products from multiple sellers, order tracking.
- **Payment Integration**: MTN Mobile Money (MoMo) simulation and Card/PayPal options.
- **Dashboards**: Dedicated dashboards for Sellers and Admins.
- **Reviews**: Customer reviews and ratings for products.

## Tech Stack
- **Frontend**: React, React Router, Context API, Axios, Vanilla CSS.
- **Backend**: Node.js, Express, Mongoose, JWT, Nodemailer.
- **Database**: MongoDB.

## Getting Started

### Prerequisites
- Node.js installed.
- MongoDB running locally or a cloud URI.

### Backend Setup
1. `cd backend`
2. `npm install`
3. Create a `.env` file (copy from `.env.example` or use the provided one).
4. `npm run dev`

### Frontend Setup
1. `cd app`
2. `npm install`
3. `npm start`

## Default Admin Credentials
- **Email**: admin@example.com (Requires initial manual registration or DB seed)
- **Password**: password123

## Structure
- `/backend`: API server and business logic.
- `/app`: React frontend application.
- `/Admin`: Original admin components (integrated into `/app`).
