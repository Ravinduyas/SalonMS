# Salon Management System

A complete, production-ready full-stack web application for managing salon appointments, services, and client bookings. Built with modern technologies and best practices.

## 🚀 Features

### Client Features
- **User Authentication**: Secure registration and login with JWT
- **Salon Profile**: View salon information, services, and working hours
- **Smart Booking System**: 
  - Multi-step booking flow
  - Real-time availability checking
  - Time slot selection with visual indicators
  - Service selection with pricing
  - Appointment notes
- **Appointment Management**:
  - View upcoming and past appointments
  - Cancel appointments (24-hour policy)
  - Appointment status tracking

### Salon Owner (Admin) Features
- **Dashboard**: Overview of today's and weekly appointments
- **Service Management**: Create, update, and delete services
- **Working Hours**: Configure salon hours for each day of the week
- **Appointment Management**: View all appointments in table format
- **Blocked Slots**: Block time periods for breaks, holidays, etc.

### System Features
- **Time Slot Algorithm**: Sophisticated logic that prevents double bookings
- **Real-time Validation**: Backend enforces all business rules
- **Conflict Prevention**: Checks against existing appointments and blocked slots
- **Role-Based Access Control**: Separate interfaces for clients and owners
- **Responsive Design**: Works seamlessly on desktop and mobile devices

## 🛠️ Technology Stack

### Backend
- **Framework**: NestJS (Node.js)
- **Language**: TypeScript
- **Database**: PostgreSQL
- **ORM**: Prisma
- **Authentication**: JWT with Passport
- **Validation**: class-validator, class-transformer
- **API Documentation**: Swagger/OpenAPI
- **Security**: bcrypt password hashing

### Frontend
- **Framework**: React 18
- **Build Tool**: Vite
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **State Management**: React Query (TanStack Query)
- **Routing**: React Router v6
- **Forms**: React Hook Form + Zod validation
- **Date Handling**: date-fns

### Infrastructure
- **Containerization**: Docker & Docker Compose
- **Database**: PostgreSQL 15

## 📁 Project Structure

```
SaloonMS/
├── backend/
│   ├── prisma/
│   │   ├── schema.prisma       # Database schema
│   │   └── seed.ts             # Seed data
│   ├── src/
│   │   ├── appointment/        # Appointment booking system
│   │   ├── auth/               # Authentication & authorization
│   │   ├── blocked-slot/       # Blocked time slots
│   │   ├── prisma/             # Prisma service
│   │   ├── salon/              # Salon management
│   │   ├── service/            # Service CRUD
│   │   ├── app.module.ts       # Main app module
│   │   └── main.ts             # Application entry point
│   ├── .env                    # Environment variables
│   └── package.json
│
├── frontend/
│   ├── src/
│   │   ├── components/         # Reusable components
│   │   ├── contexts/           # React contexts (Auth)
│   │   ├── lib/                # API client and utilities
│   │   ├── pages/              # Page components
│   │   │   ├── admin/          # Admin pages
│   │   │   └── client/         # Client pages
│   │   ├── App.tsx             # Main app component
│   │   ├── main.tsx            # Entry point
│   │   └── index.css           # Global styles
│   ├── .env                    # Frontend environment
│   └── package.json
│
├── docker-compose.yml          # PostgreSQL setup
└── README.md
```

## 🚦 Getting Started

### Prerequisites
- Node.js 18+ 
- npm or yarn
- Docker & Docker Compose (for database)

### 1. Clone and Setup

```bash
cd SaloonMS
```

### 2. Start PostgreSQL Database

```bash
docker-compose up -d
```

This will start PostgreSQL on `localhost:5432`.

### 3. Backend Setup

```bash
cd backend

# Install dependencies
npm install

# Generate Prisma Client
npx prisma generate

# Run database migrations
npx prisma migrate dev --name init

# Seed the database with demo data
npx prisma db seed

# Start development server
npm run start:dev
```

Backend will run on `http://localhost:3000`
Swagger API docs available at `http://localhost:3000/api/docs`

### 4. Frontend Setup

```bash
cd ../frontend

# Install dependencies  
npm install

# Start development server
npm run dev
```

Frontend will run on `http://localhost:5173`

## 👤 Demo Accounts

After running the seed script, you can login with:

**Salon Owner:**
- Email: `owner@salon.com`
- Password: `Password123!`

**Client:**
- Email: `client@demo.com`
- Password: `Password123!`

## 📡 API Endpoints

### Authentication
- `POST /auth/register` - Register new user
- `POST /auth/login` - Login user
- `GET /auth/me` - Get current user

### Salon
- `GET /salon` - Get salon details (public)
- `PUT /salon` - Update salon (owner only)
- `PUT /salon/working-hours` - Update working hours (owner only)

