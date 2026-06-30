# QueueLess

QueueLess is a multi-business smart queue management platform built with the MERN stack.

- A `super admin` manages every registered business.
- Any `business owner` can register a business and manage its own queues.
- `Customers` can browse businesses, scan QR codes on-site, or join queues from home without logging in.

## Stack

- MongoDB + Mongoose
- Express + Node.js
- React + Vite
- Tailwind CSS
- Socket.IO
- Zustand
- React Hook Form

## Core Flows

### Super Admin

- View all registered businesses
- Approve pending businesses
- Suspend or reactivate businesses
- See customer queue activity across the full platform

### Business Owner

- Register a business account
- Sign in with the business owner account
- Create services and counters
- View customer name and phone number for every token
- Mark the next customer as `serving`
- Manage hold, skip, recall, and complete actions

### Customer

- Browse approved businesses from the homepage
- Open a business page and see live queue stats
- Join a queue without login using only `name` and `phone number`
- Join by QR scan while physically visiting the business
- Track token position in real time
- Receive browser notifications when they are next or being served

## Project Structure

```text
client/   React frontend
server/   Express API + MongoDB + Socket.IO
```

## Quick Start

1. Install dependencies:

   ```bash
   npm install
   ```

2. Create environment files:

   - `server/.env` from `server/.env.example`
   - `client/.env` from `client/.env.example`

3. Start MongoDB locally or point `MONGO_URI` to your MongoDB instance.

4. Seed a demo approved business:

   ```bash
   npm run seed
   ```

5. Start the app:

   ```bash
   npm run dev
   ```

## Default Accounts

### Super Admin

- Email: `admin@queueless.com`
- Password: `Queue123!`

### Seeded Business Owner

- Email: `owner@sunriseclinic.com`
- Password: `Queue123!`

## Notes

- Public customer joining is available only for `approved` businesses.
- The backend auto-creates the default super admin on first run if it does not exist.
