# Docker Setup Guide

This guide explains how to run BizWrapped AI using Docker and Docker Compose.

## Prerequisites

- Docker (v20.10 or higher)
- Docker Compose (v2.0 or higher)

## Quick Start

1. **Clone the repository and navigate to the project directory**

```bash
cd kaburas
```

2. **Create environment file**

```bash
cp .env.example .env
```

3. **Edit the .env file and add your credentials**

```bash
# Required: Add your Google Gemini API key
GEMINI_API_KEY=your-actual-gemini-api-key

# Optional: Change the JWT secret for production
JWT_SECRET_KEY=your-secure-random-secret-key
```

4. **Build and start all services**

```bash
docker-compose up --build
```

This will start:
- MongoDB on port 27017
- Flask backend on port 5000
- Next.js frontend on port 3000

5. **Access the application**

- Frontend: http://localhost:3000
- Backend API: http://localhost:5000
- API Health Check: http://localhost:5000/api/health

## Docker Commands

### Start services
```bash
docker-compose up
```

### Start services in background
```bash
docker-compose up -d
```

### Stop services
```bash
docker-compose down
```

### View logs
```bash
# All services
docker-compose logs -f

# Specific service
docker-compose logs -f backend
docker-compose logs -f frontend
docker-compose logs -f mongodb
```

### Rebuild services
```bash
docker-compose up --build
```

### Stop and remove all containers, networks, and volumes
```bash
docker-compose down -v
```

## Development Mode

For development with hot reload:

### Backend (Flask)
```bash
cd server
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
pip install -r requirements.txt
python app.py
```

### Frontend (Next.js)
```bash
cd client
npm install
npm run dev
```

### MongoDB (keep using Docker)
```bash
docker-compose up mongodb
```

## Production Deployment

For production deployment:

1. **Update environment variables**
   - Set `FLASK_ENV=production`
   - Use a strong `JWT_SECRET_KEY`
   - Use production MongoDB credentials

2. **Use production-ready MongoDB**
   - Consider using MongoDB Atlas or a managed database
   - Update `MONGODB_URI` in `.env`

3. **Enable HTTPS**
   - Set up a reverse proxy (nginx, Caddy, Traefik)
   - Configure SSL certificates

4. **Scale services**
```bash
docker-compose up --scale backend=3
```

## Troubleshooting

### MongoDB connection issues
```bash
# Check if MongoDB is running
docker-compose ps

# Check MongoDB logs
docker-compose logs mongodb

# Restart MongoDB
docker-compose restart mongodb
```

### Backend not connecting to MongoDB
- Ensure MongoDB is healthy: `docker-compose ps`
- Check backend logs: `docker-compose logs backend`
- Verify MONGODB_URI in .env file

### Frontend not connecting to backend
- Check if backend is running: `curl http://localhost:5000/api/health`
- Verify NEXT_PUBLIC_API_URL in .env
- Check CORS settings in backend

### Port conflicts
If ports 3000, 5000, or 27017 are already in use:
1. Stop the conflicting service
2. Or modify ports in `docker-compose.yml`

## Data Persistence

MongoDB data is stored in Docker volumes:
- `mongodb_data`: Database files
- `mongodb_config`: Configuration files

To backup MongoDB data:
```bash
docker-compose exec mongodb mongodump --out /backup
```

To restore MongoDB data:
```bash
docker-compose exec mongodb mongorestore /backup
```

## Health Checks

All services include health checks:
- Backend: http://localhost:5000/api/health
- Frontend: http://localhost:3000
- MongoDB: Internal Docker health check

Check service health:
```bash
docker-compose ps
```

## Network Architecture

All services run in the `bizwrapped-network` bridge network:
- Services can communicate using service names
- Frontend → Backend: `http://backend:5000`
- Backend → MongoDB: `mongodb://mongodb:27017`

## Security Notes

⚠️ **Important for Production:**

1. Change default MongoDB credentials
2. Use strong JWT_SECRET_KEY
3. Enable authentication on MongoDB
4. Use environment-specific .env files
5. Don't commit .env files to version control
6. Use Docker secrets for sensitive data
7. Enable HTTPS/SSL
8. Configure firewall rules
9. Regular security updates
10. Use non-root users in containers
