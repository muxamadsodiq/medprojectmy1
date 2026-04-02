#!/usr/bin/env bash

# Make start script executable
chmod +x start_symptom_checker.sh

echo "✓ Setup complete!"
echo ""
echo "📖 Next Steps:"
echo ""
echo "Option 1: Start with Python Server (Recommended)"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "  bash start_symptom_checker.sh"
echo "  Then open: http://localhost:8084/symptom_checker_advanced.html"
echo ""
echo "Option 2: Client-Side Only (No Server)"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "  open symptom_checker.html"
echo "  (Paste your API key in the input field)"
echo ""
echo "Option 3: Using Python Directly"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "  python3 symptom_server.py"
echo "  Then open: http://localhost:8084"
echo ""
echo "📚 Documentation: Read SYMPTOM_CHECKER_README.md"
