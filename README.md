# Loan Management Dashboard System

A comprehensive loan management system built with TypeScript, React, and Node.js. This system provides a modern dashboard for managing loan applications, users, teams, and analytics.

## 🚀 Features

### Dashboard Analytics

- ✅ Total loans, approved loans, pending loans overview
- ✅ Financial metrics (total amount, approved amount, pending amount)
- ✅ Interactive charts for loan trends and status distribution
- ✅ Recent loan applications table
- ✅ Team performance analytics

### Authentication & Authorization

- ✅ JWT-based authentication with refresh tokens
- ✅ Role-based access control (Admin, Staff, Viewer)
- ✅ Protected routes based on user roles
- ✅ Secure login/logout functionality

### User Management (Admin Only)

- ✅ CRUD operations for users
- ✅ Role assignment (Admin, Staff, Viewer)
- ✅ Team assignment
- 🔄 User profile management (placeholder)

### Team Management

- ✅ CRUD operations for teams
- ✅ Team performance tracking
- ✅ Manager assignment
- 🔄 Team member management (placeholder)

### Loan Management

- ✅ Database schema and API endpoints
- 🔄 CRUD operations UI (placeholder)
- 🔄 Status management workflow (placeholder)
- 🔄 Advanced filtering and search (placeholder)

## 🛠 Tech Stack

### Backend

- **Language**: TypeScript
- **Runtime**: Node.js
- **Framework**: Express.js
- **Database**: SQLite
- **Authentication**: JWT (jsonwebtoken)
- **Security**: bcrypt for password hashing
- **Middleware**: CORS, body parsing

### Frontend

- **Language**: TypeScript
- **Framework**: React 19
- **Routing**: React Router DOM
- **Styling**: TailwindCSS
- **HTTP Client**: Axios
- **Charts**: Recharts
- **Icons**: Lucide React
- **Build Tool**: Vite

## 📁 Project Structure

```
loadDash/
├── backend/
│   ├── src/
│   │   ├── config/
│   │   │   └── database.ts          # Database configuration and seeding
│   │   ├── controllers/
│   │   │   ├── authController.ts    # Authentication logic
│   │   │   ├── dashboardController.ts # Dashboard analytics
│   │   │   ├── loanController.ts    # Loan management
│   │   │   ├── teamController.ts    # Team management
│   │   │   └── userController.ts    # User management
│   │   ├── middleware/
│   │   │   └── auth.ts              # JWT authentication middleware
│   │   ├── models/
│   │   │   └── types.ts             # TypeScript interfaces
│   │   ├── routes/
│   │   │   ├── authRoutes.ts        # Authentication routes
│   │   │   ├── dashboardRoutes.ts   # Dashboard routes
│   │   │   ├── loanRoutes.ts        # Loan routes
│   │   │   ├── teamRoutes.ts        # Team routes
│   │   │   └── userRoutes.ts        # User routes
│   │   └── server.ts                # Main server file
│   ├── package.json
│   ├── tsconfig.json
│   └── database.sqlite              # SQLite database (auto-generated)
│
└── frontend/
    ├── src/
    │   ├── components/
    │   │   ├── Layout.tsx           # Main layout with sidebar
    │   │   └── ProtectedRoute.tsx   # Route protection component
    │   ├── context/
    │   │   └── AuthContext.tsx      # Authentication context
    │   ├── pages/
    │   │   ├── DashboardPage.tsx    # Dashboard with analytics
    │   │   ├── LoginPage.tsx        # Login form
    │   │   ├── LoansPage.tsx        # Loan management (placeholder)
    │   │   ├── TeamsPage.tsx        # Team management (placeholder)
    │   │   └── UsersPage.tsx        # User management (placeholder)
    │   ├── services/
    │   │   └── api.ts               # API service layer
    │   ├── types/
    │   │   └── index.ts             # TypeScript interfaces
    │   ├── utils/
    │   │   └── helpers.ts           # Utility functions
    │   ├── App.tsx                  # Main app component
    │   └── main.tsx                 # App entry point
    ├── package.json
    ├── tailwind.config.js
    └── postcss.config.js
```

## 🚦 Getting Started

### Prerequisites

- Node.js (v18 or higher)
- npm or yarn

### Installation

1. **Clone the repository**

   ```bash
   git clone <your-repo-url>
   cd loadDash
   ```

2. **Install Backend Dependencies**

   ```bash
   cd backend
   npm install
   ```

3. **Install Frontend Dependencies**
   ```bash
   cd ../frontend
   npm install
   ```

### Running the Application

1. **Start the Backend Server**

   ```bash
   cd backend
   npm run dev
   ```

   The backend will run on `http://localhost:3001`

2. **Start the Frontend Development Server**
   ```bash
   cd frontend
   npm run dev
   ```
   The frontend will run on `http://localhost:5173`

### Demo Accounts

The system comes with pre-seeded demo accounts:

- **Admin Account**

  - Email: `admin@loanapp.com`
  - Password: `admin123`
  - Access: All features

- **Staff Account**

  - Email: `staff1@loanapp.com`
  - Password: `staff123`
  - Access: Dashboard, Loans, Teams

- **Additional Staff Accounts**
  - `staff2@loanapp.com` / `staff123`
  - `staff3@loanapp.com` / `staff123`

## 📊 Database Schema

### Users Table

