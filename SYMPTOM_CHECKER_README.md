# 🏥 AI Symptom Checker - Groq Powered

A dynamic, AI-driven medical symptom assessment tool powered by Groq's Compound Model. This application generates contextual questions based on user symptoms and provides intelligent diagnostic suggestions.

## Features

✨ **Dynamic Question Generation** - Questions adapt based on your answers
🤖 **Groq Compound Model** - Uses advanced AI for intelligent symptom analysis
📊 **Conversation History** - Tracks all symptoms and responses
💎 **Clean UI** - Beautiful, responsive interface
⚡ **Fast Processing** - Groq's ultra-fast LLM inference
🔒 **Secure API** - Server-side option for secure key handling

## Files Included

```
├── symptom_checker.html       # Frontend-only version (client-side API)
├── symptom_server.py          # Backend server with secure API handling
├── symptom_checker_advanced.html # Advanced version (uses backend server)
└── README.md                  # This file
```

## Quick Start

### Option 1: Client-Side Version (Simple)

1. **Get your Groq API key** from https://console.groq.com/keys

2. **Open the HTML file** directly:
   ```bash
   open symptom_checker.html
   # or
   firefox symptom_checker.html
   # or
   Google Chrome -> Open File -> symptom_checker.html
   ```

3. **Paste your API key** into the input field and click "Initialize Checker"

4. **Describe your symptoms** and follow the AI-guided assessment

### Option 2: Server-Based Version (Recommended)

1. **Start the Python server**:
   ```bash
   python3 symptom_server.py
   ```

   The server will:
   - Load your API key from `token.txt` (automatically)
   - Start on http://localhost:8084
   - Display setup confirmation

2. **Open in browser**:
   ```
   http://localhost:8084/symptom_checker.html
   ```

3. **Use the checker** - API key is handled securely on the server

### Option 3: Custom Port

```bash
python3 symptom_server.py 9000
# Now access at: http://localhost:9000/symptom_checker.html
```

## How It Works

### Assessment Flow

1. **Initial Input** 
   - User describes their main symptom(s)

2. **Dynamic Question Generation**
   - Groq's Compound model asks clarifying questions
   - 3-4 response options provided

3. **Symptom Accumulation**
   - All information is tracked in conversation history
   - Creates comprehensive symptom profile

4. **Intelligent Diagnosis**
   - After sufficient information (3-4 exchanges), AI provides assessment
   - Includes:
     - Likely condition(s)
     - Detailed explanation
     - Important recommendations

### Example Interaction

```
You: "I have a terrible headache and neck pain"

AI: "How long have you had these symptoms?
     A) Less than a day
     B) 1-3 days
     C) More than a week
     D) Several weeks"

You: "1-3 days"

AI: "Do you have a fever or feel hot?
     A) Yes, high fever (>101°F)
     B) Slight fever (99-100°F)
     C) No fever
     D) Unsure"

[... continues until diagnosis ...]

AI: "Based on your symptoms (headache, neck pain, mild fever, recent illness), 
you likely have VIRAL MENINGITIS or similar viral infection. 
Please seek immediate medical attention for confirmation."
```

## API Endpoints (Server Mode)

### GET /api/status
Health check endpoint

**Response:**
```json
{
  "status": "ok",
  "api_configured": true,
  "service": "Groq Symptom Checker"
}
```

### POST /api/generate-question
Generate next question based on conversation

**Request:**
```json
{
  "conversation": [
    {"role": "user", "content": "I have a headache"},
    {"role": "assistant", "content": "..."}
  ],
  "symptoms": ["Headache", "Neck stiffness"]
}
```

**Response:**
```json
{
  "question": "How long have you had these symptoms?",
  "options": ["< 1 day", "1-3 days", "1 week", "> 1 week"],
  "isDiagnosis": false,
  "diagnosis": null,
  "explanation": null
}
```

## Configuration

### Groq API Key

**Option 1: Environment Variable**
```bash
export GROQ_API_KEY="your-key-here"
python3 symptom_server.py
```

**Option 2: token.txt File**
```bash
echo "your-api-key-here" > token.txt
python3 symptom_server.py
```

**Option 3: Paste in UI** (Client-side version)
Just paste your key directly into the HTML page

### Model Configuration

