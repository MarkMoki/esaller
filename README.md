# E-Saller - M-Pesa E-Commerce Platform

A full-featured e-commerce platform built with Next.js, Supabase, and M-Pesa integration for secure mobile payments.

## Features

### ✅ Completed Features

- **Authentication System**
  - User registration and login with Supabase Auth
  - Role-based access control (User/Admin)
  - Protected routes and middleware

- **Product Management**
  - Public product catalog with search and filtering
  - Product display with images, descriptions, and pricing
  - Stock management

- **Shopping Cart**
  - Client-side cart management with localStorage persistence
  - Add/remove items, update quantities
  - Cart count display in navigation

- **Checkout Flow**
  - Order creation with shipping information
  - Order summary and validation
  - Secure order processing

- **M-Pesa Payment Integration**
  - STK Push payment initiation
  - Payment callback handling
  - Order status updates on successful payment
  - Transaction tracking

- **Order Management**
  - User order history
  - Order status tracking
  - Payment status display

- **Admin Dashboard**
  - Basic admin interface
  - Role-based navigation

- **Database & Security**
  - Complete PostgreSQL schema with Supabase
  - Row-Level Security (RLS) policies
  - Secure API routes with authentication

### 🚧 Remaining Features

- Admin product CRUD operations
- Image upload to Supabase Storage
- Admin order management dashboard
- Enhanced input validation
- End-to-end testing

## Tech Stack

- **Frontend**: Next.js 14 with TypeScript, Tailwind CSS
- **Backend**: Next.js API Routes
- **Database**: Supabase (PostgreSQL)
- **Authentication**: Supabase Auth
- **Payments**: M-Pesa Daraja API
- **Storage**: Supabase Storage (planned)
- **State Management**: React Context

## Setup Instructions

### 1. Environment Variables

Create a `.env.local` file in the root directory with the following variables:

```env
# Supabase Configuration
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key

# Daraja API Configuration (for M-Pesa)
DARAJA_CONSUMER_KEY=your_daraja_consumer_key
DARAJA_CONSUMER_SECRET=your_daraja_consumer_secret
DARAJA_SHORTCODE=your_daraja_shortcode
DARAJA_PASSKEY=your_daraja_passkey
DARAJA_CALLBACK_URL=https://yourdomain.com/api/payments/callback
```

### 2. Supabase Setup

1. Create a new Supabase project
2. Go to Settings > API to get your project URL and keys
3. Run the SQL schema from `supabase-schema.sql` in your Supabase SQL editor
4. Enable Row Level Security on all tables
5. Configure authentication settings as needed

### 3. M-Pesa Daraja API Setup

1. Register for a Safaricom Daraja API account
2. Create an app and get your Consumer Key and Secret
3. Set up your shortcode and passkey
4. Configure the callback URL in your Daraja app settings
5. Update the environment variables with your credentials

### 4. Installation & Development

```bash
# Install dependencies
npm install

# Run development server
npm run dev

# Build for production
npm run build

# Start production server
npm start
```

### 5. Database Schema

The application uses the following main tables:
- `profiles` - User profiles with role management
- `products` - Product catalog
- `orders` - Customer orders
- `order_items` - Order line items
- `payments` - Payment transactions

Run the SQL from `supabase-schema.sql` to set up the complete database schema with RLS policies.

## API Routes

### Orders
- `POST /api/orders/create` - Create new order

### Payments
- `POST /api/payments/initiate` - Initiate M-Pesa STK Push
- `POST /api/payments/callback` - Handle M-Pesa payment callbacks

## User Flow

1. **Registration/Login**: Users can sign up or log in
2. **Browse Products**: View products in the shop with search/filtering
3. **Add to Cart**: Add products to cart with quantity management
4. **Checkout**: Enter shipping information and create order
5. **Payment**: Initiate M-Pesa payment via STK Push
6. **Confirmation**: Receive payment confirmation and order updates
7. **Order History**: View past orders and track status

## Security Features

- Row-Level Security (RLS) on all database tables
- JWT-based authentication
- Server-side validation
- Secure API routes
- Protected admin routes

## Deployment

The application can be deployed to Vercel, Railway, or any platform supporting Next.js:

1. Set up environment variables in your deployment platform
2. Deploy the application
3. Update the callback URL in your Daraja app settings to point to your deployed domain

## Testing the Payment Flow

1. Use the M-Pesa sandbox environment for testing
2. Test phone numbers: 254708374149, 254708374148, etc.
3. The callback URL should be publicly accessible for production

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

This project is licensed under the MIT License.