- `id` - Primary key
- `username` - Unique username
- `email` - Unique email address
- `password` - Hashed password
- `role` - User role (admin, staff, viewer)
- `teamId` - Foreign key to teams table
- `createdAt`, `updatedAt` - Timestamps

### Teams Table

- `id` - Primary key
- `name` - Team name
- `description` - Team description
- `managerId` - Foreign key to users table
- `createdAt`, `updatedAt` - Timestamps

### Loans Table

- `id` - Primary key
- `borrowerName` - Borrower's full name
- `borrowerEmail` - Borrower's email
- `borrowerPhone` - Borrower's phone number
- `amount` - Loan amount
- `interestRate` - Annual interest rate
- `termMonths` - Loan term in months
- `status` - Loan status (pending, approved, rejected, disbursed, completed)
- `purpose` - Loan purpose
- `assignedUserId` - Assigned user (optional)
- `teamId` - Assigned team (optional)
- `createdAt`, `updatedAt` - Timestamps

### Repayments Table

- `id` - Primary key
- `loanId` - Foreign key to loans table
- `amount` - Repayment amount
- `paymentDate` - Payment date
- `paymentMethod` - Payment method
- `createdAt` - Timestamp

## 🔐 API Endpoints

### Authentication

- `POST /api/auth/login` - User login
- `POST /api/auth/register` - User registration
- `POST /api/auth/refresh` - Refresh access token
- `GET /api/auth/profile` - Get current user profile

### Dashboard

- `GET /api/dashboard/stats` - Get dashboard statistics
- `GET /api/dashboard/trends` - Get loan trends by month
- `GET /api/dashboard/team-performance` - Get team performance data
- `GET /api/dashboard/recent-loans` - Get recent loans
- `GET /api/dashboard/status-distribution` - Get loan status distribution

### Loans

- `GET /api/loans` - Get loans with filtering and pagination
- `GET /api/loans/:id` - Get single loan
- `POST /api/loans` - Create new loan (Staff/Admin)
- `PUT /api/loans/:id` - Update loan (Staff/Admin)
- `DELETE /api/loans/:id` - Delete loan (Admin only)

### Users

- `GET /api/users` - Get users with filtering (Admin only)
- `GET /api/users/:id` - Get single user (Admin only)
- `POST /api/users` - Create new user (Admin only)
- `PUT /api/users/:id` - Update user (Admin only)
- `DELETE /api/users/:id` - Delete user (Admin only)

### Teams

- `GET /api/teams` - Get teams with filtering
- `GET /api/teams/:id` - Get single team
- `POST /api/teams` - Create new team (Admin only)
- `PUT /api/teams/:id` - Update team (Admin only)
- `DELETE /api/teams/:id` - Delete team (Admin only)
- `GET /api/teams/performance/stats` - Get team performance stats

## 🎨 UI/UX Features

- **Responsive Design**: Works on desktop, tablet, and mobile
- **Modern Interface**: Clean and professional design with TailwindCSS
- **Interactive Charts**: Beautiful charts with Recharts library
- **Loading States**: Proper loading indicators throughout the app
- **Error Handling**: User-friendly error messages
- **Role-based UI**: Different interfaces based on user roles
- **Sidebar Navigation**: Collapsible sidebar for easy navigation

## 🔒 Security Features

- **JWT Authentication**: Secure token-based authentication
- **Password Hashing**: Passwords encrypted with bcrypt
- **Role-based Access**: Different permissions for different user roles
- **Route Protection**: Protected routes based on authentication and roles
- **Token Refresh**: Automatic token refresh mechanism
- **CORS Configuration**: Proper CORS setup for API security

## 🚀 Deployment

### Backend Deployment

1. Build the TypeScript code: `npm run build`
2. Set environment variables for production
3. Deploy the `dist` folder to your hosting service
4. Ensure SQLite database is properly initialized

### Frontend Deployment

1. Build the React app: `npm run build`
2. Deploy the `dist` folder to a static hosting service
3. Update API base URL for production

## 🔄 Future Enhancements

### Planned Features (Not Yet Implemented)

- ⏳ Complete Loan Management UI with forms and modals
- ⏳ Advanced filtering and search functionality
- ⏳ File upload for loan documents
- ⏳ Email notifications for loan status changes
- ⏳ Advanced reporting and analytics
- ⏳ Loan repayment tracking
- ⏳ Bulk operations for loans
- ⏳ Export functionality (CSV, PDF)
- ⏳ Audit logs and activity tracking
- ⏳ Multi-language support

### Technical Improvements

- ⏳ Unit and integration tests
- ⏳ API documentation with Swagger
- ⏳ Database migrations system
- ⏳ Docker containerization
- ⏳ Performance optimization
- ⏳ Real-time notifications with WebSocket

## 🐛 Known Issues

- TailwindCSS compilation errors in development (resolves after package installation)
- Some placeholder pages need full implementation
- Chart responsiveness could be improved on very small screens

## 🤝 Development Guidelines

This project is built to demonstrate junior developer-level code:

- **Clean Structure**: Well-organized folder structure
- **TypeScript**: Proper typing throughout the application
- **Comments**: Detailed comments explaining functionality
- **Simple Patterns**: Using straightforward React patterns
- **Error Handling**: Basic but functional error handling
- **Responsive Design**: Mobile-first approach with TailwindCSS

## 📝 License

This project is built for educational and demonstration purposes.

---

**Built with ❤️ by a Junior Developer mindset - Clean, Simple, and Functional!**
