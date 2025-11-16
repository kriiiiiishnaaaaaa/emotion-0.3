# 🧠 EmotionAware Social Anxiety Coach

A full-stack web application that combines real-time facial emotion detection with AI-powered conversational coaching to help users manage social anxiety.

## ✨ Features

### 🎯 Core Features
- **User Authentication** - Secure login/signup with Firebase Auth
- **Real-time Emotion Detection** - Live facial expression analysis using TensorFlow.js
- **AI Chatbot** - Emotion-aware responses powered by OpenAI GPT
- **Voice Chat** - Speak naturally with speech-to-text and text-to-speech
- **Floating Camera** - Draggable, always-visible webcam preview
- **Data Logging** - Save all emotions and conversations to MongoDB
- **User Dashboard** - Track emotional patterns and chat history

### 🎨 UI/UX
- Modern glassmorphism design
- Smooth animations and transitions
- Fully responsive layout
- Beautiful gradient backgrounds

## 🛠️ Tech Stack

### Frontend
- HTML5, CSS3, JavaScript (ES6+)
- Firebase Authentication
- TensorFlow.js & face-api.js (Emotion Detection)
- Web Speech API (Voice Input/Output)
- WebRTC (Camera Access)

### Backend
- Node.js with Express
- MongoDB (Database)
- OpenAI GPT-3.5 API (Chatbot)
- RESTful API

## 📋 Prerequisites

Before you begin, ensure you have:
- Node.js (v14 or higher)
- MongoDB (local or Atlas)
- Firebase account
- OpenAI API account

## 🚀 Quick Start

### 1. Clone the Repository
```bash
git clone <your-repo-url>
cd emotion-coach
```

### 2. Install Dependencies
```bash
npm install
```

### 3. Setup Environment Variables

Create a `.env` file in the root directory:
```env
# MongoDB
MONGODB_URI=mongodb://localhost:27017/emotion-coach

# Server
PORT=3000

# OpenAI API Key
OPENAI_API_KEY=your_openai_api_key_here

# Session Secret
SESSION_SECRET=your_random_secret_key_here
```

### 4. Setup Firebase

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Create a new project
3. Enable Email/Password authentication
4. Get your Firebase config
5. Update `public/js/firebase-config.js`:

```javascript
const firebaseConfig = {
    apiKey: "YOUR_API_KEY",
    authDomain: "YOUR_PROJECT.firebaseapp.com",
    projectId: "YOUR_PROJECT_ID",
    storageBucket: "YOUR_PROJECT.appspot.com",
    messagingSenderId: "YOUR_SENDER_ID",
    appId: "YOUR_APP_ID"
};
```

### 5. Get OpenAI API Key

