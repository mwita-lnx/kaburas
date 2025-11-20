# Virtual Environment Setup for BizWrapped AI Backend

This guide explains how to set up and use a Python virtual environment for the BizWrapped AI backend.

## Why Use a Virtual Environment?

- **Isolation**: Keep project dependencies separate from system Python packages
- **Version Control**: Ensure consistent package versions across different environments
- **Clean Development**: Avoid conflicts between different Python projects
- **Easy Deployment**: Reproduce the exact environment on production servers

## Quick Setup

### Linux/Mac

```bash
# Make the setup script executable
chmod +x setup_venv.sh

# Run the setup script
./setup_venv.sh
```

### Windows

```cmd
# Run the setup script
setup_venv.bat
```

## Manual Setup

If you prefer to set up manually:

### 1. Create Virtual Environment

```bash
# Linux/Mac
python3 -m venv venv

# Windows
python -m venv venv
```

### 2. Activate Virtual Environment

```bash
# Linux/Mac
source venv/bin/activate

# Windows (Command Prompt)
venv\Scripts\activate.bat

# Windows (PowerShell)
venv\Scripts\Activate.ps1
```

### 3. Upgrade pip

```bash
pip install --upgrade pip
```

### 4. Install Dependencies

```bash
pip install -r requirements.txt
```

## Environment Configuration

1. Copy the example environment file:
   ```bash
   cp .env.example .env
   ```

2. Edit `.env` and add your configuration:
   ```env
   MONGO_URI=mongodb://localhost:27017/bizwrapped
   JWT_SECRET_KEY=your-secret-key-here
   GEMINI_API_KEY=your-gemini-api-key-here
   ```

## Running the Server

With the virtual environment activated:

```bash
python app.py
```

The server will start on `http://localhost:5000`

## Deactivating Virtual Environment

When you're done working:

```bash
deactivate
```

## Adding New Dependencies

1. Activate virtual environment
2. Install the package:
   ```bash
   pip install package-name
   ```
3. Update requirements.txt:
   ```bash
   pip freeze > requirements.txt
   ```

## Installed Packages

Current dependencies:

- **Flask** (3.0.0) - Web framework
- **Flask-CORS** (4.0.0) - Cross-Origin Resource Sharing
- **Flask-JWT-Extended** (4.6.0) - JWT authentication
- **pymongo** (4.6.1) - MongoDB driver
- **python-dotenv** (1.0.0) - Environment variable management
- **bcrypt** (4.1.2) - Password hashing
- **google-generativeai** (0.3.2) - Gemini AI integration
- **gunicorn** (21.2.0) - Production WSGI server

## Common Issues

### Issue: `python3: command not found`

**Solution**: Install Python 3.8 or higher from [python.org](https://www.python.org/downloads/)

### Issue: `pip: command not found` (after activation)

**Solution**:
```bash
python -m pip install --upgrade pip
```

### Issue: Permission denied on Linux/Mac

**Solution**:
```bash
chmod +x setup_venv.sh
```

### Issue: PowerShell execution policy error (Windows)

**Solution**:
```powershell
Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope CurrentUser
```

## Docker Alternative

If you prefer using Docker instead of a virtual environment, refer to `DOCKER_SETUP.md` in the root directory.

## Project Structure

```
server/
├── venv/                 # Virtual environment (git-ignored)
├── routes/              # API route modules
├── app.py              # Main application entry point
├── config.py           # Configuration settings
├── database.py         # Database connection
├── requirements.txt    # Python dependencies
├── .env               # Environment variables (git-ignored)
├── .env.example       # Example environment file
├── setup_venv.sh      # Linux/Mac setup script
├── setup_venv.bat     # Windows setup script
└── README_VENV.md     # This file
```

## Development Workflow

1. **Start work session**:
   ```bash
   cd server
   source venv/bin/activate  # or venv\Scripts\activate on Windows
   ```

2. **Make changes and test**:
   ```bash
   python app.py
   ```

3. **Add new dependencies** (if needed):
   ```bash
   pip install new-package
   pip freeze > requirements.txt
   ```

4. **End work session**:
   ```bash
   deactivate
   ```

## Production Deployment

For production, use gunicorn (already included in requirements.txt):

```bash
gunicorn -w 4 -b 0.0.0.0:5000 app:app
```

Or use the Docker setup for containerized deployment.

---

**Need help?** Check the main project documentation or create an issue on GitHub.
