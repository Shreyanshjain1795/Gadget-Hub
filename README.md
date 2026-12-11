# Gadget Hub

An online store for phones, laptops, audio and wearables. Prices are in Indian rupees.

Built with Next.js 14 (App Router), TypeScript and MongoDB.

## Running it

1. Install packages:

   ```bash
   npm install
   ```

2. Create a file named `.env.local` in the project folder with:

   ```
   MONGODB_URI=your MongoDB connection string
   JWT_SECRET=any long random text, 16 characters or more
   ADMIN_EMAIL=the email you registered with, to get the admin dashboard
   ```

   Optional: add `RAZORPAY_KEY_ID` and `RAZORPAY_KEY_SECRET` (test keys, they start with `rzp_test_`)
   to use the real Razorpay payment window. Without them checkout still works, with a button on the site standing in for the payment.

3. Start the app:

   ```bash
   npm run dev
   ```

Open http://localhost:3000. Never upload `.env.local` anywhere.

## What works so far

- Product grid with category filter and search
- Product pages
- Cart that survives a page refresh
- Sign up, log in and log out (passwords hashed with bcrypt, sessions in an httpOnly cookie)
- Checkout with Razorpay (test mode) or a built-in test payment when no keys are set. Prices are read from the database on the server and the payment signature is verified before an order counts as paid
- Order history
- Admin dashboard (add, edit and delete products, see all orders and revenue). The admin is the account whose email matches `ADMIN_EMAIL`, and every admin API checks this on the server
