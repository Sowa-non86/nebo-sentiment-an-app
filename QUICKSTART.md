# Quick Start Guide - Nebo Mental Health Companion

## 🚀 Get Up and Running in 5 Minutes

### Prerequisites Check
```bash
# Check Node.js version (should be 14+)
node --version

# Check npm version
npm --version

# Check Python version (for backend - should be 3.8+)
python --version
```

## Option 1: Frontend Only (Recommended for Testing UI)

Perfect for testing the interface and UI without setting up the backend.

```bash
# 1. Navigate to project
cd e:\PROGRAMMING\JAVA\React_js_Prog\nebo-mental-health-companion

# 2. Start the app
npm start
```

The app opens automatically at `http://localhost:3000`

**Note:** Voice features and backend API calls won't work without the backend server running.

## Option 2: Full Stack Setup (Frontend + Backend)

For complete functionality including voice interaction.

### Terminal 1: Frontend
```bash
cd e:\PROGRAMMING\JAVA\React_js_Prog\nebo-mental-health-companion
npm start
```
Runs on: `http://localhost:3000`

### Terminal 2: Backend API
```bash
cd e:\PROGRAMMING\JAVA\React_js_Prog\nebo-mental-health-companion\backend

# Create virtual environment
python -m venv venv

# Activate it (Windows)
venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Start the server
python app.py
```
Runs on: `http://localhost:5000`

### Terminal 3: Voice Model (Optional)
```bash
cd "e:\PROGRAMMING\JAVA\React_js_Prog\nebo-mental-health-companion\Voicing model(UTAURA)"

# Create virtual environment
python -m venv venv

# Activate it (Windows)
venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Start voice model
python main.py
```

## 📝 First Time Setup Checklist

- [ ] Node.js v14+ installed
- [ ] Python 3.8+ installed
- [ ] Dependencies installed: `npm install`
- [ ] Backend dependencies installed: `pip install -r requirements.txt`
- [ ] Firebase config present: `src/firebase.js`
- [ ] Backend running on port 5000
- [ ] Frontend running on port 3000

## 🎯 Test the App

### 1. Test Authentication
1. Open http://localhost:3000
2. Click "Register" 
3. Create a test account
4. Login with your credentials
5. You should see the Dashboard

### 2. Test UI Components
- Navigate through Dashboard, Journal, and Profile
- Try clicking buttons and inputs
- Check dark/light mode toggle if available

### 3. Test Voice (if backend is running)
1. Go to Dashboard
2. Look for voice input button
3. Click and speak your mood
4. Should see transcription appear
5. Listen for voice response

## 📂 Important Files Overview

```
Project Root
├── src/App.js                    # Main app component with routes
├── src/firebase.js               # Firebase configuration
├── public/index.html             # HTML entry point
├── backend/app.py                # Flask server
├── Voicing model/main.py         # Voice model
├── SETUP.md                      # Detailed setup guide
├── VOICE_INTEGRATION.md          # Voice model guide
└── README.md                     # Full documentation
```

## 🔧 Common Issues & Solutions

### "npm start" fails
```bash
# Clear cache and reinstall
rm -r node_modules package-lock.json
npm install
npm start
```

### Port 3000 already in use
```bash
# Use different port
PORT=3001 npm start
```

### Backend connection error
- Verify backend is running: `python backend/app.py`
- Check URL in `src/api/axiosConfig.js`
- Ensure port 5000 is not blocked by firewall

### Firebase authentication error
- Check internet connection
- Verify Firebase config in `src/firebase.js`
- Check Firebase rules in console

### Voice not working
- Verify backend is running
- Check browser microphone permissions
- Ensure ElevenLabs API key is configured in backend
- Check browser console for errors (F12)

## 📊 Project Structure at a Glance

```
Components
├── Authentication (Login/Register)
├── Dashboard (Main interface)
├── Journal (Entry management)
├── Profile (User settings)
└── Chat/Voice (Interaction)

Features
├── User Authentication (Firebase)
├── Mood Tracking
├── Journal Entries
├── Voice Chat (TTS/STT)
├── Theme Switching
└── Responsive Design
```

## 🎓 Next Steps

1. **Explore the Code**
   - Start with `src/App.js` to understand routing
   - Check `src/components/` for UI components
   - Review `src/context/` for state management

2. **Customize**
   - Change colors in `tailwind.config.js`
   - Modify components in `src/components/`
   - Update Firebase config for your project

3. **Add Features**
   - New pages in `src/pages/`
   - New components in `src/components/`
   - New API routes in `backend/app.py`

4. **Deploy**
   - Frontend: Deploy to Vercel, Netlify, or Firebase Hosting
   - Backend: Deploy to Heroku, AWS, or your server
   - Voice Model: Deploy with backend

## 📚 Documentation Files

- **README.md** - Complete feature overview
- **SETUP.md** - Detailed installation guide
- **VOICE_INTEGRATION.md** - Voice model integration details
- **backend/README.md** - Backend API documentation
- **Voicing model/README.md** - Voice model documentation

## 🆘 Still Need Help?

1. Check the detailed guides:
   - [Complete Setup Guide](SETUP.md)
   - [Voice Integration Guide](VOICE_INTEGRATION.md)

2. Review original repository:
   - https://github.com/Sowa-non86/senti-metal.git

3. Common documentation:
   - React: https://react.dev
   - Firebase: https://firebase.google.com/docs
   - Tailwind: https://tailwindcss.com/docs

## 💡 Pro Tips

### Development Server
```bash
# Auto-reload on file changes (already enabled)
npm start

# Build for production (when ready to deploy)
npm run build

# Run tests
npm test
```

### Code Organization
- Keep components small and focused
- Use context for global state (Auth, Theme)
- Use custom hooks for logic (useSpeechToText)
- Follow the existing folder structure

### Best Practices
- Use environment variables for sensitive data
- Test before deploying to production
- Keep git commits small and meaningful
- Document major changes

---

**Happy coding! 🎉**

For detailed information, see [README.md](README.md) and [SETUP.md](SETUP.md)
