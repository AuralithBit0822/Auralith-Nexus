# Auralith Bit Nexus - Nepalese Citizenship Application System

## Project Documentation

**Version:** 1.0.0  
**Date:** May 8, 2026  
**Authors:** Development Team  
**License:** ISC  

---

## Table of Contents

1. [Executive Summary](#executive-summary)
2. [System Overview](#system-overview)
3. [Technical Architecture](#technical-architecture)
4. [Installation Guide](#installation-guide)
5. [Configuration](#configuration)
6. [API Reference](#api-reference)
7. [Database Schema](#database-schema)
8. [User Roles & Permissions](#user-roles--permissions)
9. [Application Workflow](#application-workflow)
10. [Security Considerations](#security-considerations)
11. [Deployment](#deployment)
12. [Maintenance](#maintenance)
13. [Troubleshooting](#troubleshooting)
14. [Appendices](#appendices)

---

## Executive Summary

Auralith Bit Nexus is a comprehensive web-based application system designed to streamline and digitize the process of managing Nepalese citizenship applications. The system provides a secure, efficient, and user-friendly platform for citizens to submit citizenship-related applications and for government officials to process them through a structured workflow.

### Key Objectives
- Digitize citizenship application processes
- Improve efficiency and transparency in government services
- Provide multi-language support for accessibility
- Ensure secure data handling and audit trails
- Support Nepal's federal administrative structure

### Target Users
- Nepalese citizens applying for citizenship services
- Local government administrators and computer operators
- District officers and section officers
- Chief district officers and head officials
- System administrators

---

## System Overview

### Core Features

| Feature | Description |
|---------|-------------|
| **Multi-language Support** | Full Nepali and English language support |
| **Role-based Access Control** | Hierarchical user roles with specific permissions |
| **Application Management** | Complete lifecycle management of citizenship applications |
| **Document Upload** | Secure document submission and storage |
| **Geographic Integration** | Integration with Nepal's administrative divisions |
| **Audit Trail** | Comprehensive logging of all system activities |
| **Real-time Status Updates** | Live application status tracking |
| **Responsive Design** | Mobile and desktop compatible interface |

### Supported Services
- New Citizenship Application (नयाँ नागरिकता)
- Citizenship Certificate Copy (नागरिकता प्रतिलिपि)

### Geographic Coverage
The system covers all administrative levels of Nepal:
- **7 Provinces** (प्रदेशहरू)
- **77 Districts** (जिल्लाहरू)
- **753 Municipalities** (पालिकाहरू)
- **6,743 Wards** (वडाहरू)

---

## Technical Architecture

### System Architecture Diagram

```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   Frontend      │    │   Backend API   │    │   Database      │
│   (React)       │◄──►│   (Node.js)     │◄──►│   (PostgreSQL)  │
│                 │    │                 │    │                 │
│ - User Interface│    │ - REST API      │    │ - Users         │
│ - Form Handling │    │ - Authentication │    │ - Applications  │
│ - Status Display│    │ - Business Logic │    │ - Audit Logs    │
└─────────────────┘    └─────────────────┘    └─────────────────┘
```

### Technology Stack

#### Frontend
- **Framework:** React 19.2.5
- **Build Tool:** Vite 6.3.5
- **Styling:** Custom CSS
- **State Management:** React Hooks
- **HTTP Client:** Fetch API

#### Backend
- **Runtime:** Node.js
- **Framework:** Express.js 5.2.1
- **Database:** PostgreSQL 16
- **Authentication:** JWT (jsonwebtoken 9.0.3)
- **Password Hashing:** bcryptjs 3.0.3
- **Validation:** Zod 4.3.6
- **CORS:** cors 2.8.6

#### Development Tools
- **Version Control:** Git
- **Containerization:** Docker & Docker Compose
- **Linting:** ESLint 10.2.1
- **Package Management:** npm

### System Requirements

#### Minimum Hardware Requirements
- **CPU:** 2-core processor
- **RAM:** 4GB
- **Storage:** 10GB available space
- **Network:** 10 Mbps internet connection

#### Software Requirements
- **Operating System:** Windows 10+, Linux, macOS
- **Node.js:** Version 16 or higher
- **PostgreSQL:** Version 12 or higher
- **Web Browser:** Modern browser with JavaScript enabled

---

## Installation Guide

### Prerequisites Installation

#### 1. Install Node.js
```bash
# Download and install from https://nodejs.org/
# Verify installation
node --version
npm --version
```

#### 2. Install PostgreSQL
```bash
# Download and install from https://postgresql.org/
# Or use Docker (recommended for development)
```

#### 3. Install Git
```bash
# Download and install from https://git-scm.com/
git --version
```

### Project Setup

#### Step 1: Clone Repository
```bash
git clone <repository-url>
cd nexus-cursor
```

#### Step 2: Backend Setup
```bash
cd backend

# Install dependencies
npm install

# Configure environment
copy .env.example .env
# Edit .env with your database credentials
```

#### Step 3: Database Setup
```sql
-- Create database and user
CREATE USER abn WITH PASSWORD 'abn_password';
CREATE DATABASE abn OWNER abn;
GRANT ALL PRIVILEGES ON DATABASE abn TO abn;
```

#### Step 4: Initialize Database
```bash
# Run migrations and seed data
npm run seed
```

#### Step 5: Frontend Setup
```bash
cd ../frontend
npm install
```

### Docker Setup (Alternative)

```bash
cd backend
docker-compose up -d
```

---

## Configuration

### Environment Variables

#### Backend (.env)
```bash
# Server Configuration
PORT=8787
JWT_SECRET=your-secure-jwt-secret-here
FRONTEND_ORIGIN=http://localhost:5173

# Database Configuration
DATABASE_URL=postgres://abn:abn_password@localhost:5432/abn
```

### Database Configuration

#### Connection Parameters
- **Host:** localhost
- **Port:** 5432
- **Database:** abn
- **Username:** abn
- **Password:** abn_password

### Application Settings

#### File Upload Limits
- **Maximum file size:** 10MB per request
- **Allowed file types:** Images, PDFs, documents

#### Session Management
- **JWT expiration:** 24 hours
- **OTP validity:** 10 minutes

---

## API Reference

### Authentication Endpoints

#### POST /auth/login
Authenticate user login.

**Request Body:**
```json
{
  "username": "string",
  "password": "string"
}
```

**Response:**
```json
{
  "token": "jwt-token",
  "user": {
    "id": "string",
    "role": "string",
    "name": "string"
  }
}
```

#### POST /user/settings
Update user settings.

**Headers:**
```
Authorization: Bearer <jwt-token>
```

### Application Endpoints

#### GET /apps
Retrieve applications based on user role.

**Query Parameters:**
- `status` (optional): Filter by status
- `limit` (optional): Number of results
- `offset` (optional): Pagination offset

#### GET /apps/:id
Get specific application details.

#### POST /apps
Submit new application.

**Request Body:**
```json
{
  "serviceId": "s1",
  "data": {
    "personalInfo": {},
    "documents": []
  }
}
```

#### POST /apps/:id/actions
Perform actions on applications.

**Actions:**
- `register`: Register incomplete application
- `forward_officer`: Forward to officer
- `approve`: Approve application
- `reject`: Reject application
- `return`: Return for corrections

### Audit Endpoints

#### GET /audit
Retrieve audit logs for department.

### Health Check

#### GET /health
System health check.

**Response:**
```json
{
  "ok": true,
  "timestamp": "2026-05-08T12:00:00Z"
}
```

---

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

**Indexes:**
- PRIMARY KEY on `id`
- Index on `username`
- Index on `dept_id`

### Applications Table

```sql
CREATE TABLE applications (
  id TEXT PRIMARY KEY,
  citizen_id TEXT NOT NULL,
  dept_id TEXT NOT NULL,
  status TEXT NOT NULL,
  submitted_date TEXT NOT NULL,
  data_json JSONB NOT NULL,
  FOREIGN KEY (citizen_id) REFERENCES users(id)
);
```

**Indexes:**
- PRIMARY KEY on `id`
- Index on `citizen_id`
- Index on `dept_id`
- Index on `status`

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
  new_status TEXT,
  FOREIGN KEY (app_id) REFERENCES applications(id),
  FOREIGN KEY (actor_id) REFERENCES users(id)
);
```

**Indexes:**
- PRIMARY KEY on `id`
- Index on `app_id`
- Index on `actor_id`
- Index on `timestamp`

---

## User Roles & Permissions

### Role Hierarchy

```
System Administrator
    └── Head Officer
        └── Officer
            └── Admin
                └── Citizen
```

### Citizen (नागरिक)
**Permissions:**
- Submit new applications
- View own application status
- Upload documents
- Receive notifications

**Limitations:**
- Cannot access other users' data
- Cannot modify application status

### Admin (Computer Operator - कम्प्युटर अपरेटर)
**Permissions:**
- View applications in assigned ward/office
- Register incomplete applications
- Forward applications to officers
- Update application data

**Scope:** Ward-level access

### Officer (अधिकृत)
**Permissions:**
- Review forwarded applications
- Approve or reject applications
- Return applications for corrections
- Forward to head officers
- Access audit logs for department

**Scope:** Department-level access

### Head Officer (प्रमुख अधिकृत)
**Permissions:**
- Final approval authority
- Override officer decisions
- Access all department applications
- Generate reports

**Scope:** District-level access

### System Administrator (प्रणाली प्रशासक)
**Permissions:**
- Full system access
- User management
- System configuration
- Database maintenance
- Access all audit logs

**Scope:** System-wide access

---

## Application Workflow

### Status Flow Diagram

```
SUBMITTED ──┬───► REGISTERED ──┬───► FORWARDED_O ──┬───► UNDER_REVIEW ──┬───► APPROVED
            │                 │                   │                   │
            │                 │                   │                   └───► REJECTED
            │                 │                   │
            │                 │                   └───► RETURNED_FROM_OFFICER
            │                 │
            │                 └───► INCOMPLETE
            │
            └───► RETURNED_FROM_HEAD
```

### Status Definitions

| Status | Nepali | Description |
|--------|--------|-------------|
| SUBMITTED | पेश गरिएको | Application submitted by citizen |
| INCOMPLETE | अधुरो | Missing required information |
| REGISTERED | दर्ता भएको | Registered by admin |
| FORWARDED_O | अधिकृतमा पठाइएको | Forwarded to officer |
| UNDER_REVIEW | समीक्षाधीन | Under officer review |
| FORWARDED_H | प्रमुखमा पठाइएको | Forwarded to head officer |
| APPROVED | स्वीकृत | Application approved |
| REJECTED | अस्वीकृत | Application rejected |
| RETURNED | फर्काइएको | Returned for corrections |

### Workflow Steps

1. **Citizen Submission**
   - Fill application form
   - Upload required documents
   - Submit application

2. **Admin Processing**
   - Review completeness
   - Register application
   - Forward to officer

3. **Officer Review**
   - Verify documents
   - Check eligibility
   - Approve/Reject/Return

4. **Head Officer Approval**
   - Final review
   - Grant approval
   - Issue certificate

---

## Security Considerations

### Authentication & Authorization
- JWT-based authentication
- Role-based access control (RBAC)
- Password hashing with bcrypt
- OTP verification for citizens

### Data Protection
- Input validation with Zod schemas
- SQL injection prevention
- XSS protection
- CORS configuration

### Audit & Compliance
- Comprehensive audit logging
- Data retention policies
- Access logging
- Change tracking

### Network Security
- HTTPS enforcement in production
- Secure headers
- Rate limiting
- Input sanitization

---

## Deployment

### Development Environment
```bash
# Backend
cd backend && npm run dev

# Frontend
cd frontend && npm run dev -- --host
```

### Production Deployment

#### 1. Build Frontend
```bash
cd frontend
npm run build
```

#### 2. Configure Production Environment
```bash
# Update .env with production values
NODE_ENV=production
JWT_SECRET=<secure-random-string>
DATABASE_URL=<production-db-url>
```

#### 3. Start Services
```bash
# Backend
cd backend
npm start

# Or use PM2
npm install -g pm2
pm2 start src/server.js --name "abn-backend"
```

### Docker Deployment
```bash
cd backend
docker-compose -f docker-compose.prod.yml up -d
```

---

## Maintenance

### Regular Tasks

#### Database Maintenance
```bash
# Backup database
pg_dump abn > backup_$(date +%Y%m%d).sql

# Clean old audit logs (older than 2 years)
DELETE FROM audit_logs WHERE timestamp < NOW() - INTERVAL '2 years';
```

#### Application Updates
```bash
# Update dependencies
npm audit fix
npm update

# Rebuild frontend
npm run build
```

### Monitoring

#### Health Checks
- Endpoint: `GET /health`
- Database connectivity
- Disk space monitoring
- Memory usage tracking

#### Log Management
- Application logs in `logs/` directory
- Database logs via PostgreSQL logging
- Audit logs retention: 2 years

---

## Troubleshooting

### Common Issues

#### Database Connection Failed
**Symptoms:** Application won't start, connection errors
**Solution:**
```bash
# Check PostgreSQL service
sudo systemctl status postgresql

# Verify connection
psql -h localhost -U abn -d abn

# Check DATABASE_URL in .env
```

#### Frontend Build Errors
**Symptoms:** Build fails, dependency issues
**Solution:**
```bash
# Clear node_modules
rm -rf node_modules package-lock.json
npm install

# Check Node.js version
node --version
```

#### Authentication Issues
**Symptoms:** Login fails, JWT errors
**Solution:**
- Verify JWT_SECRET in .env
- Check user credentials in database
- Clear browser cache/cookies

#### File Upload Errors
**Symptoms:** Document upload fails
**Solution:**
- Check file size limits (10MB)
- Verify file types allowed
- Check disk space availability

### Error Codes

| Code | Description | Resolution |
|------|-------------|------------|
| 400 | Bad Request | Check request format |
| 401 | Unauthorized | Verify authentication |
| 403 | Forbidden | Check user permissions |
| 404 | Not Found | Verify resource exists |
| 500 | Server Error | Check server logs |

---

## Appendices

### Appendix A: Status Code Reference

#### HTTP Status Codes
- `200 OK` - Successful request
- `201 Created` - Resource created
- `400 Bad Request` - Invalid request data
- `401 Unauthorized` - Authentication required
- `403 Forbidden` - Insufficient permissions
- `404 Not Found` - Resource not found
- `500 Internal Server Error` - Server error

#### Application Status Codes
- `SUBMITTED` - Initial submission
- `REGISTERED` - Admin registration
- `APPROVED` - Final approval
- `REJECTED` - Application denied

### Appendix B: API Response Formats

#### Success Response
```json
{
  "success": true,
  "data": {},
  "message": "Operation successful"
}
```

#### Error Response
```json
{
  "success": false,
  "error": "Error description",
  "code": "ERROR_CODE"
}
```

### Appendix C: Environment Variables Reference

| Variable | Required | Default | Description |
|----------|----------|---------|-------------|
| `PORT` | No | 8787 | Server port |
| `JWT_SECRET` | Yes | - | JWT signing secret |
| `DATABASE_URL` | Yes | - | PostgreSQL connection URL |
| `FRONTEND_ORIGIN` | No | http://localhost:5173 | CORS origin |

### Appendix D: File Structure

```
nexus-cursor/
├── backend/
│   ├── src/
│   │   ├── server.js
│   │   ├── db.js
│   │   ├── seed.js
│   │   └── clearData.js
│   ├── docker-compose.yml
│   ├── package.json
│   └── .env.example
├── frontend/
│   ├── src/
│   │   ├── App.jsx
│   │   ├── AuralithBitNexus.jsx
│   │   ├── nepalGeo.json
│   │   └── main.jsx
│   ├── package.json
│   └── vite.config.js
├── scratch/
│   ├── dump_users.js
│   └── parse_geo.js
└── README.md
```

### Appendix E: Glossary

| Term | Definition |
|------|------------|
| **JWT** | JSON Web Token - authentication standard |
| **RBAC** | Role-Based Access Control |
| **OTP** | One-Time Password |
| **CORS** | Cross-Origin Resource Sharing |
| **API** | Application Programming Interface |
| **CRUD** | Create, Read, Update, Delete |

---

## Contact Information

For technical support or questions:
- **Email:** support@auralithbitnexus.gov.np
- **Phone:** +977-1-XXXXXXX
- **Documentation:** https://docs.auralithbitnexus.gov.np

## Revision History

| Version | Date | Description | Author |
|---------|------|-------------|--------|
| 1.0.0 | 2026-05-08 | Initial documentation | Development Team |

---

*This document is confidential and intended for authorized personnel only. Unauthorized distribution is prohibited.*