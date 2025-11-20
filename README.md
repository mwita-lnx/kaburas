# BizWrapped AI - Smart Business Management Platform

AI-powered business management platform built specifically for Kenyan SMEs.

## 🚀 Features

- **4 Business Modules**: Dairy Farming, Retail Shop, Mama Mboga, Salon/Barbershop
- **AI-Powered Insights**: Google Gemini integration for intelligent recommendations
- **Real-Time Analytics**: Track sales, expenses, and profitability
- **Responsive Design**: Modern UI with black, white, and orange color scheme
- **Secure Authentication**: JWT-based authentication
- **Module-Specific Features**: Tailored tools for each business type

## 📋 Prerequisites

- Node.js 18+ and npm
- Python 3.10+
- MongoDB 6.0+
- Google Gemini API Key

## 🛠️ Installation

### 1. Clone the Repository

```bash
cd /home/lnx/Desktop/kaburas
```

### 2. Backend Setup (Flask)

```bash
cd server

# Create virtual environment
python3 -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Setup environment variables
cp .env.example .env
# Edit .env and add your MongoDB URI and Gemini API key
nano .env
```

**Required .env variables:**
```
MONGO_URI=mongodb://localhost:27017/bizwrapped
JWT_SECRET_KEY=your-super-secret-jwt-key-change-this
GEMINI_API_KEY=your-gemini-api-key-here
FLASK_ENV=development
PORT=5000
```

### 3. Frontend Setup (Next.js)

```bash
cd ../client

# Install dependencies
npm install

# Setup environment variables
cp .env.local.example .env.local
# The file should contain:
# NEXT_PUBLIC_API_URL=http://localhost:5000/api
```

### 4. Start MongoDB

```bash
# If using local MongoDB
sudo systemctl start mongod

# Or use MongoDB Atlas (cloud)
# Update MONGO_URI in server/.env with your Atlas connection string
```

## 🚀 Running the Application

### Start Backend (Flask)

```bash
cd server
source venv/bin/activate
python app.py
```

Backend will run on `http://localhost:5000`

### Start Frontend (Next.js)

```bash
cd client
npm run dev
```

Frontend will run on `http://localhost:3000`

## 📚 API Documentation

### Authentication Endpoints

- `POST /api/auth/register` - Register new user with module selection
- `POST /api/auth/login` - User login
- `GET /api/auth/me` - Get current user
- `PUT /api/auth/update-profile` - Update user profile

### Dairy Module Endpoints

- `GET /api/dairy/cows` - Get all cows
- `POST /api/dairy/cows` - Add new cow
- `PUT /api/dairy/cows/:id` - Update cow
- `GET /api/dairy/production` - Get production records
- `POST /api/dairy/production` - Record production
- `PUT /api/dairy/production/:id` - Update production
- `GET /api/dairy/analytics` - Get AI-powered analytics
- `GET /api/dairy/dashboard` - Get dashboard summary

## 🎨 Technology Stack

**Frontend:**
- Next.js 16
- React 19
- TypeScript
- Tailwind CSS 4
- Context API for state management

**Backend:**
- Flask 3.0
- MongoDB with PyMongo
- Flask-JWT-Extended for authentication
- Google Gemini AI
- Bcrypt for password hashing

## 📁 Project Structure

```
kaburas/
├── client/                 # Next.js frontend
│   ├── app/               # Next.js app directory
│   │   ├── page.tsx       # Landing page
│   │   ├── login/         # Login page
│   │   ├── register/      # Registration page
│   │   └── dashboard/     # Dashboard page
│   ├── components/        # React components
│   │   ├── layout/        # Layout components
│   │   └── modules/       # Module-specific dashboards
│   ├── context/           # React contexts (Auth)
│   └── lib/               # API client and utilities
│
├── server/                # Flask backend
│   ├── app.py            # Main Flask application
│   ├── config.py         # Configuration
│   ├── database.py       # MongoDB connection
│   ├── routes/           # API route handlers
│   │   ├── auth.py       # Authentication routes
│   │   ├── dairy.py      # Dairy module routes
│   │   ├── retail.py     # Retail module routes
│   │   ├── mama_mboga.py # Mama Mboga routes
│   │   └── salon.py      # Salon routes
│   ├── services/         # Business logic
│   │   └── ai_service.py # Gemini AI integration
│   └── utils/            # Helper functions
│
└── business_modules_design.md  # Technical design document
```

## 🔐 Security

- Passwords are hashed using bcrypt
- JWT tokens for secure authentication
- CORS configured for specific origins
- MongoDB indexes for performance
- Input validation on all endpoints

## 🤖 AI Features

The platform uses Google Gemini AI to provide:
- Production efficiency assessments
- Cost optimization suggestions
- Revenue improvement tips
- Module-specific business insights
- Personalized recommendations based on Kenyan business context

## 🐳 Docker Setup (Optional)

Docker configuration will be added for easy deployment.

## 📝 License

Built with ❤️ in Kenya by Ian Kabura Ngugi

## 🤝 Contributing

This is a proprietary project for Kenyan SMEs.

## 📧 Support

For support and inquiries, please check the documentation or contact the development team.
