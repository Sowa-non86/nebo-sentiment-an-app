# Nebo Mental Health Companion 🧠💬

A comprehensive mental health companion application powered by AI, voice interaction, and personalized mood tracking. Nebo combines modern React technology with advanced voice synthesis to provide compassionate mental health support.

## 🌟 Features

### 🗣️ Voice Interaction
- **Speech-to-Text Input** - Talk naturally with the app using Web Speech API
- **AI-Powered Voice Responses** - Receive compassionate responses with natural voice synthesis via ElevenLabs
- **Animated Avatar** - Visual feedback during voice conversations with smooth animations
- **Voice Customization** - Multiple voice profiles for personalized experiences

### 💭 Mood Tracking & Analytics
- **Daily Mood Check-ins** - Log your mood with voice or text
- **Mood History** - Track emotional patterns over time
- **Visual Mood Analytics** - Charts and insights about your mental wellness
- **Mood-Based Themes** - UI adapts based on your emotional state

### 📔 Journaling System
- **Voice Journaling** - Convert your spoken thoughts into journal entries
- **Text Journaling** - Traditional typed journal entries
- **Smart Search** - Find past entries by mood, date, or keywords
- **Privacy Protected** - All data encrypted and securely stored

### 👤 User Management
- **Secure Authentication** - Firebase-powered authentication
- **User Profiles** - Personalized settings and preferences
- **Data Privacy** - Complete control over your mental health data
- **Mental Health Resources** - Curated resources based on mood

## 🚀 Quick Start

### Prerequisites
- Node.js v14+
- Python 3.8+
- npm or yarn
- Google Cloud project with Vertex AI API enabled (for Gemini)
- Billing enabled on the Google Cloud project (required for Vertex AI requests)
- Service account JSON (for local dev) via `GOOGLE_APPLICATION_CREDENTIALS`
- ElevenLabs API key (optional, for voice synthesis)

### Installation

```bash
# 1. Clone and navigate to project
cd nebo-mental-health-companion

# 2. Install dependencies
npm install

# 3. Start development server
npm start
```

Visit `http://localhost:3000` - App opens in browser!

For complete setup including backend and voice model, see [SETUP.md](SETUP.md)

## 📁 Project Structure

```
nebo-mental-health-companion/
├── src/
│   ├── components/           # Reusable React components
│   │   ├── Avatar/          # Voice interaction avatar
│   │   ├── Chat/            # Chat interface
│   │   ├── Layout/          # App layout components
│   │   └── UI/              # UI elements
│   ├── pages/               # Page components
│   │   ├── DashboardPage    # Main dashboard
│   │   ├── JournalPage      # Journal interface
│   │   ├── LoginPage        # Authentication
│   │   ├── RegisterPage     # User registration
│   │   └── ProfilePage      # User profile
│   ├── context/             # React Context
│   │   ├── AuthContext      # Authentication state
│   │   └── ThemeContext     # Theme management
│   ├── hooks/               # Custom React hooks
│   ├── api/                 # API configuration
│   ├── utils/               # Utility functions
│   └── firebase.js          # Firebase setup
├── backend/                 # Flask backend API
├── Voicing model(UTAURA)/   # Voice synthesis model
├── public/                  # Static assets
├── SETUP.md                 # Detailed setup guide
└── VOICE_INTEGRATION.md     # Voice model integration guide
```

## 🔐 Authentication

Built-in Firebase authentication with:
- Email/password registration
- Secure session management
- Protected routes
- User data isolation

## 🎨 Styling

- **Tailwind CSS** - Utility-first CSS framework
- **Dark/Light Mode** - Theme context for dynamic theming
- **Ambient Effects** - Beautiful background animations
- **Responsive Design** - Mobile-friendly interface

## 🔌 API Integration

### Frontend Endpoints
- `/` - Root (redirects to login)
- `/login` - User login
- `/register` - User registration
- `/dashboard` - Main dashboard (protected)
- `/journal` - Journal entries (protected)
- `/profile` - User profile (protected)

