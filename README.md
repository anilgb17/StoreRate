# ⭐ StoreRate

A full-stack store rating web application with role-based access control, allowing users to rate stores, store owners to view their ratings, and administrators to manage the platform.

![React](https://img.shields.io/badge/React-18.2.0-blue?logo=react)
![Node.js](https://img.shields.io/badge/Node.js-Express-green?logo=node.js)
![Sequelize](https://img.shields.io/badge/ORM-Sequelize-52B0E7?logo=sequelize)
![JWT](https://img.shields.io/badge/Auth-JWT-orange)

## 📋 Table of Contents

- [Overview](#overview)
- [Features](#features)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Getting Started](#getting-started)
- [Environment Variables](#environment-variables)
- [User Roles](#user-roles)
- [API Endpoints](#api-endpoints)
- [Database Schema](#database-schema)
- [Screenshots](#screenshots)
- [Contributing](#contributing)
- [License](#license)

## 🎯 Overview

StoreRate is a comprehensive platform that enables users to discover and rate stores. The application features a robust authentication system with three distinct user roles, each with specific permissions and functionalities.

**Live URLs (Local Development):**
- Frontend: `http://localhost:5173`
- Backend API: `http://localhost:5000/api`

**Default Admin Credentials:**
- Email: `admin@storerating.com`
- Password: `Admin@1234`

## ✨ Features

### For Normal Users
- Self-registration with email verification
- Browse and search stores by name and address
- Submit ratings (1-5 stars) for any store
- Update previously submitted ratings
- View average ratings for all stores
- Sort stores by name or address

### For Store Owners
- View personalized dashboard
- See their store's average rating
- View all users who rated their store
- Access detailed rating information

### For Administrators
- Comprehensive dashboard with platform statistics
- Manage all users (view, add, filter, sort)
- Manage all stores (view, add, assign owners)
- View detailed user profiles
- Filter and sort users by multiple criteria

## 🛠️ Tech Stack

### Frontend
- **React.js** - UI framework
- **Vite** - Build tool and dev server
- **React Router DOM** - Client-side routing
- **Axios** - HTTP client with interceptors
- **Context API** - State management
- **Vanilla CSS** - Styling with dark theme

### Backend
- **Node.js** - Runtime environment
- **Express.js** - Web framework
- **Sequelize ORM** - Database abstraction
- **SQLite/MySQL** - Database options
- **JWT** - Authentication
- **bcryptjs** - Password hashing
- **express-validator** - Input validation
- **CORS** - Cross-origin resource sharing

## 📁 Project Structure

```
StoreRate/
├── backend/
│   ├── server.js                 # Entry point
│   ├── .env                      # Environment variables
│   ├── database.sqlite           # SQLite database
│   └── src/
│       ├── config/
│       │   └── database.js       # Sequelize configuration
│       ├── models/
│       │   ├── User.js
│       │   ├── Store.js
│       │   └── Rating.js
│       ├── middleware/
│       │   └── auth.js           # JWT authentication
│       ├── controllers/
│       │   ├── authController.js
│       │   ├── adminController.js
│       │   ├── storeController.js
│       │   └── ownerController.js
│       └── routes/
│           ├── auth.js
│           ├── admin.js
│           ├── stores.js
│           ├── ratings.js
│           └── owner.js
└── frontend/
    ├── index.html
    ├── vite.config.js
    └── src/
        ├── main.jsx
        ├── App.jsx
        ├── index.css
        ├── api/
        │   └── axios.js          # Axios configuration
        ├── context/
        │   └── AuthContext.jsx
        ├── components/
        │   ├── Navbar.jsx
        │   └── ProtectedRoute.jsx
        └── pages/
            ├── auth/             # Login, Register
            ├── admin/            # Admin pages
            ├── user/             # User pages
            ├── owner/            # Owner pages
            └── shared/           # Shared pages
```

## 🚀 Getting Started

### Prerequisites

- Node.js (v14 or higher)
- npm or yarn
- SQLite (included) or MySQL (optional)

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/anilgb17/StoreRate.git
   cd StoreRate
   ```

2. **Install backend dependencies**
   ```bash
   cd backend
   npm install
   ```

3. **Install frontend dependencies**
   ```bash
   cd ../frontend
   npm install
   ```

4. **Configure environment variables**
   
   Create a `.env` file in the `backend` directory:
   ```env
   PORT=5000
   JWT_SECRET=your_super_secret_jwt_key_here_change_in_production
   DB_DIALECT=sqlite
   # For MySQL, uncomment and configure:
   # DB_HOST=localhost
   # DB_USER=root
   # DB_PASSWORD=yourpassword
   # DB_NAME=storerate
   ```

5. **Start the backend server**
   ```bash
   cd backend
   npm start
   # For development with auto-reload:
   npm run dev
   ```

6. **Start the frontend development server**
   ```bash
   cd frontend
   npm run dev
   ```

7. **Access the application**
   
   Open your browser and navigate to `http://localhost:5173`

## 🔐 Environment Variables

### Backend (.env)

| Variable | Description | Default |
|----------|-------------|---------|
| `PORT` | Backend server port | `5000` |
| `JWT_SECRET` | Secret key for JWT signing | Required |
| `JWT_EXPIRES_IN` | Token expiration time | `7d` |
| `DB_DIALECT` | Database type (sqlite/mysql) | `sqlite` |
| `DB_HOST` | MySQL host (if using MySQL) | `localhost` |
| `DB_USER` | MySQL username | - |
| `DB_PASSWORD` | MySQL password | - |
| `DB_NAME` | MySQL database name | - |

## 👥 User Roles

### 🔴 System Administrator (`admin`)
- Access dashboard with platform statistics
- View, filter, and sort all users
- View detailed user profiles
- Add new users with any role
- View, filter, and sort all stores
- Add new stores and assign owners

### 🟢 Normal User (`user`)
- Self-register via signup form
- View all stores with ratings
- Search and sort stores
- Submit and update ratings (1-5 stars)
- Update own password

### 🟡 Store Owner (`store_owner`)
- View personalized dashboard
- See store details and average rating
- View all users who rated their store
- Update own password

## 📡 API Endpoints

### Authentication (`/api/auth`)
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - User login
- `PATCH /api/auth/password` - Update password

### Admin (`/api/admin`) - Admin only
- `GET /api/admin/stats` - Dashboard statistics
- `GET /api/admin/users` - List all users
- `GET /api/admin/users/:id` - User details
- `POST /api/admin/users` - Create new user
- `GET /api/admin/stores` - List all stores
- `POST /api/admin/stores` - Create new store

### Stores (`/api/stores`) - Authenticated
- `GET /api/stores` - List stores with ratings

### Ratings (`/api/ratings`) - User only
- `POST /api/ratings` - Submit/update rating

### Owner (`/api/owner`) - Store owner only
- `GET /api/owner/dashboard` - Owner dashboard

## 🗄️ Database Schema

### Users Table
| Column | Type | Constraints |
|--------|------|-------------|
| id | INTEGER | Primary Key, Auto Increment |
| name | VARCHAR(60) | NOT NULL, 20-60 chars |
| email | VARCHAR(255) | NOT NULL, UNIQUE |
| password | VARCHAR(255) | NOT NULL, bcrypt hashed |
| address | VARCHAR(400) | NULLABLE |
| role | ENUM | admin/user/store_owner |
| createdAt | DATETIME | Auto-managed |
| updatedAt | DATETIME | Auto-managed |

### Stores Table
| Column | Type | Constraints |
|--------|------|-------------|
| id | INTEGER | Primary Key, Auto Increment |
| name | VARCHAR(60) | NOT NULL |
| email | VARCHAR(255) | NOT NULL |
| address | VARCHAR(400) | NULLABLE |
| owner_id | INTEGER | FK → Users(id), NULLABLE |
| createdAt | DATETIME | Auto-managed |
| updatedAt | DATETIME | Auto-managed |

### Ratings Table
| Column | Type | Constraints |
|--------|------|-------------|
| id | INTEGER | Primary Key, Auto Increment |
| user_id | INTEGER | FK → Users(id), NOT NULL |
| store_id | INTEGER | FK → Stores(id), NOT NULL |
| rating | INTEGER | NOT NULL, 1-5 |
| createdAt | DATETIME | Auto-managed |
| updatedAt | DATETIME | Auto-managed |

**Unique Constraint:** `UNIQUE(user_id, store_id)` - Each user can rate a store only once.

## 🔒 Security Features

- **JWT Authentication** - Stateless token-based auth with 7-day expiration
- **Password Hashing** - bcryptjs with salt rounds
- **Role-Based Access Control** - Middleware-enforced permissions
- **Input Validation** - express-validator on all endpoints
- **CORS Protection** - Configured for specific origins
- **Protected Routes** - Frontend and backend route protection

## ✅ Form Validations

| Field | Rule | Error Message |
|-------|------|---------------|
| Name | 20-60 characters | "Name must be 20-60 characters" |
| Email | Valid email format | "Please provide a valid email" |
| Password | 8-16 chars, 1 uppercase, 1 special char | Specific per rule |
| Address | Max 400 characters | "Address must be at most 400 characters" |
| Rating | Integer 1-5 | "Rating must be between 1 and 5" |

## 📸 Screenshots

_Add screenshots of your application here_

## 🤝 Contributing

Contributions are welcome! Please follow these steps:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 👨‍💻 Author

**Anil GB**
- GitHub: [@anilgb17](https://github.com/anilgb17)

## 🙏 Acknowledgments

- Built as part of a FullStack Intern Coding Challenge
- React and Express.js communities for excellent documentation
- All contributors and testers

---

⭐ If you find this project useful, please consider giving it a star!
