#!/usr/bin/env python3
"""
Quick verification script for Groq Symptom Checker setup
"""

import os
import sys

def check_setup():
    print("\n" + "="*60)
    print("  🏥 Groq Symptom Checker - Setup Verification")
    print("="*60 + "\n")
    
    checks = []
    
    # Check files
    files = [
        'symptom_checker.html',
        'symptom_checker_advanced.html',
        'symptom_server.py',
        'SYMPTOM_CHECKER_README.md',
        'PROJECT_INDEX.md',
        'token.txt'
    ]
    
    print("📁 Checking files...")
    for f in files:
        exists = os.path.isfile(f)
        status = "✓" if exists else "✗"
        print(f"  {status} {f}")
        checks.append(exists)
    
    # Check token
    print("\n🔑 Checking API Token...")
    try:
        with open('token.txt', 'r') as f:
            token = f.read().strip()
            if len(token) > 20 and token.startswith('gsk_'):
                print(f"  ✓ Valid Groq token found ({len(token)} chars)")
            else:
                print(f"  ⚠️  Token format suspicious")
                checks.append(False)
    except:
        print("  ✗ Could not read token.txt")
        checks.append(False)
    
    # Check Python
    print("\n🐍 Checking Python...")
    version = f"{sys.version_info.major}.{sys.version_info.minor}"
    if sys.version_info >= (3, 7):
        print(f"  ✓ Python {version}")
    else:
        print(f"  ✗ Python {version} (need 3.7+)")
        checks.append(False)
    
    # Summary
    print("\n" + "="*60)
    if all(checks):
        print("✅ Setup Complete! Ready to start.\n")
        print("Next steps:")
        print("  1. Start server:  python3 symptom_server.py")
        print("  2. Open browser:  http://localhost:8084/symptom_checker_advanced.html")
        print("  3. Or use HTML:   symptom_checker.html")
    else:
        print("⚠️  Some checks failed. Fix issues above.\n")
        print("Common fixes:")
        print("  • Create token.txt: echo 'your-key' > token.txt")
        print("  • Install Python 3: https://python.org")
    print("="*60 + "\n")

if __name__ == '__main__':
    check_setup()