### Backend Integration
The app connects to a Flask backend for:
- AI conversation processing (Gemini via Vertex AI)
- Voice synthesis
- Mood analysis
- Journal storage

See [VOICE_INTEGRATION.md](VOICE_INTEGRATION.md) for detailed backend setup.

## 🎤 Voice Features

### Speech-to-Text
- Browser-based using Web Speech API
- Real-time transcription
- Multiple language support

### Text-to-Speech
- ElevenLabs AI voices
- Natural, human-like speech
- Multiple voice options
- Emotional tone adaptation

See [VOICE_INTEGRATION.md](VOICE_INTEGRATION.md) for complete voice integration guide.

## 📦 Key Dependencies

```json
{
  "react": "^19.2.3",
  "react-dom": "^19.2.3",
  "react-router-dom": "^7.11.0",
  "firebase": "^12.7.0",
  "axios": "^1.13.2",
  "react-toastify": "^11.0.5",
  "tailwindcss": "^4.1.18"
}
```

## 🛠️ Available Scripts

### Development
```bash
npm start        # Start dev server (port 3000)
npm test         # Run tests
npm run build    # Production build
```

### Backend
```bash
cd backend
pip install -r requirements.txt

# Create backend/.env from backend/.env.example (DO NOT COMMIT)
# Then start backend
python app.py    # Start backend (port 5000)
```

### Voice Model
```bash
cd "Voicing model(UTAURA)"
pip install -r requirements.txt
python main.py   # Start voice model
```

## 🔧 Configuration

### Environment Variables
Create `.env` in root directory:
```env
REACT_APP_API_URL=http://localhost:5000
REACT_APP_FIREBASE_PROJECT_ID=nebo-120d3
```

### Vertex AI (Gemini)
The backend uses Gemini **via Vertex AI** for hackathon compliance.

- Copy `backend/.env.example` → `backend/.env`
- Set `GOOGLE_CLOUD_PROJECT`, `VERTEX_LOCATION`, `VERTEX_GEMINI_MODEL`, and `GOOGLE_APPLICATION_CREDENTIALS`
- Note: Vertex AI requests require billing enabled on the project

### Firebase Config
Located in `src/firebase.js`:
- Project ID: `nebo-120d3`
- Auth Domain: `nebo-120d3.firebaseapp.com`
- Bucket: `nebo-120d3.firebasestorage.app`

### Voice Model Config
Located in `Voicing model(UTAURA)/config/`:
- ElevenLabs API key configuration
- Voice profiles setup
- Audio output settings

## 🧪 Testing

```bash
# Run unit tests
npm test

# Run with coverage
npm test -- --coverage

# Backend tests
cd backend
pytest

# Voice model tests
cd "Voicing model(UTAURA)"
python -m pytest tests/
```

## 🚀 Deployment

### Build for Production
```bash
npm run build
```

Creates optimized build in `build/` directory.

### Deployment Options
- **Vercel** - Recommended for React frontend
- **Heroku** - For Flask backend
- **Firebase Hosting** - For frontend + Cloud Functions
- **AWS** - Complete infrastructure setup

## 🐛 Troubleshooting

### Frontend Issues
- **Port 3000 in use?** - Change port: `PORT=3001 npm start`
- **Module not found?** - Clear cache: `rm -rf node_modules && npm install`
- **Firebase errors?** - Check internet connection and Firebase config

### Voice Issues
- **No audio output?** - Check browser permissions, verify backend running
- **TTS errors?** - Verify ElevenLabs API key, check text encoding

### Backend Issues
- **Connection refused?** - Start backend: `python backend/app.py`
- **Port 5000 in use?** - Change in `backend/app.py` config

See [SETUP.md](SETUP.md) for detailed troubleshooting.

## 📚 Documentation

- **[SETUP.md](SETUP.md)** - Complete installation and setup guide
- **[VOICE_INTEGRATION.md](VOICE_INTEGRATION.md)** - Voice model integration details
- **Original Repository** - https://github.com/Sowa-non86/senti-metal.git

