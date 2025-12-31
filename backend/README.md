# Backend (Flask) — Nebo

This folder contains the Flask API used by the React app.

## Endpoints

- `POST /api/chat`
  - Body: `{ "message": "...", "uid": "optional" }`
  - Returns: `{ response, mood, meta }`
- `POST /api/voice`
  - Body: `{ "text": "...", "mood": "neutral" }`
  - Returns: `audio/mpeg` (ElevenLabs)

## Gemini via Vertex AI (Google Cloud)

The backend calls Gemini **via Vertex AI**.

1) Enable APIs in your Google Cloud project:
- Vertex AI API (`aiplatform.googleapis.com`)

2) Billing:
- Vertex AI requests require billing enabled on the project.

3) Local authentication (recommended):
- Create a service account with at least **Vertex AI User**
- Download the JSON key (DO NOT COMMIT)
- Set `GOOGLE_APPLICATION_CREDENTIALS` to the JSON path

## Environment variables

Copy the example file:

- `backend/.env.example` → `backend/.env`

Required:
- `GOOGLE_CLOUD_PROJECT`
- `VERTEX_LOCATION` (e.g. `us-central1`)
- `VERTEX_GEMINI_MODEL` (e.g. `gemini-1.5-flash`)
- `GOOGLE_APPLICATION_CREDENTIALS`

Optional:
- `ELEVEN_API_KEY`
- `PORT` (default `5000`)

## Run

```bash
cd backend
python -m venv venv
# Windows:
venv\Scripts\activate
pip install -r requirements.txt
python app.py
```

Server:
- http://127.0.0.1:5000