### Services
- `GET /services` - List active services (public)
- `POST /services` - Create service (owner only)
- `PUT /services/:id` - Update service (owner only)
- `DELETE /services/:id` - Soft delete service (owner only)

### Appointments
- `GET /appointments/available-slots` - Get available time slots
- `POST /appointments` - Book appointment (authenticated)
- `POST /appointments/manual` - Create manual appointment (owner only)
- `GET /appointments/my` - Get user's appointments (client)
- `GET /appointments/all` - Get all appointments (owner)
- `PATCH /appointments/:id/cancel` - Cancel appointment
- `PATCH /appointments/:id/status` - Update status (owner only)

### Blocked Slots
- `GET /blocked-slots` - Get blocked slots (owner)
- `POST /blocked-slots` - Create blocked slot (owner)
- `DELETE /blocked-slots/:id` - Remove blocked slot (owner)

## 🔧 Configuration

### Backend Environment Variables (.env)
```env
DATABASE_URL="postgresql://salon_user:salon_password@localhost:5432/salon_db"
JWT_SECRET="your-secret-key"
JWT_EXPIRATION="24h"
PORT=3000
NODE_ENV="development"
```

### Frontend Environment Variables (.env)
```env
VITE_API_URL=http://localhost:3000
```

## 🎯 Key Algorithms

### Time Slot Calculation
The appointment system uses a sophisticated algorithm to generate available time slots:

1. Retrieve salon working hours for the requested date
2. Generate time slots in 15-minute increments within working hours
3. Filter slots that would extend beyond service duration
4. Exclude slots that overlap with existing appointments
5. Exclude slots that overlap with blocked time periods
6. Remove past slots for the current day
7. Return only available slots

### Conflict Detection
- Validates appointment times against existing bookings
- Prevents overlapping appointments
- Checks blocked slots before confirming bookings
- Enforces 24-hour cancellation policy

## 📦 Database Schema

### Models
- **User**: Client and owner accounts with role-based access
- **Salon**: Salon information and working hours (JSON)
- **Service**: Services with duration and pricing
- **Appointment**: Bookings with status tracking
- **BlockedSlot**: Blocked time periods for breaks/holidays

## 🧪 Development

### Run Prisma Studio
```bash
cd backend
npx prisma studio
```
Access database GUI at `http://localhost:5555`

### Reset Database
```bash
cd backend
npx prisma migrate reset
npx prisma db seed
```

## 📝 Production Considerations

### Security
- Change `JWT_SECRET` to a strong random string
- Use environment-specific `.env` files
- Enable HTTPS
- Implement rate limiting
- Add CORS restrictions

### Performance
- Enable database connection pooling
- Add Redis for caching
- Implement pagination for large datasets
- Optimize Prisma queries with proper indexing

### 🌍 Deployment

To host this application online, follow these steps:

### 1. Database (PostgreSQL)
- **Supabase** or **Render PostgreSQL**: Create a hosted database instance.
- Take note of your **Database URL** (e.g., `postgresql://user:password@host:port/dbname`).

### 2. Backend (NestJS)
**Hosting: [Render](https://render.com/) (Recommended)**
- Link your GitHub repository.
- Select **Web Service**.
- Root Directory: `backend`
- Build Command: `npm install && npx prisma generate && npm run build`
- Start Command: `npm run start:prod`
- Environment Variables:
  - `DATABASE_URL`: Your hosted DB URL
  - `JWT_SECRET`: A long random string
  - `FRONTEND_URL`: Your Vercel URL (e.g., `https://your-app.vercel.app`)
  - `PORT`: 3002

### 3. Frontend (Vite/React)
**Hosting: [Vercel](https://vercel.com/)**
- Link your GitHub repository.
- Select the `frontend` directory as the project root.
- Framework Preset: `Vite`
- Environment Variables:
  - `VITE_API_URL`: Your Render backend URL (e.g., `https://your-backend.onrender.com`)

### 🛠️ Recent Cloud-Ready Updates
- **Dynamic CORS**: Backend now accepts `FRONTEND_URL` environment variable.
- **Dockerfile**: Added for platforms which require containerized deployment.
- **Routing**: Added `vercel.json` to handle client-side routing.
- **Vite Config**: Optimized for production environment variables.

## 🤝 Contributing

This is a demonstration project showcasing modern full-stack development practices with separation of concerns, clean architecture, and production-ready code quality.

## 📄 License

This project is for educational and demonstration purposes.

## 🙏 Acknowledgments

- Built with NestJS, React, Prisma, and Tailwind CSS
- Uses modern best practices for TypeScript development
- Implements clean architecture principles
