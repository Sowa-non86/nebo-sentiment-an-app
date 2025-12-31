# Nebo Mental Health Companion - Setup Guide

## Overview
Nebo Mental Health Companion is a comprehensive mental health application that combines AI-powered voice interaction, mood tracking, journaling, and personalized mental health support. This project is based on the senti-metal repository and includes all integrated components.

## Project Structure

```
nebo-mental-health-companion/
├── src/
│   ├── components/
│   │   ├── Avatar/          # Avatar components for voice interaction
│   │   ├── Chat/            # Chat interface components
│   │   ├── Layout/          # Layout components (Navbar, AmbientBackground)
│   │   └── UI/              # Reusable UI components
│   ├── pages/
│   │   ├── DashboardPage.jsx     # Main dashboard
│   │   ├── JournalPage.jsx       # Journal entry page
│   │   ├── LoginPage.jsx         # Login page
│   │   ├── RegisterPage.jsx      # Registration page
│   │   └── ProfilePage.jsx       # User profile
│   ├── context/
│   │   ├── AuthContext.jsx       # Authentication context
│   │   └── ThemeContext.jsx      # Theme management
│   ├── api/
│   │   └── axiosConfig.js        # API configuration
│   ├── hooks/
│   │   └── useSpeechToText.js    # Speech-to-text hook
│   ├── utils/
│   │   ├── moodThemeMap.js       # Mood-based theme mapping
│   │   └── validators.js         # Form validators
│   ├── firebase.js               # Firebase configuration
│   ├── App.js                    # Main App component
│   └── index.js                  # Entry point
├── public/                       # Static assets
├── backend/                      # Backend server
│   ├── app.py                    # Flask application
│   ├── requirements.txt          # Python dependencies
│   └── serviceAccountKey.json    # Firebase service account
├── Voicing model(UTAURA)/        # Voice model integration
│   ├── main.py                   # Voice model main script
│   ├── utaura_tts.py            # Text-to-speech implementation
│   ├── requirements.txt          # Voice model dependencies
│   └── config/                   # Configuration files
├── package.json                  # NPM dependencies
├── tailwind.config.js            # Tailwind CSS configuration
└── SETUP.md                      # This file
```

## Prerequisites

- Node.js (v14 or higher)
- npm or yarn
- Python 3.8+ (for backend and voice model)
- Firebase account (already configured)
- Google Cloud project with Vertex AI API enabled (for Gemini)
- Billing enabled on the Google Cloud project (required for Vertex AI requests)
- ElevenLabs API key (optional, for voice synthesis)

## Installation

### 1. Frontend Setup

```bash
# Navigate to the project directory
cd nebo-mental-health-companion

# Install dependencies
npm install

# Start the development server
npm start
```

The app will open at `http://localhost:3000`

### 2. Backend Setup

```bash
# Navigate to backend directory
cd backend

# Create a Python virtual environment
python -m venv venv

# Activate the virtual environment
# On Windows:
venv\Scripts\activate
# On macOS/Linux:
source venv/bin/activate

# Install Python dependencies
pip install -r requirements.txt

# Create backend/.env from the example (DO NOT COMMIT your real .env)
# 1) Copy backend/.env.example -> backend/.env
# 2) Fill in GOOGLE_CLOUD_PROJECT / VERTEX_LOCATION / VERTEX_GEMINI_MODEL
# 3) Set GOOGLE_APPLICATION_CREDENTIALS to your service account JSON path

# Run the backend server
python app.py
```

The backend will run on `http://localhost:5000`

### 3. Voice Model Setup

```bash
# Navigate to voice model directory
cd "Voicing model(UTAURA)"

# Create a Python virtual environment
python -m venv venv

# Activate the virtual environment
# On Windows:
venv\Scripts\activate
# On macOS/Linux:
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# Copy your ElevenLabs API key to config
# Edit config files as needed

# Run the voice model
python main.py
```

## Configuration

### Firebase Setup
The Firebase configuration is already in `src/firebase.js` with the project ID: `nebo-120d3`

### Backend API
The backend is configured to run on `http://localhost:5000`. Update `src/api/axiosConfig.js` if you change the backend URL.

### Voice Model
Update the voice model configuration in `Voicing model(UTAURA)/config/` with your ElevenLabs API credentials.

## Key Features

### Authentication
- User registration and login with Firebase
- Secure authentication context
- Protected routes

### Dashboard
- User mood tracking
- Quick mood input with voice
- Mood history visualization
- Mental health resources

### Journal
- Create and save journal entries
- Voice-to-text journaling
- Search and filter entries
- Mood-based journal views

### Voice Interaction
- Speech-to-text input
- Text-to-speech responses using ElevenLabs
- Natural voice conversations with the mental health companion
- Avatar animation during voice interactions

### Profile
- User profile management
- Mental health preferences
- Privacy settings
- Data export

## Development

### Running Tests
```bash
npm test
```

### Building for Production
```bash
npm run build
```

### Code Structure

**Components:**
- Modular and reusable React components
- Context API for state management
- Custom hooks for functionality

**Styling:**
- Tailwind CSS for responsive design
- Theme context for dark/light mode
- Ambient background effects

**API:**
- Axios for HTTP requests
- Firebase for authentication and database
- Backend Flask API for AI/ML features

## Available Routes

- `/` - Redirects to login
- `/login` - User login page
- `/register` - User registration page
- `/dashboard` - Main dashboard (protected)
- `/journal` - Journal page (protected)
- `/profile` - User profile (protected)

## Environment Variables

Create a `.env` file in the root directory:

```
REACT_APP_API_URL=http://localhost:5000
REACT_APP_FIREBASE_PROJECT_ID=nebo-120d3
```

## Troubleshooting

### Voice Model Issues
- Ensure ElevenLabs API key is configured
- Check Python version compatibility
- Verify all Python dependencies are installed

### Firebase Connection Issues
- Check internet connection
- Verify Firebase configuration in `src/firebase.js`
- Check Firebase project rules and permissions

### Backend Connection Issues
- Ensure backend server is running on port 5000
- Check `src/api/axiosConfig.js` for correct URL
- Verify Flask server is not blocked by firewall

## Support

For issues and questions, refer to:
- Original repository: https://github.com/Sowa-non86/senti-metal.git
- Firebase documentation: https://firebase.google.com/docs
- ElevenLabs API: https://elevenlabs.io/docs

## License

This project is based on the senti-metal repository. Refer to the original repository for license information.

## Contributing

1. Create a feature branch
2. Make your changes
3. Test thoroughly
4. Submit a pull request

---

**Project Name:** Nebo Mental Health Companion  
**Version:** 1.0.0  
**Last Updated:** December 2024
