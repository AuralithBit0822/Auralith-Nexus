# Auralith Bit Nexus - Nepalese Citizenship Application System

A comprehensive web-based application system for managing Nepalese citizenship applications, designed to streamline the process of applying for citizenship services across different administrative levels in Nepal.

## Features

- **Multi-language Support**: Full support for Nepali and English languages
- **Role-based Access Control**: Different user roles including Citizen, Admin, Officer, Head Officer, and System Administrator
- **Application Workflow**: Complete application lifecycle management from submission to approval/rejection
- **Geographic Integration**: Integrated with Nepal's administrative divisions (Provinces, Districts, Municipalities, Wards)
- **Document Management**: Support for uploading and managing required documents
- **Audit Trail**: Complete logging of all application actions and status changes
- **Real-time Status Updates**: Live tracking of application progress
- **Responsive Design**: Modern, accessible UI that works on all devices

## Tech Stack

### Backend
- **Runtime**: Node.js
- **Framework**: Express.js
- **Database**: PostgreSQL
- **Authentication**: JWT (JSON Web Tokens)
- **Password Hashing**: bcryptjs
- **Validation**: Zod
- **CORS**: Enabled for cross-origin requests

### Frontend
- **Framework**: React 19
- **Build Tool**: Vite
- **Styling**: Custom CSS with modern design system
- **State Management**: React hooks (useState, useEffect, useMemo)
- **HTTP Client**: Fetch API

### Development Tools
- **Version Control**: Git
- **Containerization**: Docker (optional)
- **Linting**: ESLint
- **Package Management**: npm

## Prerequisites

Before running this application, ensure you have the following installed:

- **Node.js** (version 16 or higher)
- **PostgreSQL** (version 12 or higher)
- **npm** (comes with Node.js)
- **Git** (for cloning the repository)

## Installation and Setup

### 1. Clone the Repository

```bash
git clone <repository-url>
cd nexus-cursor
```

### 2. Backend Setup

```bash
cd backend

# Install dependencies
npm install

# Copy environment file
copy .env.example .env

# Edit .env file with your database credentials
# DATABASE_URL=postgres://abn:abn_password@localhost:5432/abn
# JWT_SECRET=your-secure-jwt-secret-here
# FRONTEND_ORIGIN=http://localhost:5173
```

### 3. Database Setup

Ensure PostgreSQL is running and create the database:

```sql
-- Connect to PostgreSQL as superuser
CREATE USER abn WITH PASSWORD 'your_password_here';
CREATE DATABASE nexuscursor OWNER abn;
GRANT ALL PRIVILEGES ON DATABASE nexuscursor TO abn;
```

### 4. Seed the Database

```bash
# Run database migrations and seed initial data
npm run seed
```

### 5. Clear Data (Optional)

To clear all application data and audit logs:

```bash
node src/clearData.js
```

### 6. Frontend Setup

```bash
cd ../frontend

# Install dependencies
npm install
```

## Running the Application

### Development Mode

1. **Start the Backend**:
   ```bash
   cd backend
   npm run dev
   ```
   Backend will run on `http://localhost:8787`

2. **Start the Frontend**:
   ```bash
   cd frontend
   npm run dev -- --host
   ```
   Frontend will run on `http://localhost:5173`

### Production Mode

1. **Build the Frontend**:
   ```bash
   cd frontend
   npm run build
   ```

2. **Start the Backend**:
   ```bash
   cd backend
   npm start
   ```

## API Documentation

### Authentication Endpoints

- `POST /auth/login` - User login with username/password or OTP
- `POST /user/settings` - Update user settings

### Application Endpoints

- `GET /apps` - Get applications based on user role
- `GET /apps/:id` - Get specific application details
- `POST /apps` - Submit new application
- `POST /apps/:id/actions` - Perform actions on applications (approve, reject, forward, etc.)

### Audit Endpoints

- `GET /audit` - Get audit logs for department

### Health Check

- `GET /health` - Application health check

## Database Schema

### Users Table
```sql
CREATE TABLE users (
  id TEXT PRIMARY KEY,
  role TEXT NOT NULL,
  name TEXT NOT NULL,
  name_np TEXT,
  phone TEXT,
  username TEXT,
  password_hash TEXT,
  otp_code TEXT,
  dept_id TEXT,
  dept TEXT,
  designation TEXT,
  province TEXT,
  district TEXT,
  municipality TEXT,
  ward TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
```