1. Go to [OpenAI Platform](https://platform.openai.com/)
2. Create an account
3. Generate an API key
4. Add it to your `.env` file

### 6. Start MongoDB

**Local MongoDB:**
```bash
mongod
```

**Or use MongoDB Atlas:**
Update `MONGODB_URI` in `.env` with your Atlas connection string

### 7. Run the Application

```bash
npm start
```

Or for development with auto-restart:
```bash
npm run dev
```

The app will be available at: http://localhost:3000

## 📁 Project Structure

```
emotion-coach/
├── public/
│   ├── css/
│   │   ├── style.css          # Main styles
│   │   └── dashboard.css      # Dashboard-specific styles
│   ├── js/
│   │   ├── firebase-config.js # Firebase configuration
│   │   ├── login.js           # Login functionality
│   │   ├── signup.js          # Signup functionality
│   │   ├── forgot-password.js # Password reset
│   │   ├── dashboard.js       # Main dashboard logic
│   │   ├── profile.js         # Profile page
│   │   └── settings.js        # Settings page
│   ├── index.html             # Landing page
│   ├── login.html             # Login page
│   ├── signup.html            # Signup page
│   ├── forgot-password.html   # Password reset page
│   ├── dashboard.html         # Main dashboard
│   ├── profile.html           # User profile
│   └── settings.html          # Settings page
├── server.js                  # Express server
├── package.json               # Dependencies
├── .env.example               # Environment variables template
└── README.md                  # This file
```

## 🎮 How to Use

### 1. Create an Account
- Go to http://localhost:3000
- Click "Get Started" or "Sign Up"
- Enter your details and create an account

### 2. Login
- Use your email and password to log in
- You'll be redirected to the dashboard

### 3. Dashboard Features

**Floating Camera:**
- Automatically starts when you enter the dashboard
- Shows real-time webcam preview
- Drag it anywhere on the screen
- Minimize with the "-" button

**Emotion Detection:**
- Detects your facial expressions in real-time
- Shows current emotion in the top-right badge
- Updates every 300ms
- Logs all emotions to database

**Chat with AI:**
- Type messages in the input box
- Or click the microphone 🎙️ to speak
- AI responds based on your current emotion
- Bot can speak responses aloud (toggle in settings)

**Voice Chat:**
- Click microphone button
- Speak your message
- Bot converts speech to text automatically
- Sends message to AI

### 4. Profile Page
- View your personal information
- See emotion statistics
- Check recent activity history

### 5. Settings
- Toggle voice responses on/off
- Enable/disable camera detection
- Control chat history saving
- Export your data as JSON
- Delete your account

## 🔑 Key Features Explained

### Emotion Detection
Uses face-api.js with TensorFlow.js models to detect:
- Happy 😊
- Sad 😢
- Angry 😠
- Fearful 😨
- Disgusted 🤢
- Surprised 😲
- Neutral 😐

### AI Chatbot Logic
The bot adapts responses based on detected emotion:
- **Sad** → Offers comfort and validation
- **Fearful** → Suggests breathing exercises
- **Angry** → Acknowledges feelings
- **Happy** → Celebrates and encourages
- **Neutral** → Normal supportive conversation

### Database Schema

**Users Collection:**
```javascript
{
  uid: String,
  email: String,
  displayName: String,
  createdAt: Date
}
```

**EmotionLogs Collection:**
```javascript
{
  userId: String,
  emotion: String,
  confidence: Number,
  timestamp: Date
}
```

**ChatLogs Collection:**
```javascript
{
  userId: String,
  message: String,
  response: String,
  emotion: String,
  isVoice: Boolean,
  timestamp: Date
}
```

## 🌐 API Endpoints

### User Endpoints
- `POST /api/users` - Create/update user
- `GET /api/users/:uid` - Get user data

### Emotion Endpoints
- `POST /api/emotions` - Save emotion log
- `GET /api/emotions/:userId` - Get emotion history

### Chat Endpoints
- `POST /api/chats` - Save chat log
- `GET /api/chats/:userId` - Get chat history
- `POST /api/chat` - Send message to AI

## 🔒 Security Notes

1. **Never commit `.env` file** - Contains sensitive API keys
2. **Use HTTPS in production** - Secure cookie transmission
3. **Implement rate limiting** - Prevent API abuse
4. **Validate all inputs** - Prevent injection attacks
5. **Use environment variables** - Keep secrets secure

## 🚀 Deployment

### Deploy to Heroku

1. Install Heroku CLI
2. Login: `heroku login`
3. Create app: `heroku create your-app-name`
4. Set environment variables:
```bash
heroku config:set MONGODB_URI=your_mongodb_atlas_uri
heroku config:set OPENAI_API_KEY=your_openai_key
heroku config:set SESSION_SECRET=your_secret
```
5. Deploy: `git push heroku main`

### Deploy to Vercel/Netlify

For frontend-only deployment, you'll need to deploy the backend separately or use serverless functions.

## 🐛 Troubleshooting

**Camera not working:**
- Check browser permissions
- Make sure you're using HTTPS (required for getUserMedia)
- Try a different browser

**Emotion detection not working:**
- Check console for model loading errors
- Ensure face-api.js CDN is accessible
- Verify TensorFlow.js is loaded

**OpenAI API errors:**
- Check your API key is valid
- Verify you have credits
- Check rate limits

**MongoDB connection failed:**
- Ensure MongoDB is running
- Check connection string
- Verify network access (for Atlas)

## 📝 License

This project is open source and available under the MIT License.

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## 📧 Support

For issues or questions, please create an issue in the repository.

---

Built with ❤️ for mental wellness
