#!/bin/bash

# 🏥 Groq Symptom Checker - Quick Start Guide
# This script helps you start the symptom checker

set -e

echo "╔════════════════════════════════════════════════════════════╗"
echo "║     🏥 Groq AI Symptom Checker - Quick Start             ║"
echo "╚════════════════════════════════════════════════════════════╝"
echo ""

# Check if token.txt exists
if [ ! -f "token.txt" ]; then
    echo "❌ Error: token.txt not found"
    echo ""
    echo "📋 Setup Instructions:"
    echo "1. Get your API key from: https://console.groq.com/keys"
    echo "2. Create token.txt in this directory:"
    echo "   echo 'your-api-key-here' > token.txt"
    echo ""
    exit 1
fi

# Check Python
if ! command -v python3 &> /dev/null; then
    echo "❌ Error: Python 3 not found"
    echo "Please install Python 3 from https://python.org"
    exit 1
fi

echo "✓ Configuration OK"
echo ""
echo "🚀 Starting Server..."
echo ""
echo "Available Options:"
echo "1. Basic Client-Side Version (no server needed)"
echo "   → Open: symptom_checker.html"
echo "   → Paste API key directly in browser"
echo ""
echo "2. Advanced Server-Based (RECOMMENDED)"
echo "   → Starting now..."
echo "   → Open: http://localhost:8084/groq_symptom_checker.html"
echo ""

# Start the Python server
python3 symptom_server.py 8084