### Applications Table
```sql
CREATE TABLE applications (
  id TEXT PRIMARY KEY,
  citizen_id TEXT NOT NULL,
  dept_id TEXT NOT NULL,
  status TEXT NOT NULL,
  submitted_date TEXT NOT NULL,
  data_json JSONB NOT NULL
);
```

### Audit Logs Table
```sql
CREATE TABLE audit_logs (
  id BIGSERIAL PRIMARY KEY,
  app_id TEXT NOT NULL,
  actor_id TEXT NOT NULL,
  actor_name TEXT NOT NULL,
  actor_role TEXT NOT NULL,
  action TEXT NOT NULL,
  timestamp TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  old_status TEXT,
  new_status TEXT
);
```

## User Roles and Permissions

### Citizen
- Submit new citizenship applications
- View their own application status
- Upload required documents

### Admin (Computer Operator)
- View applications in their ward/office
- Register incomplete applications
- Forward applications to officers

### Officer
- Review applications forwarded from admins
- Approve or reject applications
- Return applications for corrections
- Forward to head officers for final approval

### Head Officer
- Final approval authority
- Can approve applications forwarded by officers
- Return applications if needed

### System Administrator
- Full system access
- Can manage all applications
- Access to audit logs
- System configuration

## Application Workflow

1. **Citizen** submits application with required documents
2. **Admin** registers the application and forwards to officer
3. **Officer** reviews and either:
   - Approves and forwards to head officer
   - Rejects the application
   - Returns for corrections
4. **Head Officer** provides final approval or rejection
5. **Citizen** receives status updates throughout the process

## Supported Services

- **New Citizenship** (नयाँ नागरिकता)
- **Citizenship Copy** (नागरिकता प्रतिलिपि)

## Required Documents

- Birth Certificate (जन्म प्रमाणपत्र)
- Father's Citizenship (Front & Back) (बुवाको नागरिकता)
- Mother's Citizenship (Front & Back) (आमाको नागरिकता)
- Passport Size Photo (पासपोर्ट साइज फोटो)
- Original Citizenship (if applicable)

## Geographic Coverage

The system covers all 7 provinces of Nepal:
- Koshi Province (कोशी प्रदेश)
- Madhesh Province (मधेश प्रदेश)
- Bagmati Province (बागमती प्रदेश)
- Gandaki Province (गण्डकी प्रदेश)
- Lumbini Province (लुम्बिनी प्रदेश)
- Karnali Province (कर्णाली प्रदेश)
- Sudurpashchim Province (सुदूरपश्चिम प्रदेश)

Including all districts, municipalities, and wards.

## Development

### Project Structure

```
nexus-cursor/
├── backend/
│   ├── src/
│   │   ├── server.js      # Main server file
│   │   ├── db.js          # Database connection and migrations
│   │   ├── seed.js        # Database seeding
│   │   └── clearData.js   # Data clearing utility
│   ├── data/              # Database files (SQLite if used)
│   ├── docker-compose.yml # Docker configuration
│   ├── package.json
│   └── README.md
├── frontend/
│   ├── src/
│   │   ├── App.jsx
│   │   ├── AuralithBitNexus.jsx  # Main application component
│   │   ├── nepalGeo.json         # Nepal geographic data
│   │   ├── index.css
│   │   └── main.jsx
│   ├── public/
│   ├── package.json
│   ├── vite.config.js
│   └── README.md
└── scratch/              # Development utilities
```

### Environment Variables

#### Backend (.env)
```
PORT=8787
JWT_SECRET=your-secure-jwt-secret
DATABASE_URL=postgres://username:password@localhost:5432/nexuscursor
FRONTEND_ORIGIN=http://localhost:5173
```

## Docker Support

The backend includes Docker support for PostgreSQL. To run the database with Docker:

```bash
cd backend
docker-compose up
```

This will start PostgreSQL with:
- Database: `abn`
- User: `abn`
- Password: `abn_password`
- Port: `5432`

Update your `.env` file accordingly:
```
DATABASE_URL=postgres://abn:abn_password@localhost:5432/abn
```

## Testing

```bash
# Backend tests
cd backend
npm test

# Frontend linting
cd frontend
npm run lint
```

## Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

This project is licensed under the ISC License - see the LICENSE file for details.

## Support

For support and questions, please contact the development team or create an issue in the repository.

## Acknowledgments

- Built for the Government of Nepal
- Uses official administrative boundaries data
- Designed with accessibility and user experience in mind