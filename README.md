# SlotSwapper Backend

**SlotSwapper Backend** is the server-side application for SlotSwapper, handling authentication, events, and swap requests using Node.js, Express, and MongoDB.

---

## Table of Contents
- [Overview](#overview)
- [Tech Stack](#tech-stack)
- [Setup & Installation](#setup--installation)
- [API Endpoints](#api-endpoints)
- [Assumptions & Challenges](#assumptions--challenges)
- [License](#license)

---

## Overview
The backend manages:
- User signup/login with JWT authentication
- CRUD operations for events
- Swap request handling with MongoDB transactions to ensure data consistency

---

## Tech Stack
- Node.js
- Express.js
- MongoDB (Mongoose)
- JWT for authentication
- Cors for frontend-backend communication

---

## Setup & Installation

### Prerequisites
- Node.js (v18+)
- npm or yarn
- MongoDB (local or cloud)

### Steps
```bash
# Clone backend repository
git clone <backend-repo-url>
cd backend

# Install dependencies
npm install

# Create a .env file with the following variables
PORT=5000
MONGO_URI=<your_mongodb_uri>
JWT_SECRET=<your_jwt_secret>
CORS_ORIGIN=http://localhost:5174

# Start server
npm run dev


#API Endpoints
Method	                  Endpoint	                       Description

POST	                /auth/signup	                   Create a new user
POST	                /auth/login	                       Login user and return JWT
GET	                    /events/me	                       Get logged-in user’s events
POST	                /events	                           Create a new event
PUT	                    /events/:id	                       Update event status (SWAPPABLE/BUSY)
GET	                    /swaps/swappable-slots	           Get all swappable slots from other users
POST	                /swaps/swap-request                Request a swap
POST	                /swaps/swap-response/:id	       Accept/Reject a swap
GET	                    /swaps/requests	                   Fetch incoming & outgoing swap requests