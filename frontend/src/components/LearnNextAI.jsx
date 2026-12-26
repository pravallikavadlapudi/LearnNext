
import { useState, useRef, useEffect } from "react";
import {
    Bot,
    X,
    Send,
    Trash2,
    LoaderCircle
} from "lucide-react";

import API from "../services/api";

const LearnNextAI = () => {
    const [isOpen, setIsOpen] = useState(false);
    const [message, setMessage] = useState("");
    const [messages, setMessages] = useState([]);
    const [loading, setLoading] = useState(false);

    const messagesEndRef = useRef(null);

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({
            behavior: "smooth"
        });
    }, [messages, loading]);

    const sendMessage = async (e) => {
        e.preventDefault();

        if (!message.trim() || loading) return;

        const userMessage = message.trim();

        const history = messages.map(item => ({
            role: item.role === "assistant" ? "model" : "user",
            text: item.text
        }));

        setMessages(prev => [
            ...prev,
            { role: "user", text: userMessage },
            { role: "assistant", text: "" }
        ]);

        setMessage("");
        setLoading(true);

        try {
            const token = localStorage.getItem("token");

            const response = await fetch(
                "http://localhost:5000/api/ai",
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${token}`
                    },
                    body: JSON.stringify({
                        message: userMessage,
                        history
                    })
                }
            );

            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(
                    errorData.message || "AI request failed."
                );
            }

            if (!response.body) {
                throw new Error("Streaming is not supported by this response.");
            }

            const reader = response.body.getReader();
            const decoder = new TextDecoder();

            let buffer = "";

            while (true) {
                const { value, done } = await reader.read();

                if (done) break;

                buffer += decoder.decode(value, { stream: true });

                const events = buffer.split("\n\n");
                buffer = events.pop() || "";

                for (const event of events) {
                    const dataLine = event
                        .split("\n")
                        .find(line => line.startsWith("data: "));

                    if (!dataLine) continue;

                    const data = dataLine.slice(6);

                    if (data === "[DONE]") continue;

                    const parsed = JSON.parse(data);

                    if (parsed.error) {
                        throw new Error(parsed.error);
                    }

                    if (parsed.text) {
                        setMessages(prev => {
                            const updated = [...prev];
                            const lastIndex = updated.length - 1;

                            updated[lastIndex] = {
                                ...updated[lastIndex],
                                text: updated[lastIndex].text + parsed.text
                            };

                            return updated;
                        });
                    }
                }
            }

        } catch (error) {
            setMessages(prev => {
                const updated = [...prev];
                const lastIndex = updated.length - 1;

                updated[lastIndex] = {
                    role: "assistant",
                    text: error.message || "Something went wrong. Please try again."
                };

                return updated;
            });
        } finally {
            setLoading(false);
        }
    };

    const clearChat = () => {
        if (!loading) {
            setMessages([]);
        }
    };

    return (
        <div className="learnnext-ai">

            {!isOpen && (
                <button
                    className="ai-floating-button"
                    onClick={() => setIsOpen(true)}
                    title="Chat with LearnNext AI"
                >
                    <Bot size={26} />
                    <span>Ask AI</span>
                </button>
            )}

            {isOpen && (
                <div className="ai-chat-window">

                    <div className="ai-chat-header">
                        <div className="ai-header-info">
                            <div className="ai-bot-icon">
                                <Bot size={23} />
                            </div>

                            <div>
                                <h3>LearnNext AI</h3>
                                <span>Your personal learning companion</span>
                            </div>
                        </div>

                        <div className="ai-header-actions">
                            <button
                                onClick={clearChat}
                                disabled={loading}
                                title="Clear conversation"
                            >
                                <Trash2 size={18} />
                            </button>

                            <button
                                onClick={() => setIsOpen(false)}
                                title="Close chat"
                            >
                                <X size={21} />
                            </button>
                        </div>
                    </div>

                    <div className="ai-chat-messages">

                        {messages.length === 0 && (
                            <div className="ai-welcome">
                                <div className="ai-welcome-icon">
                                    <Bot size={35} />
                                </div>

                                <h3>Hello! Welcome to LearnNext AI.</h3>

                                <p>
                                    I'm here to help you learn, understand
                                    concepts and achieve your academic goals.
                                </p>

                                <div className="ai-suggestions">
                                    <button onClick={() => setMessage("Explain Java OOP concepts with examples.")}>
                                        Explain Java OOP concepts
                                    </button>

                                    <button onClick={() => setMessage("Help me create a study plan.")}>
                                        Create a study plan
                                    </button>

                                    <button onClick={() => setMessage("Give me some programming practice questions.")}>
                                        Practice programming
                                    </button>
                                </div>
                            </div>
                        )}

                        {messages.map((item, index) => (
                            <div
                                key={index}
                                className={`ai-message ${
                                    item.role === "user"
                                        ? "ai-user-message"
                                        : "ai-assistant-message"
                                }`}
                            >
                                {item.role === "assistant" && <Bot size={17} />}

                                <div className="ai-message-content">
                                    {item.text || (
                                        loading && index === messages.length - 1
                                            ? "Thinking..."
                                            : ""
                                    )}
                                </div>
                            </div>
                        ))}

                        {loading && (
                            <div className="ai-typing">
                                <LoaderCircle size={18} className="ai-spinner" />
                                LearnNext AI is generating...
                            </div>
                        )}

                        <div ref={messagesEndRef} />
                    </div>

                    <form className="ai-chat-input" onSubmit={sendMessage}>
                        <input
                            type="text"
                            placeholder="Ask LearnNext AI anything..."
                            value={message}
                            onChange={(e) => setMessage(e.target.value)}
                            disabled={loading}
                        />

                        <button
                            type="submit"
                            disabled={!message.trim() || loading}
                            title="Send message"
                        >
                            <Send size={19} />
                        </button>
                    </form>

                    <div className="ai-chat-footer">
                        AI can make mistakes. Verify important information.
                    </div>

                </div>
            )}
        </div>
    );
};

export default LearnNextAI;
