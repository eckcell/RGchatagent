/**
 * Riskguard Chat Agent Logic
 */

document.addEventListener('DOMContentLoaded', () => {
    const messagesContainer = document.getElementById('chat-messages');
    const messageInput = document.getElementById('message-input');
    const sendBtn = document.getElementById('send-btn');
    const quickActions = document.querySelectorAll('.action-chip');

    // 1. Session Management
    let sessionId = sessionStorage.getItem('rg_session_id');
    if (!sessionId) {
        sessionId = crypto.randomUUID();
        sessionStorage.setItem('rg_session_id', sessionId);
    }

    // 2. Webhook Configuration
    const DEFAULT_WEBHOOK = 'https://fatthuat.app.n8n.cloud/webhook/chat-agent';
    let webhookUrl = localStorage.getItem('rg_chat_webhook_url') || DEFAULT_WEBHOOK;

    // 3. Message Rendering
    function appendMessage(role, content) {
        const msgDiv = document.createElement('div');
        msgDiv.className = `message ${role}`;
        
        // Simple Markdown-ish rendering
        let htmlContent = content
            .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
            .replace(/\n/g, '<br>');

        msgDiv.innerHTML = `
            <div class="message-content glass${role === 'agent' ? '-gold' : ''}">
                ${htmlContent}
            </div>
        `;
        
        messagesContainer.appendChild(msgDiv);
        messagesContainer.scrollTop = messagesContainer.scrollHeight;

        // Hide welcome screen if it exists
        const welcome = document.querySelector('.welcome-screen');
        if (welcome) welcome.style.display = 'none';
    }

    function showTypingIndicator() {
        const indicator = document.createElement('div');
        indicator.id = 'typing-indicator';
        indicator.className = 'message agent';
        indicator.innerHTML = `
            <div class="message-content glass-gold typing-dots">
                <span></span><span></span><span></span>
            </div>
        `;
        messagesContainer.appendChild(indicator);
        messagesContainer.scrollTop = messagesContainer.scrollHeight;
    }

    function removeTypingIndicator() {
        const indicator = document.getElementById('typing-indicator');
        if (indicator) indicator.remove();
    }

    // 4. Send Logic
    async function sendMessage(text) {
        if (!text.trim()) return;

        appendMessage('user', text);
        messageInput.value = '';
        messageInput.disabled = true;
        sendBtn.disabled = true;

        showTypingIndicator();

        try {
            const response = await fetch(webhookUrl, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    message: text,
                    session_id: sessionId
                })
            });

            if (!response.ok) throw new Error('Network response was not ok');

            const data = await response.json();
            removeTypingIndicator();
            appendMessage('agent', data.reply || "I'm sorry, I couldn't process that request.");

        } catch (error) {
            console.error('Error:', error);
            removeTypingIndicator();
            appendMessage('agent', "⚠️ Connection Error: Please ensure your n8n workflow is running and the webhook URL is correct.");
        } finally {
            messageInput.disabled = false;
            sendBtn.disabled = false;
            messageInput.focus();
        }
    }

    // Event Listeners
    sendBtn.addEventListener('click', () => sendMessage(messageInput.value));
    
    messageInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            sendMessage(messageInput.value);
        }
    });

    quickActions.forEach(chip => {
        chip.addEventListener('click', () => {
            sendMessage(chip.textContent);
        });
    });

    // Add CSS for messages dynamically
    const style = document.createElement('style');
    style.textContent = `
        .message {
            display: flex;
            width: 100%;
            margin-bottom: 8px;
            animation: slideIn 0.3s var(--ease-breath);
        }
        .message.user { justify-content: flex-end; }
        .message.agent { justify-content: flex-start; }
        
        .message-content {
            max-width: 80%;
            padding: 12px 20px;
            font-size: 0.95rem;
            border-radius: 16px;
            box-shadow: 0 2px 10px rgba(0, 0, 0, 0.02);
        }
        
        .message.user .message-content {
            background: var(--accent);
            color: white;
            border-bottom-right-radius: 4px;
        }
        
        .message.agent .message-content {
            background: white;
            border: 1px solid var(--card-border);
            border-bottom-left-radius: 4px;
        }

        .typing-dots {
            display: flex;
            gap: 4px;
            padding: 15px 20px !important;
            background: white !important;
            border: 1px solid var(--card-border) !important;
        }
        
        .typing-dots span {
            width: 6px;
            height: 6px;
            background: var(--gold);
            border-radius: 50%;
            animation: bounce 1.4s infinite ease-in-out both;
        }
        
        .typing-dots span:nth-child(1) { animation-delay: -0.32s; }
        .typing-dots span:nth-child(2) { animation-delay: -0.16s; }

        @keyframes slideIn {
            from { opacity: 0; transform: translateY(10px); }
            to { opacity: 1; transform: translateY(0); }
        }

        @keyframes bounce {
            0%, 80%, 100% { transform: scale(0); }
            40% { transform: scale(1.0); }
        }
    `;
    document.head.appendChild(style);
});
