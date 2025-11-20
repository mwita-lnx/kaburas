# Quick Start Guide

## 🚀 Get Started in 5 Minutes

### Step 1: Install MongoDB (if not installed)

```bash
# Ubuntu/Debian
sudo apt-get install -y mongodb

# Start MongoDB
sudo systemctl start mongod
sudo systemctl enable mongod
```

### Step 2: Setup Backend

```bash
cd /home/lnx/Desktop/kaburas/server

# Create and activate virtual environment
python3 -m venv venv
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# The .env file is already created, just add your Gemini API key
# Edit the file and replace 'your-gemini-api-key-here' with your actual key
nano .env
```

**Get Gemini API Key:**
1. Go to [https://ai.google.dev/](https://ai.google.dev/)
2. Click "Get API Key"
3. Create a new API key
4. Copy and paste it in your `.env` file

### Step 3: Setup Frontend

```bash
cd /home/lnx/Desktop/kaburas/client

# Install dependencies
npm install
```

### Step 4: Run the Application

**Terminal 1 - Backend:**
```bash
cd /home/lnx/Desktop/kaburas/server
source venv/bin/activate
python app.py
```

You should see:
```
 * Running on http://0.0.0.0:5000
```

**Terminal 2 - Frontend:**
```bash
cd /home/lnx/Desktop/kaburas/client
npm run dev
```

You should see:
```
  ▲ Next.js 16.0.3
  - Local:        http://localhost:3000
```

### Step 5: Access the Application

Open your browser and navigate to:
```
http://localhost:3000
```

## 🎯 Test the Application

### 1. Register a New Account

1. Click "Get Started" or "Sign up"
2. Fill in your personal information
3. Choose a business module (e.g., Dairy Farming)
4. Enter your business name
5. Click "Create Account"

### 2. Access Your Dashboard

You'll be automatically redirected to your business dashboard based on the module you selected.

### 3. Test Dairy Module

If you selected Dairy:
- You'll see Today's Production, Revenue, Active Cows, and Weekly Average cards
- Click "Record Today's Production" to add production data
- Click "Add New Cow" to register cows
- Click "View Analytics" for AI-powered insights

## 📝 API Testing with curl

### Register a User

```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "farmer@example.com",
    "password": "password123",
    "first_name": "John",
    "last_name": "Doe",
    "phone": "+254712345678",
    "business": {
      "name": "Doe Dairy Farm",
      "type": "dairy",
      "location": "Nakuru"
    }
  }'
```

### Login

```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "farmer@example.com",
    "password": "password123"
  }'
```

Copy the `access_token` from the response.

### Get Dashboard (Authenticated)

```bash
curl -X GET http://localhost:5000/api/dairy/dashboard \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN_HERE"
```

## 🐛 Troubleshooting

### MongoDB Connection Error

**Error:** `Failed to connect to MongoDB`

**Solution:**
```bash
# Check if MongoDB is running
sudo systemctl status mongod

# Start MongoDB if not running
sudo systemctl start mongod
```

### Port Already in Use

**Error:** `Port 5000 is already in use`

**Solution:**
```bash
# Find and kill the process using port 5000
sudo lsof -t -i:5000 | xargs kill -9

# Or change the port in server/.env
PORT=5001
```

### Gemini API Error

**Error:** `AI service not configured`

**Solution:**
- Make sure you've added your Gemini API key to `server/.env`
- The key should be on the line: `GEMINI_API_KEY=your-actual-key-here`
- Restart the Flask server after updating

### CORS Error

**Error:** `CORS policy: No 'Access-Control-Allow-Origin' header`

**Solution:**
- Make sure both frontend and backend are running
- Check that frontend is on http://localhost:3000
- Check that CORS_ORIGINS in config.py includes your frontend URL

## 🎉 Success!

You should now have:
- ✅ Backend running on http://localhost:5000
- ✅ Frontend running on http://localhost:3000
- ✅ MongoDB connected
- ✅ Able to register and login
- ✅ Access to your business dashboard

## 📚 Next Steps

1. Explore the Dairy Dashboard
2. Add some cows to your farm
3. Record daily production
4. View AI-powered analytics
5. Check the README.md for full documentation

Happy farming! 🐄🥛
