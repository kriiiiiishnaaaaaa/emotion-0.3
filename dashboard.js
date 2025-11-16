// Dashboard with Emotion Detection, Voice Chat, and AI Chatbot
let currentUser = null;
let currentEmotion = 'neutral';
let emotionHistory = [];
let isListening = false;
let recognition = null;
let synthesis = window.speechSynthesis;

// Emotion to emoji mapping
const emotionEmojis = {
    happy: '😊',
    sad: '😢',
    angry: '😠',
    fearful: '😨',
    disgusted: '🤢',
    surprised: '😲',
    neutral: '😐'
};

// Check authentication
firebase.auth().onAuthStateChanged(async (user) => {
    if (!user) {
        window.location.href = '/login';
        return;
    }
    
    currentUser = user;
    document.getElementById('userName').textContent = user.displayName || 'User';
    
    // Initialize everything
    initializeCamera();
    initializeChat();
    initializeVoice();
    setupEventListeners();
    loadChatHistory();
});

// Logout functionality
document.getElementById('logoutBtn')?.addEventListener('click', async (e) => {
    e.preventDefault();
    await firebase.auth().signOut();
    window.location.href = '/login';
});

// Initialize Camera and Emotion Detection
async function initializeCamera() {
    const video = document.getElementById('video');
    const overlay = document.getElementById('overlay');
    
    try {
        // Request camera access
        const stream = await navigator.mediaDevices.getUserMedia({ 
            video: { width: 320, height: 240 } 
        });
        video.srcObject = stream;
        
        // Load face-api models
        await loadFaceApiModels();
        
        // Start emotion detection
        startEmotionDetection();
        
    } catch (error) {
        console.error('Camera error:', error);
        alert('Camera access denied. Emotion detection will not work.');
    }
}

// Load face-api.js models
async function loadFaceApiModels() {
    const MODEL_URL = 'https://cdn.jsdelivr.net/npm/@vladmandic/face-api/model/';
    
    try {
        await faceapi.nets.tinyFaceDetector.loadFromUri(MODEL_URL);
        await faceapi.nets.faceExpressionNet.loadFromUri(MODEL_URL);
        console.log('✅ Face detection models loaded');
    } catch (error) {
        console.error('Model loading error:', error);
    }
}

// Start real-time emotion detection
function startEmotionDetection() {
    const video = document.getElementById('video');
    
    setInterval(async () => {
        if (video.readyState === 4) {
            const detections = await faceapi
                .detectSingleFace(video, new faceapi.TinyFaceDetectorOptions())
                .withFaceExpressions();
            
            if (detections) {
                const expressions = detections.expressions;
                const emotion = Object.keys(expressions).reduce((a, b) => 
                    expressions[a] > expressions[b] ? a : b
                );
                const confidence = expressions[emotion];
                
                updateEmotion(emotion, confidence);
                saveEmotionLog(emotion, confidence);
            }
        }
    }, 300); // Detect every 300ms
}

// Update emotion display
function updateEmotion(emotion, confidence) {
    currentEmotion = emotion;
    emotionHistory.push({ emotion, timestamp: Date.now() });
    
    // Keep only last 10 emotions
    if (emotionHistory.length > 10) {
        emotionHistory.shift();
    }
    
    // Update UI
    const emotionIcon = document.getElementById('emotionIcon');
    const emotionText = document.getElementById('emotionText');
    const emotionBadge = document.getElementById('emotionBadge');
    
    emotionIcon.textContent = emotionEmojis[emotion] || '😐';
    emotionText.textContent = emotion.charAt(0).toUpperCase() + emotion.slice(1);
    
    // Update badge color based on emotion
    emotionBadge.style.background = getEmotionColor(emotion);
}

// Get color for emotion
function getEmotionColor(emotion) {
    const colors = {
        happy: 'linear-gradient(45deg, #10b981, #34d399)',
        sad: 'linear-gradient(45deg, #3b82f6, #60a5fa)',
        angry: 'linear-gradient(45deg, #ef4444, #f87171)',
        fearful: 'linear-gradient(45deg, #f59e0b, #fbbf24)',
        disgusted: 'linear-gradient(45deg, #8b5cf6, #a78bfa)',
        surprised: 'linear-gradient(45deg, #ec4899, #f472b6)',
        neutral: 'linear-gradient(45deg, #6b7280, #9ca3af)'
    };
    return colors[emotion] || colors.neutral;
}

// Save emotion log to backend
async function saveEmotionLog(emotion, confidence) {
    if (!currentUser) return;
    
    try {
        await fetch('/api/emotions', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                userId: currentUser.uid,
                emotion,
                confidence
            })
        });
    } catch (error) {
        console.error('Error saving emotion:', error);
    }
}

// Initialize Chat
function initializeChat() {
    const chatMessages = document.getElementById('chatMessages');
    chatMessages.innerHTML = ''; // Clear any existing messages
}

// Load chat history
async function loadChatHistory() {
    if (!currentUser) return;
    
    try {
        const response = await fetch(`/api/chats/${currentUser.uid}`);
        const data = await response.json();
        
        if (data.success && data.chats.length > 0) {
            data.chats.reverse().forEach(chat => {
                addMessage(chat.message, 'user', false);
                addMessage(chat.response, 'bot', chat.emotion);
            });
        }
    } catch (error) {
        console.error('Error loading chat history:', error);
    }
}