## 🤝 Contributing

1. Create feature branch: `git checkout -b feature/amazing-feature`
2. Make changes and test
3. Commit: `git commit -m 'Add amazing feature'`
4. Push: `git push origin feature/amazing-feature`
5. Open Pull Request

## 📄 License

This project is based on the [senti-metal](https://github.com/Sowa-non86/senti-metal.git) repository.
Refer to the original repository for license information.

## 🙏 Acknowledgments

- **Original Project**: senti-metal by Sowa-non86
- **Firebase**: Backend authentication and database
- **ElevenLabs**: AI voice synthesis
- **React Team**: Amazing framework
- **Tailwind CSS**: Utility-first styling

## 📞 Support

For issues, questions, or suggestions:
- Check [SETUP.md](SETUP.md) and [VOICE_INTEGRATION.md](VOICE_INTEGRATION.md)
- Visit original repo: https://github.com/Sowa-non86/senti-metal.git
- Review Firebase docs: https://firebase.google.com/docs
- ElevenLabs support: https://elevenlabs.io/docs

---

**Made with ❤️ for mental health**

**Version:** 1.0.0  
**Last Updated:** December 2024  
**Status:** Active Development

## Available Scripts

In the project directory, you can run:

### `npm start`

Runs the app in the development mode.\
Open [http://localhost:3000](http://localhost:3000) to view it in your browser.

The page will reload when you make changes.\
You may also see any lint errors in the console.

### `npm test`

Launches the test runner in the interactive watch mode.\
See the section about [running tests](https://facebook.github.io/create-react-app/docs/running-tests) for more information.

### `npm run build`

Builds the app for production to the `build` folder.\
It correctly bundles React in production mode and optimizes the build for the best performance.

The build is minified and the filenames include the hashes.\
Your app is ready to be deployed!

See the section about [deployment](https://facebook.github.io/create-react-app/docs/deployment) for more information.

### `npm run eject`

**Note: this is a one-way operation. Once you `eject`, you can't go back!**

If you aren't satisfied with the build tool and configuration choices, you can `eject` at any time. This command will remove the single build dependency from your project.

Instead, it will copy all the configuration files and the transitive dependencies (webpack, Babel, ESLint, etc) right into your project so you have full control over them. All of the commands except `eject` will still work, but they will point to the copied scripts so you can tweak them. At this point you're on your own.

You don't have to ever use `eject`. The curated feature set is suitable for small and middle deployments, and you shouldn't feel obligated to use this feature. However we understand that this tool wouldn't be useful if you couldn't customize it when you are ready for it.

## Learn More

You can learn more in the [Create React App documentation](https://facebook.github.io/create-react-app/docs/getting-started).

To learn React, check out the [React documentation](https://reactjs.org/).

### Code Splitting

This section has moved here: [https://facebook.github.io/create-react-app/docs/code-splitting](https://facebook.github.io/create-react-app/docs/code-splitting)

### Analyzing the Bundle Size

This section has moved here: [https://facebook.github.io/create-react-app/docs/analyzing-the-bundle-size](https://facebook.github.io/create-react-app/docs/analyzing-the-bundle-size)

### Making a Progressive Web App

This section has moved here: [https://facebook.github.io/create-react-app/docs/making-a-progressive-web-app](https://facebook.github.io/create-react-app/docs/making-a-progressive-web-app)

### Advanced Configuration

This section has moved here: [https://facebook.github.io/create-react-app/docs/advanced-configuration](https://facebook.github.io/create-react-app/docs/advanced-configuration)

### Deployment

This section has moved here: [https://facebook.github.io/create-react-app/docs/deployment](https://facebook.github.io/create-react-app/docs/deployment)

### `npm run build` fails to minify

This section has moved here: [https://facebook.github.io/create-react-app/docs/troubleshooting#npm-run-build-fails-to-minify](https://facebook.github.io/create-react-app/docs/troubleshooting#npm-run-build-fails-to-minify)
