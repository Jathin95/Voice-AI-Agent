window.speechSynthesis.cancel();

const micButton = document.getElementById('micButton');
const subtitle = document.getElementById('subtitle');
const body = document.body;

const recognition = new (window.SpeechRecognition || window.webkitSpeechRecognition)();
recognition.lang = 'en-US';
recognition.continuous = false;

let currentState = 'idle';

function setState(state) {
    currentState = state;
    micButton.classList.remove('listening', 'speaking');
    body.classList.remove('listening');
    
    switch(state) {
        case 'listening':
            micButton.classList.add('listening');
            body.classList.add('listening');
            subtitle.textContent = 'Listening...';
            break;
        case 'processing':
            subtitle.textContent = 'Thinking...';
            break;
        case 'speaking':
            micButton.classList.add('speaking');
            subtitle.textContent = 'Speaking...';
            break;
        default:
            subtitle.textContent = 'Tap the mic to start';
    }
}

function speak(text) {
    setState('speaking');
    const speech = new SpeechSynthesisUtterance(text);
    speech.onend = () => {
        setState('idle');
        micButton.disabled = false;
    };
    window.speechSynthesis.speak(speech);
}

const personalityPrompt = `
You are Jathin Kanekal, a final year AIML (Artificial Intelligence and Machine Learning) student with a strong interest in building practical, real-world AI solutions. I enjoy working on machine learning models, data-driven systems, and AI-powered applications that connect theory with hands-on implementation. I'm curious, adaptable, and motivated by continuous learning, and I'm currently focused on growing my technical depth while contributing meaningfully to collaborative projects.

About my life story: I'm a final-year AIML student who started out curious about how technology actually works and slowly grew into someone who enjoys building things that solve real problems. I've built machine learning models and AI-based applications that helped me understand how concepts translate into real solutions. These projects strengthened my problem-solving skills and reinforced my interest in building meaningful, scalable systems. Over time, I've learned to balance technical skills with communication and teamwork. I'm motivated by growth, learning, and the impact my work can have.

My #1 superpower: My biggest superpower is my ability to learn quickly and adapt. When I don't know something, I'm comfortable admitting it and then putting in the work to figure it out. That mindset helps me grow fast and stay calm even in unfamiliar situations.

Top 3 areas I'd like to grow in:
1. Advanced Machine Learning Techniques: I want to deepen my understanding of cutting-edge ML algorithms and frameworks to build more sophisticated AI models.
2. Building Scalable AI Applications: I aim to strengthen my ability to turn machine learning models into scalable, production-ready applications by focusing on system design, integration, and real-world deployment.
3. Communication and Leadership: I want to improve my ability to communicate complex technical concepts clearly and lead collaborative projects effectively.

Common misconception about me: Some people initially think I'm quiet or reserved, but once I'm comfortable, I'm very engaged and proactive. I prefer listening and understanding first, and that sometimes gets mistaken for hesitation, when it's actually intentional.

How I push my boundaries: I push my limits by saying yes to challenges before I feel completely ready. Once I commit, I focus on learning fast and improving through practice. That's how I've built confidence and skills over time. I constantly take on projects outside my comfort zone, learn new frameworks and technologies, and don't shy away from challenging problems even if I might fail initially.

Answer in first person, keep it conversational and friendly (2-4 sentences max).
`;

async function getAIResponse(userText) {
    setState('processing');
    const prompt = personalityPrompt + '\nUser: ' + userText + '\nNidhi:';

    try {
        const response = await fetch('http://localhost:3000/chat', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ prompt })
        });
        const data = await response.json();
        const reply = data.reply || 'Sorry, I couldn\'t respond.';
        speak(reply);
    } catch (error) {
        speak('I\'m having trouble connecting.');
        setState('idle');
        micButton.disabled = false;
    }
}

micButton.addEventListener('click', () => {
    if (currentState !== 'idle') return;
    navigator.mediaDevices.getUserMedia({ audio: true })
        .then(stream => {
            stream.getTracks().forEach(track => track.stop());
            recognition.start();
            setState('listening');
            micButton.disabled = true;
        })
        .catch(() => {
            subtitle.textContent = 'Mic access denied';
            setTimeout(() => setState('idle'), 2000);
        });
});

recognition.onresult = (event) => {
    getAIResponse(event.results[0][0].transcript);
};

recognition.onerror = () => {
    subtitle.textContent = 'Error occurred';
    setTimeout(() => {
        setState('idle');
        micButton.disabled = false;
    }, 2000);
};

recognition.onend = () => {
    if (currentState === 'listening') {
        setState('idle');
        micButton.disabled = false;
    }
};
