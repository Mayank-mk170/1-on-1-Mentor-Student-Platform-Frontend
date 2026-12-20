
import { useEffect, useRef, useState } from "react";
import type { FormEvent } from "react";
import {
    MessageCircle,
    Send,
    X,
} from "lucide-react";

import api from "../../services/api";
import { websocketService } from "../../services/websocketService";
import type { ChatMessage } from "../../services/websocketService";

import "./ChatPanel.css";

interface ChatHistoryResponse {
    sessionId: string;
    messages: ChatMessage[];
}

interface ChatPanelProps {
    sessionId: string;
    connected: boolean;
    onClose: () => void;
}

function ChatPanel({
    sessionId,
    connected,
    onClose,
}: ChatPanelProps) {
    const [messages, setMessages] = useState<ChatMessage[]>([]);
    const [messageInput, setMessageInput] = useState("");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const messagesEndRef = useRef<HTMLDivElement | null>(null);

    // GET CURRENT LOGGED-IN USER ID
    const currentUserId =
        localStorage.getItem("userId") ||
        sessionStorage.getItem("userId");

    // LOAD CHAT HISTORY
    useEffect(() => {
        let active = true;

        const loadMessages = async () => {
            try {
                setLoading(true);
                setError("");

                const response = await api.get<ChatHistoryResponse>(
                    `/api/sessions/${sessionId}/chat`
                );

                if (active) {
                    setMessages(response.data.messages ?? []);
                }
            } catch (err) {
                console.error("Chat history error:", err);

                if (active) {
                    setError("Unable to load chat history.");
                }
            } finally {
                if (active) {
                    setLoading(false);
                }
            }
        };

        if (sessionId) {
            void loadMessages();
        }

        return () => {
            active = false;
        };
    }, [sessionId]);

    // REAL-TIME CHAT SUBSCRIPTION
    useEffect(() => {
        if (!connected || !sessionId) return;

        let active = true;

        let subscription:
            | { unsubscribe: () => void }
            | undefined;

        try {
            subscription = websocketService.subscribeChat(
                sessionId,
                (message: ChatMessage) => {
                    if (!active || message.sessionId !== sessionId) return;

                    setMessages((previous) => {
                        if (previous.some((item) => item.id === message.id)) {
                            return previous;
                        }

                        return [...previous, message].sort(
                            (a, b) =>
                                new Date(a.sentAt).getTime() -
                                new Date(b.sentAt).getTime()
                        );
                    });
                }
            );
        } catch (err) {
            console.error("Chat subscription error:", err);
            setError("Unable to connect to session chat.");
        }

        return () => {
            active = false;
            subscription?.unsubscribe();
        };
    }, [connected, sessionId]);

    // AUTO SCROLL
    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({
            behavior: "smooth",
        });
    }, [messages]);

    // SEND MESSAGE
    const handleSendMessage = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        const content = messageInput.trim();

        if (!content || !sessionId) return;

        if (!connected) {
            setError("Chat connection is unavailable. Please wait.");
            return;
        }

        try {
            setError("");

            websocketService.publishChat({
                sessionId,
                content,
            });

            setMessageInput("");
        } catch (err) {
            console.error("Message sending error:", err);
            setError("Unable to send message.");
        }
    };

    // FORMAT MESSAGE TIME
    const formatTime = (date: string) => {
        return new Date(date).toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit",
        });
    };

    return (
        <section className="chat-panel">

            {/* HEADER */}
            <header className="chat-header">
                <div className="chat-header-title">
                    <MessageCircle size={18} />

                    <div>
                        <strong>Session Chat</strong>

                        <span className={connected ? "chat-online" : "chat-offline"}>
                            {connected ? "Online" : "Connecting..."}
                        </span>
                    </div>
                </div>

                <button
                    type="button"
                    className="chat-close-button"
                    onClick={onClose}
                    aria-label="Close chat"
                >
                    <X size={18} />
                </button>
            </header>

            {/* MESSAGES */}
            <div className="chat-messages">
                {loading && (
                    <p className="chat-empty">Loading messages...</p>
                )}

                {!loading && messages.length === 0 && (
                    <p className="chat-empty">
                        No messages yet. Start the conversation!
                    </p>
                )}

                {messages.map((message) => {
                    console.log("CHAT MESSAGE DEBUG:", {
                        senderId: message.senderId,
                        currentUserId,
                        isMatch: message.senderId === currentUserId,
                    });

                    const isMyMessage =
                        !!currentUserId &&
                        message.senderId === currentUserId;
                    return (
                        <div
                            className={`chat-message-row ${isMyMessage
                                    ? "chat-message-row--own"
                                    : "chat-message-row--other"
                                }`}
                            key={message.id}
                        >
                            <article
                                className={`chat-message ${isMyMessage
                                        ? "chat-message--own"
                                        : "chat-message--other"
                                    }`}
                            >
                                <div className="chat-message-meta">
                                    <strong>
                                        {isMyMessage ? "You" : message.senderName}
                                    </strong>

                                    <time>{formatTime(message.sentAt)}</time>
                                </div>

                                <p>{message.content}</p>
                            </article>
                        </div>
                    );
                })}

                <div ref={messagesEndRef} />
            </div>

            {/* ERROR */}
            {error && (
                <p className="chat-error" role="alert">
                    {error}
                </p>
            )}

            {/* INPUT */}
            <form
                className="chat-form"
                onSubmit={handleSendMessage}
            >
                <input
                    type="text"
                    value={messageInput}
                    onChange={(event) => setMessageInput(event.target.value)}
                    placeholder="Type a message..."
                    maxLength={2000}
                    autoComplete="off"
                    aria-label="Chat message"
                />

                <button
                    type="submit"
                    disabled={!connected || !messageInput.trim()}
                    aria-label="Send message"
                    title="Send message"
                >
                    <Send size={17} />
                </button>
            </form>

            {!connected && (
                <p className="chat-connection-note">
                    You can type while connecting. Sending will be available once connected.
                </p>
            )}
        </section>
    );
}

export default ChatPanel;
