#!/bin/bash

# BizWrapped AI Backend - Virtual Environment Setup Script
# This script creates a Python virtual environment and installs dependencies

echo "🚀 Setting up BizWrapped AI Backend Virtual Environment..."

# Check if Python 3 is installed
if ! command -v python3 &> /dev/null; then
    echo "❌ Python 3 is not installed. Please install Python 3.8 or higher."
    exit 1
fi

# Display Python version
echo "✅ Found Python: $(python3 --version)"

# Create virtual environment
echo "📦 Creating virtual environment..."
python3 -m venv venv

if [ $? -ne 0 ]; then
    echo "❌ Failed to create virtual environment"
    exit 1
fi

echo "✅ Virtual environment created successfully"

# Activate virtual environment
echo "🔧 Activating virtual environment..."
source venv/bin/activate

# Upgrade pip
echo "⬆️  Upgrading pip..."
pip install --upgrade pip

# Install dependencies
echo "📥 Installing dependencies from requirements.txt..."
pip install -r requirements.txt

if [ $? -ne 0 ]; then
    echo "❌ Failed to install dependencies"
    exit 1
fi

echo ""
echo "✅ Setup complete!"
echo ""
echo "📝 Next steps:"
echo "   1. Activate the virtual environment:"
echo "      source venv/bin/activate"
echo ""
echo "   2. Set up your .env file with required variables:"
echo "      - MONGO_URI"
echo "      - JWT_SECRET_KEY"
echo "      - GEMINI_API_KEY"
echo ""
echo "   3. Run the server:"
echo "      python app.py"
echo ""
echo "   To deactivate the virtual environment later, run:"
echo "      deactivate"
echo ""
