const express = require('express');
const mongoose = require('mongoose');
const session = require('express-session');
const cors = require('cors');
const path = require('path');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(__dirname));

// Session configuration
app.use(session({
    secret: process.env.SESSION_SECRET || 'emotion-coach-secret-key',
    resave: false,
    saveUninitialized: false,
    cookie: { 
        secure: false, // Set to true in production with HTTPS
        maxAge: 24 * 60 * 60 * 1000 // 24 hours
    }
}));

// MongoDB Connection
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/emotion-coach';
mongoose.connect(MONGODB_URI, {
    useNewUrlParser: true,
    useUnifiedTopology: true
})
.then(() => console.log('✅ MongoDB Connected Successfully'))
.catch(err => console.error('❌ MongoDB Connection Error:', err));

// User Schema
const userSchema = new mongoose.Schema({
    uid: { type: String, required: true, unique: true },
    email: { type: String, required: true },
    displayName: String,
    createdAt: { type: Date, default: Date.now }
});

const User = mongoose.model('User', userSchema);

// Emotion Log Schema
const emotionLogSchema = new mongoose.Schema({
    userId: { type: String, required: true },
    emotion: String,
    confidence: Number,
    timestamp: { type: Date, default: Date.now }
});

const EmotionLog = mongoose.model('EmotionLog', emotionLogSchema);

// Chat Log Schema
const chatLogSchema = new mongoose.Schema({
    userId: { type: String, required: true },
    message: String,
    response: String,
    emotion: String,
    isVoice: { type: Boolean, default: false },
    timestamp: { type: Date, default: Date.now }
});

const ChatLog = mongoose.model('ChatLog', chatLogSchema);

// API Routes

// Save user data
app.post('/api/users', async (req, res) => {
    try {
        const { uid, email, displayName } = req.body;
        
        let user = await User.findOne({ uid });
        if (!user) {
            user = new User({ uid, email, displayName });
            await user.save();
        }
        
        res.json({ success: true, user });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// Get user data
app.get('/api/users/:uid', async (req, res) => {
    try {
        const user = await User.findOne({ uid: req.params.uid });
        res.json({ success: true, user });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// Save emotion log
app.post('/api/emotions', async (req, res) => {
    try {
        const { userId, emotion, confidence } = req.body;
        const emotionLog = new EmotionLog({ userId, emotion, confidence });
        await emotionLog.save();
        res.json({ success: true, emotionLog });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// Get emotion history
app.get('/api/emotions/:userId', async (req, res) => {
    try {
        const emotions = await EmotionLog.find({ userId: req.params.userId })
            .sort({ timestamp: -1 })
            .limit(100);
        res.json({ success: true, emotions });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// Save chat log
app.post('/api/chats', async (req, res) => {
    try {
        const { userId, message, response, emotion, isVoice } = req.body;
        const chatLog = new ChatLog({ userId, message, response, emotion, isVoice });
        await chatLog.save();
        res.json({ success: true, chatLog });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// Get chat history
app.get('/api/chats/:userId', async (req, res) => {
    try {
        const chats = await ChatLog.find({ userId: req.params.userId })
            .sort({ timestamp: -1 })
            .limit(50);
        res.json({ success: true, chats });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// ChatGPT API endpoint
app.post('/api/chat', async (req, res) => {
    try {
        const { message, emotion, userId } = req.body;
        const axios = require('axios');
        
        // Get emotion history for context
        const recentEmotions = await EmotionLog.find({ userId })
            .sort({ timestamp: -1 })
            .limit(5);
        
        const emotionContext = recentEmotions.length > 0 
            ? `Recent emotions: ${recentEmotions.map(e => e.emotion).join(', ')}`
            : 'No emotion history available';
        
        // Build system prompt based on emotion
        let systemPrompt = `You are an empathetic social anxiety coach. The user is currently feeling ${emotion || 'neutral'}. ${emotionContext}. 
        
Respond with care and support. Keep responses concise (2-3 sentences max).

Emotion-specific guidelines:
- If sad: Offer comfort and validation
- If fearful: Suggest calming techniques, breathing exercises
- If angry: Acknowledge feelings, suggest healthy outlets
- If happy: Encourage and celebrate
- If neutral: Engage normally with supportive tone
- If disgusted: Show empathy and understanding
- If surprised: Be reassuring and calm`;

        const response = await axios.post('https://api.openai.com/v1/chat/completions', {
            model: 'gpt-3.5-turbo',
            messages: [
                { role: 'system', content: systemPrompt },
                { role: 'user', content: message }
            ],
            max_tokens: 150,
            temperature: 0.7
        }, {
            headers: {
                'Authorization': `Bearer ${process.env.OPENAI_API_KEY}`,
                'Content-Type': 'application/json'
            }
        });

        const botResponse = response.data.choices[0].message.content;
        
        // Save chat log
        await ChatLog.create({
            userId,
            message,
            response: botResponse,
            emotion
        });
        
        res.json({ success: true, response: botResponse });
    } catch (error) {
        console.error('ChatGPT Error:', error.response?.data || error.message);
        
        // Fallback response if API fails
        const fallbackResponses = {
            sad: "I'm here for you. Remember, it's okay to feel this way. Would you like to try a calming breathing exercise?",
            fear: "Take a deep breath with me. Inhale for 4 counts... hold... exhale for 4 counts. You're safe here.",
            angry: "I hear you. Your feelings are valid. Let's work through this together.",
            happy: "That's wonderful! I'm so glad you're feeling good today!",
            neutral: "I'm here to support you. How can I help you today?",
            disgust: "I understand that feeling. Let's talk about what's bothering you.",
            surprise: "Take your time. I'm here to help you process whatever you're experiencing."
        };
        
        const emotion = req.body.emotion || 'neutral';
        const fallbackResponse = fallbackResponses[emotion.toLowerCase()] || fallbackResponses.neutral;
        
        res.json({ success: true, response: fallbackResponse, fallback: true });
    }
});

// Serve HTML pages
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

app.get('/login', (req, res) => {
    res.sendFile(path.join(__dirname, 'login.html'));
});

app.get('/signup', (req, res) => {
    res.sendFile(path.join(__dirname, 'signup.html'));
});

app.get('/forgot-password', (req, res) => {
    res.sendFile(path.join(__dirname, 'forgot-password.html'));
});

app.get('/dashboard', (req, res) => {
    res.sendFile(path.join(__dirname, 'dashboard.html'));
});

app.get('/profile', (req, res) => {
    res.sendFile(path.join(__dirname, 'profile.html'));
});

app.get('/settings', (req, res) => {
    res.sendFile(path.join(__dirname, 'settings.html'));
});

// Start server
app.listen(PORT, () => {
    console.log(`🚀 Server running on http://localhost:${PORT}`);
    console.log(`📊 MongoDB: ${MONGODB_URI}`);
});
