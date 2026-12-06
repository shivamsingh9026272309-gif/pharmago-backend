
# PharmaGo Backend API

Backend API for the PharmaGo Medicine Delivery Application.

## Technology Stack

- Node.js
- Express.js
- TypeScript
- MongoDB
- Mongoose
- JWT Authentication

## Features

- Customer Registration and Login
- User Profile Management
- Medicine Management
- Category and Subcategory Management
- Order Management
- Stock Management
- Admin Authentication and Authorization
- API Error Handling

## API Endpoints

### Authentication
- POST /api/auth/register
- POST /api/auth/login

### Medicines
- GET /api/medicines
- GET /api/medicines/:id

### Categories
- GET /api/categories
- GET /api/categories/subcategories/:parentId

### Users
- GET /api/users/profile
- PUT /api/users/profile

### Orders
- POST /api/orders
- GET /api/orders/my-orders
- GET /api/orders/:id

### Admin Medicines
- POST /api/admin/medicines
- PUT /api/admin/medicines/:id
- DELETE /api/admin/medicines/:id

### Admin Categories
- POST /api/admin/categories
- PUT /api/admin/categories/:id
- DELETE /api/admin/categories/:id

## Environment Variables

Create a `.env` file with:

PORT=5000
NODE_ENV=development
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_secret_key
JWT_EXPIRES_IN=7d

## Development Commands

Install dependencies:

npm install

Run development server:

npm run dev

Build project:

npm run build

Start production server:

npm start
