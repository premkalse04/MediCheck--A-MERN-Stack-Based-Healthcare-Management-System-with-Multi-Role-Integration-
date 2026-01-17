# Medical Management System Backend

A complete Node.js backend for a medical management system with JWT authentication, role-based access control, and file upload capabilities.

## Features

- 🔐 **JWT Authentication**: Secure login/register with password hashing
- 👥 **Role-based Access Control**: Admin, Doctor, Patient, Store, and Lab roles
- 📁 **File Upload**: Upload and manage medical reports (PDF, images, documents)
- 🗄️ **MongoDB Integration**: Mongoose ODM with comprehensive schemas
- ✅ **Input Validation**: Express-validator for request validation
- 🛡️ **Security**: CORS, rate limiting, and secure file handling

## Project Structure

```
backend/
├── models/
│   └── Patient.js          # Patient/User model with medical history
├── controllers/
│   ├── authController.js    # Authentication logic
│   ├── userController.js    # User management
│   └── uploadController.js  # File upload handling
├── middleware/
│   ├── auth.js             # JWT authentication
│   ├── roleAuth.js         # Role-based authorization
│   └── upload.js           # File upload with multer
├── routes/
│   ├── auth.js             # Authentication routes
│   ├── users.js            # User management routes
│   └── upload.js           # File upload routes
├── uploads/                # File storage directory
├── server.js               # Main server file
├── package.json            # Dependencies
└── env.example            # Environment variables template
```

## Setup Instructions

### 1. Install Dependencies

```bash
cd backend
npm install
```

### 2. Environment Configuration

Copy the example environment file and configure your variables:

```bash
cp env.example .env
```

Edit `.env` with your configuration:

```env
# MongoDB Configuration
MONGO_URI=mongodb://localhost:27017/medical_system

# JWT Configuration
JWT_SECRET=your_super_secret_jwt_key_here
JWT_EXPIRES_IN=7d

# Server Configuration
PORT=5000
NODE_ENV=development

# File Upload Configuration
MAX_FILE_SIZE=10485760
UPLOAD_PATH=./uploads
```

### 3. Start MongoDB

Make sure MongoDB is running on your system or use MongoDB Atlas.

### 4. Start the Server

```bash
# Development mode with nodemon
npm run dev

# Production mode
npm start
```

The server will start on `http://localhost:5000`

## API Documentation

### Authentication Endpoints

#### Register User
```http
POST /api/auth/register
Content-Type: application/json

{
  "name": "John Doe",
  "age": 30,
  "gender": "male",
  "email": "john@example.com",
  "contact": "1234567890",
  "password": "password123",
  "role": "patient"
}
```

#### Login
```http
POST /api/auth/login
Content-Type: application/json

{
  "email": "john@example.com",
  "password": "password123"
}
```

#### Get Profile
```http
GET /api/auth/profile
Authorization: Bearer <token>
```

#### Update Profile
```http
PUT /api/auth/profile
Authorization: Bearer <token>
Content-Type: application/json

{
  "name": "John Smith",
  "age": 31
}
```

### User Management Endpoints

#### Get All Users (Admin only)
```http
GET /api/users?page=1&limit=10&role=doctor&search=john
Authorization: Bearer <token>
```

#### Get User by ID
```http
GET /api/users/:userId
Authorization: Bearer <token>
```

#### Update User
```http
PUT /api/users/:userId
Authorization: Bearer <token>
Content-Type: application/json

{
  "name": "Updated Name",
  "role": "doctor"
}
```

#### Delete User (Admin only)
```http
DELETE /api/users/:userId
Authorization: Bearer <token>
```

### File Upload Endpoints

#### Upload Single Report (Doctors/Admins only)
```http
POST /api/upload/single
Authorization: Bearer <token>
Content-Type: multipart/form-data

Form Data:
- file: [PDF/Image file]
- patientId: "patient_id_here"
- reportType: "blood_test"
- description: "Blood test results"
```

#### Upload Multiple Reports
```http
POST /api/upload/multiple
Authorization: Bearer <token>
Content-Type: multipart/form-data

Form Data:
- files: [Array of files]
- patientId: "patient_id_here"
- reportType: "xray"
- description: "X-ray images"
```

#### Get Patient Reports
```http
GET /api/upload/patient/:patientId?page=1&limit=10&reportType=blood_test
Authorization: Bearer <token>
```

#### Download Report
```http
GET /api/upload/patient/:patientId/download/:reportId
Authorization: Bearer <token>
```

#### Delete Report
```http
DELETE /api/upload/patient/:patientId/:reportId
Authorization: Bearer <token>
```

## Role-based Access Control

### Admin Role
- Can access all endpoints
- Can manage all users
- Can upload/delete any reports
- Can view all patient data

### Doctor Role
- Can view patient data
- Can upload reports for patients
- Can manage their own profile
- Cannot delete users

### Patient Role
- Can view their own data only
- Can view their own reports
- Can update their own profile
- Cannot upload reports

### Store Role
- Can view and manage their own profile
- (Define store-specific permissions here)

### Lab Role
- Can view and manage their own profile
- (Define lab-specific permissions here)

## File Upload Features

- **Supported Formats**: PDF, JPEG, PNG, GIF, Word documents
- **File Size Limit**: 10MB per file (configurable)
- **Multiple Files**: Up to 5 files per upload
- **Secure Storage**: Files stored in `/uploads` directory
- **Unique Naming**: Timestamp-based unique filenames

## Error Handling

The API returns consistent error responses:

```json
{
  "success": false,
  "message": "Error description",
  "errors": ["Validation errors array"]
}
```

## Security Features

- **Password Hashing**: bcrypt with salt rounds
- **JWT Tokens**: Secure authentication
- **CORS**: Cross-origin resource sharing
- **Input Validation**: Request data validation
- **File Type Validation**: Secure file uploads
- **Role-based Authorization**: Route protection

## Health Check

```http
GET /health
```

Returns server status and timestamp.

## Development

### Scripts
- `npm start`: Start production server
- `npm run dev`: Start development server with nodemon

### Environment Variables
- `MONGO_URI`: MongoDB connection string
- `JWT_SECRET`: Secret key for JWT tokens
- `JWT_EXPIRES_IN`: Token expiration time
- `PORT`: Server port (default: 5000)
- `NODE_ENV`: Environment (development/production)
- `MAX_FILE_SIZE`: Maximum file size in bytes
- `UPLOAD_PATH`: File upload directory

## Dependencies

- **express**: Web framework
- **mongoose**: MongoDB ODM
- **bcryptjs**: Password hashing
- **jsonwebtoken**: JWT authentication
- **multer**: File upload handling
- **cors**: Cross-origin resource sharing
- **dotenv**: Environment variables
- **express-validator**: Input validation
- **nodemon**: Development server (dev dependency) 