// Initialize Voice Recognition
function initializeVoice() {
    if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
        const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
        recognition = new SpeechRecognition();
        recognition.continuous = false;
        recognition.interimResults = false;
        recognition.lang = 'en-US';
        
        recognition.onresult = (event) => {
            const transcript = event.results[0][0].transcript;
            document.getElementById('chatInput').value = transcript;
            sendMessage();
        };
        
        recognition.onerror = (event) => {
            console.error('Speech recognition error:', event.error);
            stopListening();
        };
        
        recognition.onend = () => {
            stopListening();
        };
    } else {
        console.warn('Speech recognition not supported');
    }
}

// Setup event listeners
function setupEventListeners() {
    // Send message on Enter key
    document.getElementById('chatInput').addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            sendMessage();
        }
    });
    
    // Send button
    document.getElementById('sendBtn').addEventListener('click', sendMessage);
    
    // Voice button
    document.getElementById('voiceBtn').addEventListener('click', toggleVoice);
    
    // Floating camera drag
    makeDraggable(document.getElementById('floatingCamera'));
    
    // Minimize camera
    document.getElementById('minimizeBtn').addEventListener('click', () => {
        document.getElementById('floatingCamera').classList.toggle('minimized');
    });
}

// Send message
async function sendMessage() {
    const input = document.getElementById('chatInput');
    const message = input.value.trim();
    
    if (!message) return;
    
    // Add user message
    addMessage(message, 'user');
    input.value = '';
    
    // Show loading
    const loadingMsg = addMessage('Thinking...', 'bot');
    
    try {
        // Send to AI
        const response = await fetch('/api/chat', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                message,
                emotion: currentEmotion,
                userId: currentUser.uid
            })
        });
        
        const data = await response.json();
        
        // Remove loading message
        loadingMsg.remove();
        
        // Add bot response
        addMessage(data.response, 'bot', currentEmotion);
        
        // Speak response if enabled
        const voiceEnabled = localStorage.getItem('voiceResponses') !== 'false';
        if (voiceEnabled) {
            speak(data.response);
        }
        
    } catch (error) {
        console.error('Chat error:', error);
        loadingMsg.remove();
        addMessage('Sorry, I encountered an error. Please try again.', 'bot');
    }
}

// Add message to chat
function addMessage(text, sender, emotion = null) {
    const chatMessages = document.getElementById('chatMessages');
    const messageDiv = document.createElement('div');
    messageDiv.className = `message ${sender}`;
    
    const avatar = document.createElement('div');
    avatar.className = 'message-avatar';
    avatar.textContent = sender === 'user' ? '👤' : '🤖';
    
    const content = document.createElement('div');
    content.className = 'message-content';
    content.textContent = text;
    
    if (sender === 'bot' && emotion) {
        const emotionTag = document.createElement('div');
        emotionTag.className = 'message-emotion';
        emotionTag.textContent = `${emotionEmojis[emotion]} ${emotion}`;
        content.appendChild(emotionTag);
    }
    
    const time = document.createElement('div');
    time.className = 'message-time';
    time.textContent = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    content.appendChild(time);
    
    messageDiv.appendChild(avatar);
    messageDiv.appendChild(content);
    chatMessages.appendChild(messageDiv);
    
    // Scroll to bottom
    chatMessages.scrollTop = chatMessages.scrollHeight;
    
    return messageDiv;
}

// Text-to-Speech
function speak(text) {
    if (synthesis.speaking) {
        synthesis.cancel();
    }
    
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 0.9;
    utterance.pitch = 1;
    utterance.volume = 1;
    
    synthesis.speak(utterance);
}

// Toggle voice input
function toggleVoice() {
    if (isListening) {
        stopListening();
    } else {
        startListening();
    }
}

// Start listening
function startListening() {
    if (!recognition) {
        alert('Voice recognition not supported in your browser');
        return;
    }
    
    isListening = true;
    document.getElementById('voiceBtn').classList.add('listening');
    recognition.start();
}

// Stop listening
function stopListening() {
    isListening = false;
    document.getElementById('voiceBtn').classList.remove('listening');
    if (recognition) {
        recognition.stop();
    }
}

// Make floating camera draggable
function makeDraggable(element) {
    let pos1 = 0, pos2 = 0, pos3 = 0, pos4 = 0;
    const header = document.getElementById('cameraHeader');
    
    header.onmousedown = dragMouseDown;
    
    function dragMouseDown(e) {
        e.preventDefault();
        pos3 = e.clientX;
        pos4 = e.clientY;
        document.onmouseup = closeDragElement;
        document.onmousemove = elementDrag;
    }
    
    function elementDrag(e) {
        e.preventDefault();
        pos1 = pos3 - e.clientX;
        pos2 = pos4 - e.clientY;
        pos3 = e.clientX;
        pos4 = e.clientY;
        element.style.top = (element.offsetTop - pos2) + "px";
        element.style.left = (element.offsetLeft - pos1) + "px";
        element.style.right = "auto";
    }
    
    function closeDragElement() {
        document.onmouseup = null;
        document.onmousemove = null;
    }
}
