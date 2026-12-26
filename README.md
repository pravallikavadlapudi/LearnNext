# LearnNext – Student Learning and Performance Analytics Platform

LearnNext is a web-based learning management and performance analytics platform designed to improve the learning experience of students and simplify academic management for instructors and administrators.

## Overview

The platform provides a centralized environment where students can access learning materials, take assessments, track their academic performance, and receive AI-powered learning assistance.

Instructors can manage courses, upload learning resources, create assessments, and monitor student performance. Administrators can manage users, instructors, courses, and platform activities.

## Key Features

### Admin
- Admin dashboard
- Course management
- User management
- Instructor account creation
- Instructor and course assignment
- Enrollment management
- Student assessment results and analytics
- CSV report export

### Instructor
- Instructor dashboard
- Assigned course management
- Learning material uploads
- Manual assessment creation
- AI-powered assessment generation
- Assessment management
- Student performance analytics
- CSV report export

### Student
- Student dashboard
- Enrolled course access
- Learning material access
- Timed assessments
- Automatic answer evaluation
- Assessment results
- Performance tracking
- AI-powered learning assistant

## Technology Stack

### Frontend
- React.js
- Vite
- JavaScript
- HTML5
- CSS3
- Axios
- React Router
- Lucide React

### Backend
- Node.js
- Express.js
- MongoDB
- Mongoose
- JWT Authentication
- bcrypt
- Multer

### AI Integration
- Google Gemini API

## Project Structure

```text
LearnNext/
├── backend/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── services/
│   ├── package.json
│   └── server.js
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   ├── context/
│   │   ├── pages/
│   │   └── services/
│   └── package.json
│
├── .gitignore
└── README.md
```

## Installation and Setup

### Prerequisites
- Node.js
- npm
- MongoDB
- Google Gemini API key (for AI features)

### 1. Clone the Repository

```bash
git clone https://github.com/YOUR-USERNAME/LearnNext.git
cd LearnNext
```

### 2. Backend Setup

```bash
cd backend
npm install
```

Create a `.env` file inside the backend folder:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_secret_key
GEMINI_API_KEY=your_gemini_api_key
```

Start the backend:

```bash
npm run dev
```

### 3. Frontend Setup

Open another terminal:

```bash
cd frontend
npm install
npm run dev
```

Open the local URL displayed by Vite in your browser.

## Security

- Environment variables are stored in `.env` files.
- Authentication uses JSON Web Tokens.
- Passwords are hashed before storage.
- Role-based access control protects platform functionality.

## Future Enhancements

- Multi-institution support
- Advanced learning analytics
- Additional AI-powered learning features
- Enhanced reporting and visualization

## Project Information

**Project Name:** LearnNext

**Project Type:** Student Learning and Performance Analytics Platform

**Developed as part of:** DIGIT IT Technical Assignment