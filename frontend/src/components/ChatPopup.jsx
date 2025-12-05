import { useEffect, useRef, useState } from "react";
import { useSocket } from "../context/SocketContext.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import api from "../api/axios.js";
import VideoCallModal from "./video/VideoCallModal.jsx";

const ChatPopup = ({ open, onClose, partner, matchId }) => {
  const { socket, isConnected } = useSocket();
  const { user } = useAuth();
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [showVideoCall, setShowVideoCall] = useState(false);
  const scrollRef = useRef(null);
  const typingTimeoutRef = useRef(null);

  useEffect(() => {
    if (!open || !matchId) return;

    // Load chat history
    const loadMessages = async () => {
      try {
        const { data } = await api.get(`/chat/${matchId}`);
        setMessages(data);
      } catch (error) {
        console.error("Error loading messages:", error);
      }
    };

    loadMessages();

    // Join match room
    if (socket && isConnected) {
      socket.emit("join-match", { matchId });

      // Listen for new messages
      socket.on("message", ({ matchId: msgMatchId, senderId, message, timestamp }) => {
        if (msgMatchId === matchId) {
          setMessages((prev) => [
            ...prev,
            {
              sender: senderId,
              message,
              createdAt: timestamp,
            },
          ]);
        }
      });

      // Listen for typing indicators
      socket.on("user-typing", ({ senderId }) => {
        if (senderId !== user._id) {
          setIsTyping(true);
        }
      });

      socket.on("user-stop-typing", () => {
        setIsTyping(false);
      });
    }

    return () => {
      if (socket) {
        socket.emit("leave-match", { matchId });
        socket.off("message");
        socket.off("user-typing");
        socket.off("user-stop-typing");
      }
    };
  }, [open, matchId, socket, isConnected, user]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const sendMessage = async () => {
    if (!input.trim() || !socket || !isConnected) return;

    const messageText = input.trim();
    setInput("");

    try {
      // Send via API (stores in DB)
      await api.post("/chat", {
        matchId,
        receiverId: partner._id,
        message: messageText,
      });

      // Also emit via socket for real-time
      socket.emit("send-message", {
        matchId,
        receiverId: partner._id,
        message: messageText,
      });

      // Stop typing indicator
      if (typingTimeoutRef.current) {
        clearTimeout(typingTimeoutRef.current);
      }
      socket.emit("stop-typing", { matchId, receiverId: partner._id });
    } catch (error) {
      console.error("Error sending message:", error);
      alert("Failed to send message");
    }
  };

  const handleTyping = () => {
    if (!socket || !isConnected) return;

    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }

    socket.emit("typing", { matchId, receiverId: partner._id });

    typingTimeoutRef.current = setTimeout(() => {
      socket.emit("stop-typing", { matchId, receiverId: partner._id });
    }, 3000);
  };

  if (!open) return null;

  const roomId = `match-${matchId}`;

  return (
    <>
      <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
        <div className="glass w-full max-w-lg rounded-xl p-4 flex flex-col h-[600px]">
          <div className="flex justify-between items-center mb-3">
            <div className="flex items-center gap-3">
              <div className="relative">
                <img
                  src={partner?.profilePicture || "/default-avatar.png"}
                  alt={partner?.name}
                  className="w-10 h-10 rounded-full"
                />
                {isConnected && (
                  <div className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 rounded-full border-2 border-white"></div>
                )}
              </div>
              <div>
                <p className="font-semibold">{partner?.name || "Skill Buddy"}</p>
                <p className="text-xs text-slate-500">
                  {isTyping ? "typing..." : isConnected ? "Online" : "Offline"}
                </p>
              </div>
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => setShowVideoCall(true)}
                className="p-2 rounded-lg bg-brand-600 text-white hover:bg-brand-700"
                title="Start video call"
              >
                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                  <path d="M2 6a2 2 0 012-2h6a2 2 0 012 2v8a2 2 0 01-2 2H4a2 2 0 01-2-2V6zM14.553 7.106a1 1 0 00-1.11.553l-3 6a1 1 0 00.553 1.341l1.232.308a1 1 0 00.553-1.341l1.232-.308a1 1 0 00.553-1.341l-1.232-.308a1 1 0 00-.553-1.341l1.232-.308z" />
                </svg>
              </button>
              <button
                onClick={onClose}
                className="text-slate-500 hover:text-slate-800 dark:hover:text-slate-200"
              >
                ✕
              </button>
            </div>
          </div>

          <div
            ref={scrollRef}
            className="flex-1 bg-slate-100 dark:bg-slate-800 rounded-lg overflow-y-auto p-3 space-y-2 mb-3"
          >
            {messages.map((m, idx) => {
              const isMe = m.sender === user._id || m.sender?._id === user._id;
              return (
                <div
                  key={idx}
                  className={`px-3 py-2 rounded-lg w-fit max-w-[80%] ${
                    isMe
                      ? "ml-auto bg-brand-600 text-white"
                      : "bg-white dark:bg-slate-700 text-slate-900 dark:text-white"
                  }`}
                >
                  <p className="text-sm">{m.message || m.text}</p>
                  {m.createdAt && (
                    <p className={`text-xs mt-1 ${isMe ? "text-brand-100" : "text-slate-500"}`}>
                      {new Date(m.createdAt).toLocaleTimeString([], {
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </p>
                  )}
                </div>
              );
            })}
          </div>

          <div className="flex gap-2">
            <input
              value={input}
              onChange={(e) => {
                setInput(e.target.value);
                handleTyping();
              }}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  sendMessage();
                }
              }}
              placeholder="Type a message..."
              className="flex-1 px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800"
              disabled={!isConnected}
            />
            <button
              onClick={sendMessage}
              disabled={!isConnected || !input.trim()}
              className="px-4 py-2 rounded-lg bg-brand-600 text-white hover:bg-brand-700 disabled:opacity-60"
            >
              Send
            </button>
          </div>
        </div>
      </div>

      <VideoCallModal
        open={showVideoCall}
        onClose={() => setShowVideoCall(false)}
        roomId={roomId}
        userId={user._id}
        partner={partner}
      />
    </>
  );
};

export default ChatPopup;
