# Online Doctor Consultation App with AI Chatbot

A full-stack web application for online doctor consultations with an AI-powered chatbot for intelligent symptom checking. Built with modern technologies and completely free to use and deploy.

![Status](https://img.shields.io/badge/status-active-success.svg)
![License](https://img.shields.io/badge/license-MIT-blue.svg)
![Java](https://img.shields.io/badge/java-17+-orange.svg)
![React](https://img.shields.io/badge/react-18+-blue.svg)

---

## 📋 Table of Contents

- [Features](#features)
- [Tech Stack](#tech-stack)
- [Prerequisites](#prerequisites)
- [Installation](#installation)
- [Configuration](#configuration)
- [Running the Application](#running-the-application)
- [API Endpoints](#api-endpoints)
- [Project Structure](#project-structure)
- [How to Use](#how-to-use)
- [Important Notes](#important-notes)
- [Future Enhancements](#future-enhancements)
- [Contributing](#contributing)
- [License](#license)

---

## ✨ Features

### Patient Features
- ✅ User registration and secure login with JWT authentication
- ✅ AI-powered chatbot for symptom checking and medical guidance
- ✅ Browse and filter doctors by specialty
- ✅ Book appointments with available doctors
- ✅ View appointment history and booking status
- ✅ Chat history with AI assistant
- ✅ Responsive dashboard with easy navigation

### Doctor Features
- ✅ Doctor registration and authentication
- ✅ Set and manage working hours and availability
- ✅ View incoming appointment requests
- ✅ Accept or reject patient bookings
- ✅ Manage doctor profile and specialties
- ✅ Track consultation history
- ✅ Professional dashboard interface

### AI Chatbot
- ✅ Intelligent symptom analysis using Groq AI (free)
- ✅ Context-aware medical triage
- ✅ Clarifying questions for better assessment
- ✅ Urgency detection and recommendations
- ✅ Chat history persistence
- ✅ Professional and empathetic responses
- ✅ Medical disclaimer integration

### General Features
- ✅ Secure JWT-based authentication
- ✅ Role-based access control (Patient/Doctor)
- ✅ Responsive design (mobile, tablet, desktop)
- ✅ Real-time data updates
- ✅ Database persistence with MySQL
- ✅ Error handling and validation
- ✅ Loading states and user feedback

---

## 🛠 Tech Stack

### Backend
| Technology | Version | Purpose |
|-----------|---------|---------|
| **Java** | 17+ | Programming language |
| **Spring Boot** | 3.3.0 | Web framework |
| **Spring Security** | Latest | Authentication & Authorization |
| **Spring Data JPA** | Latest | ORM & Database access |
| **MySQL** | 8.0 | Database |
| **Groq AI** | Latest | AI/LLM for chatbot |
| **JWT** | 0.11.5 | Token-based authentication |
| **Gson** | 2.10.1 | JSON parsing |

### Frontend
| Technology | Version | Purpose |
|-----------|---------|---------|
| **React** | 18+ | UI framework |
| **Vite** | Latest | Build tool |
| **Tailwind CSS** | Latest | Styling |
| **React Router** | Latest | Routing |
| **Axios** | Latest | HTTP client |

### Database
- **MySQL 8.0** - Relational database for persistent storage

### AI/ML
- **Groq AI API** - Free, high-performance LLM inference

---

## 📦 Prerequisites

Before you begin, ensure you have the following installed:

### Required Software
1. **Java Development Kit (JDK) 17 or higher**
   - Download: https://www.oracle.com/java/technologies/downloads/
   - Verify: `java -version`

2. **MySQL Server 8.0**
   - Download: https://dev.mysql.com/downloads/mysql/
   - Verify: `mysql --version`

3. **Node.js 16 or higher**
   - Download: https://nodejs.org/
   - Verify: `node --version`

4. **Maven** (usually bundled with Java IDEs)
   - Verify: `mvn --version`

### Required Accounts (Free)
- **Groq AI Account** - For the chatbot AI
  - Sign up at: https://console.groq.com/
  - No credit card required

---

## 🚀 Installation

### Step 1: Clone the Repository

```bash
git clone https://github.com/YOUR_USERNAME/Online-Consultation-with-AI-ChatBot.git
cd Online-Consultation-with-AI-ChatBot
```

### Step 2: Backend Setup

#### Create MySQL Database

```bash
mysql -u root -p
```

Enter your MySQL password when prompted.

```sql
CREATE DATABASE doctor_app CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
EXIT;
```

#### Configure Application Properties

1. Open: `doctor-app/src/main/resources/application.properties`

2. Update these properties:

```properties
# MySQL Configuration
spring.datasource.url=jdbc:mysql://localhost:3306/doctor_app?useSSL=false&serverTimezone=UTC&allowPublicKeyRetrieval=true
spring.datasource.username=root
spring.datasource.password=YOUR_MYSQL_PASSWORD

# JWT Configuration (keep as is or change for production)
jwt.secret=MySecretKeyForJWTAuthenticationDoctorAppVeryLongAndSecureKeyWithRandomCharacters123456789
jwt.expiration=86400000

# Groq API Configuration (you'll add this next)
groq.api.key=YOUR_GROQ_API_KEY_HERE
```

Replace:
- `YOUR_MYSQL_PASSWORD` with your MySQL root password
- `YOUR_GROQ_API_KEY_HERE` with your Groq API key (see below)

#### Get Groq API Key

1. Go to: https://console.groq.com/
2. Sign up (free, no credit card needed)
3. Navigate to API Keys section
4. Click "Create API Key"
5. Copy the generated key
6. Paste it in `application.properties` as shown above

#### Build and Run Backend

```bash
cd doctor-app

# Install dependencies and build
mvn clean install

# Run the application
mvn spring-boot:run
```

The backend will start on: `http://localhost:8080/api`

You should see:
```
Started DoctorAppApplication in X.XXX seconds
Tomcat started on port 8080 (http) with context path '/api'
```

### Step 3: Frontend Setup

#### Install Dependencies

```bash
cd doctor-app-frontend

npm install
```

#### Start Development Server

```bash
npm run dev
```

The frontend will start on: `http://localhost:5173`

You should see:
```
VITE v5.x.x  ready in xxx ms
➜  Local:   http://localhost:5173/
```

---

## ⚙️ Configuration

### Environment Variables (Optional)

Create `.env` files in frontend if you want to customize:

**doctor-app-frontend/.env**
```
VITE_API_URL=http://localhost:8080/api
```

### Backend Properties

All configurations are in `doctor-app/src/main/resources/application.properties`:

| Property | Purpose | Default |
|----------|---------|---------|
| `spring.datasource.url` | Database connection | localhost:3306 |
| `spring.datasource.username` | MySQL user | root |
| `spring.datasource.password` | MySQL password | (set by you) |
| `jwt.secret` | JWT signing key | (provided) |
| `jwt.expiration` | Token expiry in ms | 86400000 (24h) |
| `groq.api.key` | Groq AI API key | (required) |

---

## 🏃 Running the Application

### Terminal 1: Start MySQL

```bash
# Windows
mysql -u root -p

# macOS/Linux
mysql -u root -p
```

### Terminal 2: Start Backend

```bash
cd doctor-app
mvn spring-boot:run
```

### Terminal 3: Start Frontend

```bash
cd doctor-app-frontend
npm run dev
```

### Access the Application

Open your browser and navigate to:
```
http://localhost:5173
```

---

## 📡 API Endpoints

All endpoints are prefixed with `/api`

### Authentication Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/auth/signup/patient` | Register as patient |
| POST | `/auth/signup/doctor` | Register as doctor |
| POST | `/auth/login/patient` | Patient login |
| POST | `/auth/login/doctor` | Doctor login |

### Patient Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/bookings/patient/{patientId}` | Get patient's bookings |
| POST | `/chat/send-message?patientId={id}` | Send message to AI |
| GET | `/chat/history/{patientId}` | Get chat history |

### Doctor Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/doctors` | Get all doctors |
| GET | `/doctors/{doctorId}` | Get doctor profile |
| POST | `/doctors/{doctorId}/availability` | Set availability |
| GET | `/bookings/doctor/{doctorId}` | Get doctor's bookings |

### Booking Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/bookings?patientId={id}` | Create booking |
| GET | `/bookings/{bookingId}` | Get booking details |
| PUT | `/bookings/{bookingId}/status?status={status}` | Update booking status |
| DELETE | `/bookings/{bookingId}` | Cancel booking |

**Example Request:**
```bash
curl -X POST http://localhost:8080/api/auth/signup/patient \
  -H "Content-Type: application/json" \
  -d '{
    "email": "patient@example.com",
    "password": "password123",
    "fullName": "John Doe",
    "phone": "1234567890",
    "age": 30,
    "gender": "Male"
  }'
```

---

## 📁 Project Structure

```
Online-Consultation-with-AI-ChatBot/
│
├── doctor-app/                          (Backend - Spring Boot)
│   ├── src/
│   │   ├── main/
│   │   │   ├── java/com/doctorapp/
│   │   │   │   ├── entity/              # Database models
│   │   │   │   │   ├── Patient.java
│   │   │   │   │   ├── Doctor.java
│   │   │   │   │   ├── Booking.java
│   │   │   │   │   ├── ChatSession.java
│   │   │   │   │   └── DoctorAvailability.java
│   │   │   │   ├── repository/          # Data access layer
│   │   │   │   ├── service/             # Business logic
│   │   │   │   ├── controller/          # API endpoints
│   │   │   │   ├── config/              # Configuration
│   │   │   │   ├── security/            # JWT & Security
│   │   │   │   ├── dto/                 # Data transfer objects
│   │   │   │   └── DoctorAppApplication.java
│   │   │   └── resources/
│   │   │       └── application.properties
│   │   └── test/
│   ├── pom.xml                          # Maven dependencies
│   └── target/
│
├── doctor-app-frontend/                 (Frontend - React)
│   ├── src/
│   │   ├── components/
│   │   │   ├── Auth/
│   │   │   │   ├── LoginPage.jsx
│   │   │   │   └── SignupPage.jsx
│   │   │   ├── Patient/
│   │   │   │   ├── PatientDashboard.jsx
│   │   │   │   ├── ChatbotUI.jsx
│   │   │   │   ├── DoctorListing.jsx
│   │   │   │   └── BookingHistory.jsx
│   │   │   ├── Doctor/
│   │   │   │   ├── DoctorDashboard.jsx
│   │   │   │   └── AvailabilityManager.jsx
│   │   │   └── Common/
│   │   │       ├── Navbar.jsx
│   │   │       └── ProtectedRoute.jsx
│   │   ├── services/
│   │   │   └── apiClient.js             # Axios setup
│   │   ├── App.jsx                      # Main component
│   │   ├── index.css                    # Global styles
│   │   └── main.jsx
│   ├── package.json
│   ├── vite.config.js
│   ├── tailwind.config.js
│   └── .env
│
├── README.md                            # This file
└── .gitignore
```

---

## 👥 How to Use

### For Patients

1. **Sign Up**
   - Click "Sign Up" → Select "Patient"
   - Fill in your details (email, password, name, age, gender)
   - Click "Create Account"

2. **Chat with AI Doctor**
   - Go to "Chat with AI Doctor"
   - Describe your symptoms
   - AI will ask clarifying questions
   - Based on responses, AI will suggest whether to book a consultation

3. **Find & Book Doctor**
   - Go to "Find Doctor"
   - Filter by specialty if needed
   - Click "View & Book" on a doctor
   - Select date and time
   - Confirm booking

4. **View Bookings**
   - Go to "My Bookings"
   - See all your appointments
   - Track booking status (pending, confirmed, etc.)

### For Doctors

1. **Sign Up**
   - Click "Sign Up" → Select "Doctor"
   - Fill in your details (email, password, name, specialty, qualifications, experience)
   - Click "Create Account"

2. **Set Availability**
   - Go to Doctor Dashboard
   - Click "Manage Availability"
   - Select day of week, start time, end time
   - Set slot duration (30 minutes recommended)
   - Save

3. **Manage Bookings**
   - Go to "Incoming Requests"
   - View patient booking requests
   - Click "Accept" to confirm or "Reject" to decline
   - Patient gets notified of status

---

## ⚠️ Important Notes

### Medical Disclaimer

**THIS APPLICATION IS FOR DEMONSTRATION PURPOSES ONLY**

The AI chatbot is **NOT** a substitute for professional medical advice, diagnosis, or treatment. It is designed for educational purposes and should not be used as the sole basis for any medical decisions.

**Always consult with a qualified healthcare professional for:**
- Medical emergencies (call 911 immediately)
- Serious health concerns
- Proper diagnosis and treatment
- Prescription medications
- Medical advice

### Security Notes

1. **JWT Secret Key**: Change the `jwt.secret` in production
2. **API Keys**: Never commit real API keys to GitHub
3. **Passwords**: MySQL password should be strong in production
4. **HTTPS**: Use HTTPS in production
5. **CORS**: Configure CORS properly for your domain in production

### Rate Limits

Groq AI free tier includes:
- Llama 3.1 8B: Very fast responses
- Generous rate limits for development
- No cost

### First Response Time

- **First AI response**: 20-30 seconds (model loads)
- **Subsequent responses**: 2-5 seconds (cached)

---

## 🔄 Workflow

```
Patient                          Doctor
   │                              │
   ├─ Sign Up ────────────────────┤
   │                              ├─ Sign Up
   │                              ├─ Set Availability
   │                              │
   ├─ Chat with AI Chatbot        │
   │ (Symptom checking)           │
   │                              │
   ├─ Browse Doctors              │
   │                              │
   ├─ Book Appointment ──────────>│
   │                              ├─ View Booking Request
   │                              ├─ Accept/Reject
   │                              │
   ├─ View Booking Status<────────┤
   │                              │
   └─ Confirmed Appointment       │
```

---

## 🚀 Future Enhancements (v2)

- 🎥 **Video Consultation**: Real-time video calls between patients and doctors
- 📝 **Prescriptions**: Digital prescription generation and management
- 💳 **Payment Integration**: Secure payment processing for consultations
- 📱 **Mobile App**: Native iOS and Android applications
- 📧 **Email Notifications**: Appointment reminders and status updates
- 📞 **SMS Notifications**: Text-based alerts
- 🌍 **Multi-language Support**: Support for multiple languages
- 📊 **Analytics Dashboard**: For doctors to track consultations
- ⭐ **Rating System**: Patient reviews for doctors
- 🔍 **Advanced Search**: Enhanced filtering and search capabilities

---

## 🤝 Contributing

Contributions are welcome! Here's how to contribute:

1. **Fork the repository**
   ```bash
   git clone https://github.com/YOUR_USERNAME/Online-Consultation-with-AI-ChatBot.git
   ```

2. **Create a feature branch**
   ```bash
   git checkout -b feature/AmazingFeature
   ```

3. **Commit your changes**
   ```bash
   git commit -m "Add some AmazingFeature"
   ```

4. **Push to the branch**
   ```bash
   git push origin feature/AmazingFeature
   ```

5. **Open a Pull Request**

---

## 📝 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

---

## 🆘 Troubleshooting

### Backend won't start
- ✅ Check if MySQL is running
- ✅ Verify MySQL credentials in `application.properties`
- ✅ Check if port 8080 is available
- ✅ Verify Java version is 17+

### Frontend won't start
- ✅ Check if Node.js is installed (`node --version`)
- ✅ Delete `node_modules` and run `npm install` again
- ✅ Check if port 5173 is available

### Chatbot not responding
- ✅ Verify Groq API key is correct
- ✅ Check internet connection
- ✅ Check Groq console for API status
- ✅ Verify rate limits haven't been exceeded

### Database errors
- ✅ Ensure MySQL is running
- ✅ Check if `doctor_app` database exists
- ✅ Verify username and password
- ✅ Check MySQL permissions

### API returns 401
- ✅ Clear browser cache and localStorage
- ✅ Log in again
- ✅ Check if JWT token is valid
- ✅ Verify JWT secret in properties

---

## 📧 Support

For issues and questions:
1. Check the Troubleshooting section above
2. Review the API documentation
3. Open an issue on GitHub
4. Check console logs for error messages

---

## 🙏 Acknowledgments

- **Groq AI** - For providing free, fast LLM inference
- **Spring Boot Community** - For the amazing framework
- **React Community** - For the excellent UI library
- **MySQL** - For reliable database solutions
- All contributors and supporters

---

## 📞 Contact

- **GitHub**: https://github.com/Priyanshutrip
- **Project**: https://github.com/Priyanshutrip/Online-Consultation-with-AI-ChatBot

**Happy coding!** 🚀

Made with ❤️ for accessible healthcare
