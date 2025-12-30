# 📚 Nebo Mental Health Companion - Complete Documentation Index

## 🎯 Start Here

**First time?** Start with one of these:

1. **⚡ [QUICKSTART.md](QUICKSTART.md)** (5 minutes)
   - Get the app running immediately
   - Prerequisites and installation
   - Basic testing
   - Common issues

2. **📖 [README.md](README.md)** (15 minutes)
   - Complete feature overview
   - What the app does
   - Key technologies
   - Quick reference

3. **🔧 [SETUP.md](SETUP.md)** (30 minutes)
   - Detailed installation steps
   - Backend setup
   - Voice model setup
   - Configuration guide
   - Environment variables
   - Troubleshooting

4. **🎤 [VOICE_INTEGRATION.md](VOICE_INTEGRATION.md)** (20 minutes)
   - Voice model architecture
   - Integration points
   - Voice configuration
   - Testing voice features
   - Troubleshooting voice issues

5. **📋 [INTEGRATION_SUMMARY.md](INTEGRATION_SUMMARY.md)** (10 minutes)
   - What was integrated
   - Directory structure
   - Data flow diagrams
   - Verification checklist

## 📂 Project Files

### Core Application Files
```
src/
├── App.js                      Main application component with routing
├── firebase.js                 Firebase configuration and initialization
├── index.js                    React entry point
├── App.css & index.css         Global styles
└── reportWebVitals.js          Performance monitoring
```

### Components (24 files)
```
src/components/
├── Avatar/
│   └── NeboAvatar.jsx         Voice interaction avatar with animations
├── Chat/
│   ├── ChatBox.jsx            Main chat interface
│   ├── MessageBubble.jsx      Message display component
│   └── VoiceInput.jsx         Voice input handler
├── Layout/
│   ├── AmbientBackground.jsx  Beautiful animated background
│   └── Navbar.jsx             Navigation component
└── UI/
    └── Button.jsx             Reusable button component
```

### Pages (5 pages)
```
src/pages/
├── DashboardPage.jsx          Main dashboard with mood tracking
├── JournalPage.jsx            Journal entry management
├── LoginPage.jsx              User login interface
├── RegisterPage.jsx           User registration interface
└── ProfilePage.jsx            User profile management
```

### State Management
```
src/context/
├── AuthContext.jsx            Authentication state and user management
└── ThemeContext.jsx           Theme and appearance management
```

### Hooks & Utilities
```
src/hooks/
└── useSpeechToText.js         Speech-to-text Web API hook

src/api/
└── axiosConfig.js             Backend API configuration

src/utils/
├── moodThemeMap.js            Mood-to-color mapping
└── validators.js              Form input validation
```

### Backend
```
backend/
├── app.py                     Flask API server
├── requirements.txt           Python dependencies
├── serviceAccountKey.json     Firebase authentication
└── .env                       Environment variables
```

### Voice Model
```
Voicing model(UTAURA)/
├── main.py                    Voice model initialization
├── utaura_tts.py             Text-to-speech implementation
├── requirements.txt           Python dependencies
├── README.md                  Voice model documentation
├── ELEVENLABS_SETUP.md        ElevenLabs setup guide
├── config/                    Configuration files
└── voice/                     Voice assets
```

### Configuration Files
```
Root Directory
├── package.json               NPM dependencies and scripts
├── tailwind.config.js         Tailwind CSS configuration
├── public/index.html          HTML entry point
├── public/manifest.json       PWA manifest
└── public/robots.txt          SEO robots file
```

## 🚀 Quick Command Reference

### Frontend Development
```bash
npm start          # Start development server (port 3000)
npm test           # Run tests
npm run build      # Build for production
npm install        # Install dependencies
```

### Backend Development
```bash
cd backend
python -m venv venv                  # Create virtual environment
venv\Scripts\activate                # Activate (Windows)
source venv/bin/activate             # Activate (macOS/Linux)
pip install -r requirements.txt      # Install dependencies
python app.py                        # Start backend server
```

### Voice Model
```bash
cd "Voicing model(UTAURA)"
python -m venv venv                  # Create virtual environment
venv\Scripts\activate                # Activate
pip install -r requirements.txt      # Install dependencies
python main.py                       # Start voice model
```

## 🌐 Application Routes

| Route | Purpose | Protected | Features |
|-------|---------|-----------|----------|
| `/` | Root | No | Redirects to /login |
| `/login` | Login page | No | User authentication |
| `/register` | Registration | No | Create new account |
| `/dashboard` | Main dashboard | Yes | Mood tracking, quick voice input |
| `/journal` | Journal page | Yes | Create and manage journal entries |
| `/profile` | User profile | Yes | User settings and preferences |

## 🔐 Authentication Flow

```
User Registration → Firebase Auth → AuthContext → Protected Routes
                ↓
User Login → Firebase Verification → Session Stored → Dashboard Access
```

## 💾 Data Storage

- **User Data**: Firebase Firestore
- **Authentication**: Firebase Auth
- **Journal Entries**: Firebase Firestore + Backend Database
- **Session Data**: React Context + LocalStorage
- **Voice Synthesis**: ElevenLabs API

## 📊 Key Dependencies

