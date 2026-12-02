# 🏆 Student Sports Management System

A web-based **Student Sports Management System** designed to manage athletes, sports teams, sporting events, and event registrations. The application provides a simple interface for managing sports-related information with data stored in a Supabase database.

## 🌐 Live Website

**[Visit Student Sports Management System](https://student-sports-management.onrender.com/)**

## 📌 Project Overview

The Student Sports Management System is a full-stack web application developed to simplify the management of student sports activities in an educational institution.

It allows users to log in, manage athlete records, create sports teams, organize events, and register athletes for sporting events.

## ✨ Features

- **User Authentication:** Sign up and log in using Supabase Authentication.
- **Dashboard:** View the total number of athletes, teams, events, and registrations.
- **Athlete Management:** Add, view, and delete athlete records.
- **Team Management:** Create and manage sports teams.
- **Event Management:** Organize and manage sports events.
- **Event Registration:** Register athletes for sporting events.
- **Database Integration:** Store and retrieve records using Supabase.
- **Responsive Interface:** Simple and user-friendly web interface.

## 🛠️ Technologies Used

| Technology | Purpose |
|---|---|
| HTML5 | Website structure |
| CSS3 | Styling and design |
| JavaScript | Frontend functionality |
| Node.js | Backend runtime |
| Express.js | Backend framework and REST APIs |
| Supabase | Database and authentication |
| PostgreSQL | Database management |
| Git & GitHub | Version control |
| Render | Website hosting |

## 📂 Project Structure

```text
student-sports-management/
│
├── backend/
│   ├── data/
│   ├── node_modules/
│   ├── .env
│   ├── package.json
│   ├── server.js
│   ├── supabase.js
│   └── test-supabase.js
│
├── frontend/
│   ├── index.html
│   ├── app.js
│   ├── style.css
│   ├── login.html
│   ├── login.css
│   ├── login.js
│   └── auth-client.js
│
├── .gitignore
└── README.md
```

## ⚙️ Installation and Setup

Follow these steps to run the project locally.

### 1. Clone the Repository

```bash
git clone https://github.com/harshamuppalla-1537/student-sports-management.git
```

### 2. Navigate to the Project

```bash
cd student-sports-management
```

### 3. Install Backend Dependencies

```bash
cd backend
npm install
```

### 4. Configure Environment Variables

Create a `.env` file inside the `backend` folder.

Add the following configuration:

```env
SUPABASE_URL=your_supabase_project_url
SUPABASE_SECRET_KEY=your_supabase_secret_key
```

Replace the placeholder values with your own Supabase project credentials.

**Important:** Never upload your `.env` file or secret key to GitHub.

### 5. Configure Frontend Supabase Authentication

Open `frontend/auth-client.js` and configure your Supabase project URL and Publishable (or legacy anon) key.

Do not use your Supabase secret key in frontend code.

### 6. Start the Application

From the `backend` folder, run:

```bash
npm start
```

Open your browser and visit:

```text
http://localhost:3000
```

## 🗄️ Database Configuration

This project uses **Supabase PostgreSQL** for storing application records and Supabase Authentication for managing user accounts.

The main database tables are:

| Table | Description |
|---|---|
| athletes | Stores student athlete information |
| teams | Stores sports team information |
| events | Stores sports event information |
| registrations | Stores athlete event registrations |

### Athlete Details

- Name
- Student ID
- Department
- Year
- Sport
- Team

### Team Details

- Team Name
- Sport
- Coach

### Event Details

- Event Name
- Sport
- Date
- Venue
- Status

### Registration Details

- Athlete ID
- Event ID
- Registration Date

## 🔗 API Endpoints

The backend provides REST API endpoints to manage application data.

| HTTP Method | Endpoint | Description |
|---|---|---|
| GET | `/api/dashboard` | Get dashboard statistics |
| GET | `/api/athletes` | Get all athletes |
| POST | `/api/athletes` | Add a new athlete |
| GET | `/api/teams` | Get all teams |
| POST | `/api/teams` | Add a new team |
| GET | `/api/events` | Get all events |
| POST | `/api/events` | Create a new event |
| GET | `/api/registrations` | Get all registrations |
| POST | `/api/registrations` | Register an athlete for an event |
| DELETE | `/api/:resource/:id` | Delete a record |

**Authentication:** API endpoints require a valid Supabase access token in the Authorization header.

## 🚀 Deployment

The application is deployed using **Render**.

- Frontend: HTML, CSS and JavaScript
- Backend: Node.js and Express.js
- Database: Supabase PostgreSQL
- Authentication: Supabase Auth
- Hosting: Render

### Live Application

👉 https://student-sports-management.onrender.com/

## 🔐 Security

- User authentication is handled using Supabase Auth.
- Backend API routes require a valid access token.
- Supabase secret credentials are stored in backend environment variables.
- Frontend uses the Supabase Publishable/anon key.

## 👨‍💻 Project Team

**Team Members:**

1. M. Harshavardhan
2. G. Geethacharan
3. P. Ravikumar
4. P. Vishnu

## 🎯 Project Objective

The main objective of this project is to provide a centralized platform for managing student sports activities efficiently, reducing manual record keeping, and making athlete and event management easier.

## 📄 License

This project was developed for academic and educational purposes.