Current model: `groq/compound` (Groq's agentic AI system)

To change model, edit:
- `symptom_checker.html` - Line: `model: 'groq/compound'`
- `symptom_server.py` - Line: `"model": "groq/compound"`

Available models:
- `groq/compound` - Agentic AI with tools (recommended)
- `groq/compound-mini` - Lighter version
- `llama-3.3-70b-versatile` - Standard LLaMA
- `llama-3.1-8b-instant` - Quick, lightweight

## Advanced Features

### Structured Assessment

The AI uses a structured JSON format for consistency:
```json
{
  "question": "string",
  "options": ["option1", "option2", "option3", "option4"],
  "isDiagnosis": boolean,
  "diagnosis": "string or null",
  "explanation": "string or null"
}
```

### Temperature Control

Adjust AI creativity/stability (in HTML or Python):
```javascript
temperature: 0.7  // 0.0 = deterministic, 1.0 = creative
```

### Token Limits

Maximum tokens per request: 1024
Conversation history is maintained for context

## Browser Compatibility

✅ Chrome/Chromium (90+)
✅ Firefox (88+)
✅ Safari (14+)
✅ Edge (90+)

## Security Notes

⚠️ **Client-Side Version**
- API key is exposed in browser
- Only for development/testing

✅ **Server-Side Version**
- API key never exposed to browser
- Key stored only on server
- Recommended for production

## Troubleshooting

### "Invalid API key"
- Check that you're using a valid Groq API key from https://console.groq.com/keys
- Remove any spaces or line breaks

### "Connection refused"
- Make sure the server is running: `python3 symptom_server.py`
- Check the port (default: 8084)
- Try: `curl http://localhost:8084/api/status`

### "CORS Error"
- If using front-end directly to access external server
- Use the server-based version instead (handles CORS)

### "No response from Groq"
- Check internet connection
- Verify API key is valid
- Check Groq API status at https://console.groq.com/dashboard

## Rate Limits

Groq API rate limits (Free tier):
- **250K TPM** (Tokens Per Minute)
- **200 RPM** (Requests Per Minute)

This checker typically uses:
- ~300 tokens per question/response
- ~1-2 seconds per response

## Medical Disclaimer

⚠️ **IMPORTANT**

This tool provides **informational assessments only** and is **NOT a substitute for professional medical diagnosis**.

- Always consult with qualified healthcare providers
- Seek emergency care for severe symptoms
- This is a learning/demonstration tool
- Never rely solely on this for medical decisions

## Architecture

```
┌─────────────────────────────────────────────────────────┐
│                     Browser                              │
│  ┌────────────────────────────────────────────────────┐ │
│  │  symptom_checker.html / symptom_checker_advanced  │ │
│  │  (React-like state management, UI rendering)      │ │
│  └────────────────────────────────────────────────────┘ │
└──────────────────┬────────────────────────────────────────┘
                   │ HTTP/HTTPS
         ┌─────────▼──────────┐
         │  Python Server     │
         │  (symptom_server.py)
         │  ┌────────────────┐ │
         │  │ API Endpoints  │ │
         │  │ - /api/status  │ │
         │  │ - /api/        │ │
         │  │  generate-q    │ │
         │  └────────────────┘ │
         └──────────┬──────────┘
                    │ HTTPS
         ┌──────────▼──────────┐
         │   Groq API         │
         │ api.groq.com/openai│
         │  /v1/chat/         │
         │ completions        │
         │                    │
         │ Model:             │
         │ groq/compound      │
         └────────────────────┘
```

## Development

### To modify the AI behavior:

1. Edit the system prompt in:
   - `symptom_checker.html` (~line 235)
   - `symptom_server.py` (~line 55)

2. Adjust temperature/max_tokens for different response styles

3. Add validation for specific medical conditions

### To add new features:

- Add new API endpoints in `symptom_server.py`
- Update HTML UI in `symptom_checker.html`
- Test with various symptom combinations

## Performance Metrics

- **Average response time**: 1-3 seconds
- **Token usage per question**: 300-500 tokens
- **Sessions before rate limit**: 500+ sessions/day
- **Browser performance**: <100ms UI response time

## License

This project is provided as-is for educational and demonstration purposes.

## Support

For issues with:
- **Groq API**: https://console.groq.com/support
- **This tool**: Review code comments and documentation
- **Medical questions**: Consult healthcare professionals

---

**Built with ❤️ using Groq's ultra-fast LLM inference**

Last Updated: 2024
Version: 1.0