### Frontend
- **React 19.2.3** - UI library
- **Firebase 12.7.0** - Backend as a Service
- **React Router 7.11.0** - Navigation
- **Axios 1.13.2** - HTTP client
- **Tailwind CSS 4.1.18** - Styling
- **React Toastify** - Notifications

### Backend
- **Flask** - Web framework
- **Firebase Admin** - Database access
- **Python-dotenv** - Environment config

### Voice Model
- **ElevenLabs SDK** - Voice synthesis
- **Audio libraries** - Sound processing

## 🔄 System Architecture

```
┌─────────────────────────────────────────────┐
│        Frontend (React 19.2.3)              │
│  ├── Pages (Dashboard, Journal, etc.)      │
│  ├── Components (Chat, Avatar, UI)         │
│  └── Context (Auth, Theme)                 │
└──────────────┬──────────────────────────────┘
               │ HTTP/API Calls
               ↓
┌─────────────────────────────────────────────┐
│    Backend API (Flask)                      │
│  ├── User Management                       │
│  ├── Mood Analysis                         │
│  └── Journal Storage                       │
└──────────────┬──────────────────────────────┘
               │
      ┌────────┴─────────────┬────────┐
      ↓                      ↓        ↓
┌───────────┐         ┌────────┐  ┌──────┐
│ Firebase  │         │ Voice  │  │ Data │
│ Auth      │         │ Model  │  │ Base │
└───────────┘         └────────┘  └──────┘
```

## 🛠️ Development Workflow

1. **Setup** - Follow QUICKSTART.md
2. **Explore** - Review README.md and component structure
3. **Customize** - Modify components and styling
4. **Develop** - Add new features in src/
5. **Test** - Run npm test
6. **Build** - Run npm run build
7. **Deploy** - Push to hosting platform

## 📞 Getting Help

### Documentation
- [QUICKSTART.md](QUICKSTART.md) - Quick start guide
- [README.md](README.md) - Full documentation
- [SETUP.md](SETUP.md) - Detailed setup
- [VOICE_INTEGRATION.md](VOICE_INTEGRATION.md) - Voice guide
- [INTEGRATION_SUMMARY.md](INTEGRATION_SUMMARY.md) - What's included

### External Resources
- **React** - https://react.dev
- **Firebase** - https://firebase.google.com/docs
- **Tailwind CSS** - https://tailwindcss.com/docs
- **ElevenLabs** - https://elevenlabs.io/docs
- **Original Repository** - https://github.com/Sowa-non86/senti-metal.git

### Common Issues
See [SETUP.md](SETUP.md) troubleshooting section for:
- Port already in use
- Module not found
- Firebase connection issues
- Backend connection issues
- Voice synthesis problems

## 🎯 Feature Checklist

### ✅ Implemented Features
- [x] User Authentication (Firebase)
- [x] Dashboard with mood tracking
- [x] Journal management system
- [x] User profiles
- [x] Theme switching
- [x] Voice input (Web Speech API)
- [x] Voice output (TTS ready)
- [x] Responsive design
- [x] Protected routes
- [x] Form validation

### 🚀 Ready to Add
- [ ] Push notifications
- [ ] Social sharing
- [ ] Mood statistics
- [ ] AI mood analysis
- [ ] Voice customization UI
- [ ] Export journal entries
- [ ] Community features

## 📈 Project Statistics

- **React Components**: 24+ files
- **Pages**: 5 (Login, Register, Dashboard, Journal, Profile)
- **Context Providers**: 2 (Auth, Theme)
- **Custom Hooks**: 1 (Speech-to-Text)
- **Dependencies**: 12+ core packages
- **Documentation Files**: 6 comprehensive guides

## 🎨 Customization Guide

### Change App Colors
Edit `tailwind.config.js`:
```javascript
theme: {
  colors: {
    primary: '#your-color',
    secondary: '#your-color',
    // ...
  }
}
```

### Modify Component Styling
Edit component CSS/Tailwind classes in `src/components/`

### Update Firebase Config
Edit `src/firebase.js` with your project credentials

### Configure Voice Model
Edit `Voicing model(UTAURA)/config/` files

## 🔒 Security Notes

1. **Environment Variables** - Store sensitive data in .env files
2. **Firebase Rules** - Configure appropriate database rules
3. **API Keys** - Keep API keys secure, use backend proxies
4. **Authentication** - Use protected routes for sensitive pages
5. **HTTPS** - Always use HTTPS in production

## 🚀 Deployment Checklist

- [ ] Environment variables configured
- [ ] Firebase project set up
- [ ] Backend API deployed
- [ ] Voice model configured
- [ ] Build process tested
- [ ] Error logging enabled
- [ ] Security headers configured
- [ ] Performance optimized
- [ ] Documentation reviewed

## 📝 Version Information

- **Project**: Nebo Mental Health Companion
- **Version**: 1.0.0
- **Based on**: senti-metal repository
- **Created**: December 2024
- **Status**: Active Development
- **Node.js**: v14+ required
- **Python**: v3.8+ required

---

## 🎓 Learning Path

**Beginner** → QUICKSTART.md → README.md → Start developing

**Intermediate** → SETUP.md → INTEGRATION_SUMMARY.md → Customize components

**Advanced** → VOICE_INTEGRATION.md → Backend code → Add features

---

**Happy coding! Questions?** Check the documentation files above! 🚀
