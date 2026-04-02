#!/usr/bin/env python3
"""
Groq-powered Symptom Checker Server
Provides backend API for dynamic symptom assessment using Groq's Compound AI model
"""

import json
import os
from http.server import HTTPServer, SimpleHTTPRequestHandler
from urllib.parse import parse_qs, urlparse
import urllib.request
import urllib.error
import sys

API_KEY = None
GROQ_API_URL = "https://api.groq.com/openai/v1/chat/completions"


class SymptomCheckerHandler(SimpleHTTPRequestHandler):
    """HTTP handler for the symptom checker server"""

    def do_GET(self):
        """Handle GET requests"""
        if self.path == '/api/status':
            self.send_health_check()
        else:
            # Serve all non-API static files (html/css/js/glb/vendor assets, etc.)
            super().do_GET()

    def do_POST(self):
        """Handle POST requests for API endpoints"""
        parsed_path = urlparse(self.path)
        
        if parsed_path.path == '/api/generate-question':
            self.handle_generate_question()
        else:
            self.send_404()

    def handle_generate_question(self):
        """Handle symptom assessment and question generation"""
        content_length = int(self.headers.get('Content-Length', 0))
        body = self.rfile.read(content_length).decode('utf-8')
        
        try:
            data = json.loads(body)
            conversation_history = data.get('conversation', [])
            symptoms = data.get('symptoms', [])
            
            # Generate next question using Groq
            response = self.call_groq_api(conversation_history, symptoms)
            
            self.send_response(200)
            self.send_header('Content-Type', 'application/json')
            self.send_header('Access-Control-Allow-Origin', '*')
            self.end_headers()
            
            self.wfile.write(json.dumps(response).encode('utf-8'))
            
        except Exception as e:
            self.send_error_response(str(e))

    def call_groq_api(self, conversation_history, symptoms):
        """Call Groq API for symptom assessment"""
        
        system_prompt = f"""You are a medical symptom assessment AI. Your job is to:
1. Ask targeted medical questions to narrow down the diagnosis
2. Based on symptoms described, ask for clarification or additional symptoms
3. Ask about duration, severity, associated symptoms, and medical history
4. When you have gathered enough information (at least 3-4 exchanges or clear symptom pattern), provide a preliminary assessment
5. Always provide 3-4 specific response options for the user to choose from
6. Format your response as JSON with these exact fields:

{{
    "question": "Your question here?",
    "options": ["Option 1", "Option 2", "Option 3", "Option 4"],
    "isDiagnosis": false,
    "diagnosis": null,
    "explanation": null
}}

When you're ready to provide diagnosis:

{{
    "question": null,
    "options": [],
    "isDiagnosis": true,
    "diagnosis": "Likely condition/conditions",
    "explanation": "Detailed explanation and recommendations"
}}

Current symptoms gathered: {json.dumps(symptoms)}
Total exchanges: {len(conversation_history)}"""

        messages = [
            {
                "role": "system",
                "content": system_prompt
            },
            *conversation_history
        ]

        request_body = {
            "model": "groq/compound",
            "messages": messages,
            "temperature": 0.7,
            "max_tokens": 1024
        }

        try:
            req = urllib.request.Request(
                GROQ_API_URL,
                data=json.dumps(request_body).encode('utf-8'),
                headers={
                    'Authorization': f'Bearer {API_KEY}',
                    'Content-Type': 'application/json'
                }
            )

            with urllib.request.urlopen(req) as response:
                result = json.loads(response.read().decode('utf-8'))
                ai_response = result['choices'][0]['message']['content']
                
                # Parse AI response
                try:
                    import re
                    json_match = re.search(r'\{[\s\S]*\}', ai_response)
                    parsed_response = json.loads(json_match.group(0) if json_match else ai_response)
                except:
                    parsed_response = {
                        "question": ai_response,
                        "options": ["Yes", "No", "Maybe", "Not applicable"],
                        "isDiagnosis": False
                    }
                
                return parsed_response

        except urllib.error.HTTPError as e:
            error_body = e.read().decode('utf-8')
            raise Exception(f"Groq API Error: {error_body}")

    def send_health_check(self):
        """Send health check response"""
        self.send_response(200)
        self.send_header('Content-Type', 'application/json')
        self.send_header('Access-Control-Allow-Origin', '*')
        self.end_headers()
        
        response = {
            "status": "ok",
            "api_configured": API_KEY is not None,
            "service": "Groq Symptom Checker"
        }
        self.wfile.write(json.dumps(response).encode('utf-8'))

    def send_error_response(self, error_message):
        """Send error response"""
        self.send_response(400)
        self.send_header('Content-Type', 'application/json')
        self.send_header('Access-Control-Allow-Origin', '*')
        self.end_headers()
        
        response = {"error": error_message}
        self.wfile.write(json.dumps(response).encode('utf-8'))

    def send_404(self):
        """Send 404 response"""
        self.send_response(404)
        self.send_header('Content-Type', 'application/json')
        self.end_headers()
        
        response = {"error": "Not found"}
        self.wfile.write(json.dumps(response).encode('utf-8'))

    def end_headers(self):
        """Add CORS headers"""
        self.send_header('Access-Control-Allow-Origin', '*')
        self.send_header('Access-Control-Allow-Methods', 'GET, POST, OPTIONS')
        self.send_header('Access-Control-Allow-Headers', 'Content-Type')
        super().end_headers()

    def do_OPTIONS(self):
        """Handle CORS preflight requests"""
        self.send_response(200)
        self.end_headers()


def start_server(port=8084):
    """Start the symptom checker server"""
    global API_KEY
    
    # Load API key
    try:
        with open('token.txt', 'r') as f:
            API_KEY = f.read().strip()
            if not API_KEY:
                print("❌ Error: token.txt is empty")
                sys.exit(1)
            print("✓ API key loaded from token.txt")
    except FileNotFoundError:
        print("❌ Error: token.txt not found")
        print("Please create token.txt with your Groq API key")
        sys.exit(1)

    # Change to the project directory
    os.chdir('/Users/muhammadsodiq/Downloads/project2')

    server_address = ('', port)
    httpd = HTTPServer(server_address, SymptomCheckerHandler)
    
    print(f"""
╔════════════════════════════════════════════════════════════╗
║     🏥 Groq AI Symptom Checker Server Started             ║
╚════════════════════════════════════════════════════════════╝

📍 Server: http://localhost:{port}
📄 Open: http://localhost:{port}/symptom_checker.html

✓ API Key: Configured
✓ Model: groq/compound
✓ Service: Ready

Press Ctrl+C to stop the server
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
""")
    
    try:
        httpd.serve_forever()
    except KeyboardInterrupt:
        print("\n\n📴 Server stopped by user")
        httpd.server_close()


if __name__ == '__main__':
    port = int(sys.argv[1]) if len(sys.argv) > 1 else 8084
    start_server(port)
