#!/bin/bash

# 360 Ghar - Quick Start Guide

echo "360 Ghar - AI Property Search Assistant"
echo "========================================"
echo ""

# Check if node_modules exists
if [ ! -d "node_modules" ]; then
  echo "📦 Installing dependencies..."
  npm install
fi

# Check if .env exists
if [ ! -f ".env" ]; then
  echo ""
  echo "⚠️  Missing .env file!"
  echo ""
  echo "To run the app, you need to:"
  echo "1. Sign up at https://openrouter.ai (free, no credit card)"
  echo "2. Copy .env.example to .env"
  echo "3. Add your OpenRouter API key to .env"
  echo ""
  echo "Quick setup:"
  echo "  cp .env.example .env"
  echo "  # Edit .env and add your API key"
  echo ""
  exit 1
fi

echo "✅ Configuration found!"
echo ""
echo "🚀 Starting development server..."
echo ""
echo "The app will open at: http://localhost:5173"
echo ""

npm run dev
