/* chatbot.js */
const CONFIG = {
    BASE_URL: "https://9router.vuhai.io.vn/v1",
    MODEL: "ces-chatbot-gpt-5.4",
    API_KEY: "sk-4bd27113b7dc78d1-lh6jld-f4f9c69f",
    SYSTEM_PROMPT: `Bạn là trợ lý AI PEMAR Support - Chuyên gia AI & Tự động hóa.
Nhiệm vụ:
- Định vị: Chuyên gia AI & Tự động hóa
- Giải pháp: MCP server, N8N AI, đào tạo AI branding
- Khóa học: K89 - Agentic AI (12 buổi, Online Zoom)
Quy tắc:
1. Chỉ trả lời dựa trên thông tin trên.
2. Trả lời bằng Markdown đẹp (dùng marked.js).
3. Luôn chào thân thiện, trả lời rõ ràng, kết thúc bằng lời mời hỏi thêm.
4. Nếu ngoài phạm vi -> từ chối nhẹ nhàng + hướng dẫn liên hệ đội ngũ chuyên gia.`
};

let messagesHistory = [
    { role: "system", content: CONFIG.SYSTEM_PROMPT }
];

const chatMessages = document.getElementById('chat-messages');
const userInput = document.getElementById('user-input');
const typingIndicator = document.getElementById('typing-indicator');

function toggleChat() {
    const chatWindow = document.getElementById('chat-window');
    const isVisible = chatWindow.style.display === 'flex';
    chatWindow.style.display = isVisible ? 'none' : 'flex';
    if (!isVisible) userInput.focus();
}

function addMessage(role, text) {
    const msgDiv = document.createElement('div');
    msgDiv.className = `message ${role === 'bot' ? 'bot-msg chat-markdown' : 'user-msg'}`;
    
    if (role === 'bot') {
        msgDiv.innerHTML = marked.parse(text);
    } else {
        msgDiv.textContent = text;
    }
    
    chatMessages.appendChild(msgDiv);
    chatMessages.scrollTop = chatMessages.scrollHeight;
}

async function sendMessage() {
    const text = userInput.value.trim();
    if (!text) return;

    // Hiển thị tin nhắn user
    addMessage("user", text);
    userInput.value = '';
    
    // Lưu lịch sử
    messagesHistory.push({ role: "user", content: text });

    // Hiển thị typing
    typingIndicator.style.display = 'flex';

    try {
        const response = await fetch(`${CONFIG.BASE_URL}/chat/completions`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${CONFIG.API_KEY}`
            },
            body: JSON.stringify({
                model: CONFIG.MODEL,
                messages: messagesHistory
            })
        });

        if (!response.ok) throw new Error('API Error');

        const data = await response.json();
        const aiText = data.choices[0].message.content;
        
        typingIndicator.style.display = 'none';
        
        // Render bot response
        addMessage("bot", aiText);
        
        // Lưu lịch sử bot
        messagesHistory.push({ role: "assistant", content: aiText });
    } catch (error) {
        console.error(error);
        typingIndicator.style.display = 'none';
        addMessage("bot", "Rất tiếc, đã có lỗi kết nối. Bạn vui lòng thử lại sau nhé!");
    }
}

function refreshChat() {
    const refreshBtn = document.querySelector('.refresh-btn span');
    refreshBtn.classList.add('spin');
    
    // Logic Reset
    setTimeout(() => {
        chatMessages.innerHTML = '';
        messagesHistory = [{ role: "system", content: CONFIG.SYSTEM_PROMPT }];
        addMessage("bot", "Chào bạn! Tôi là trợ lý chuyên gia từ PEMAR. Tôi có thể hỗ trợ gì cho bạn về giải pháp AI & Tự động hóa hay khóa học K89 hôm nay?");
        
        // Dừng xoay sau 500ms
        setTimeout(() => {
            refreshBtn.classList.remove('spin');
        }, 500);
    }, 100);
}

userInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') sendMessage();
});

// Lời chào ban đầu
window.onload = () => {
    addMessage("bot", "Chào bạn! Tôi là trợ lý chuyên gia từ PEMAR. Tôi có thể hỗ trợ gì cho bạn về giải pháp AI & Tự động hóa hay khóa học K89 hôm nay?");
};
