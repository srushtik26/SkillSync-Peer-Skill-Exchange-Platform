import { useEffect, useRef, useState } from "react";

const autoReplies = [
  "Hey! Great to connect 👋",
  "I can share a quick roadmap for you.",
  "Let's set a time this week?",
  "Sending you starter resources now!",
  "Excited to learn from you too.",
];

const ChatPopup = ({ open, onClose, partner }) => {
  const [messages, setMessages] = useState([
    { from: "bot", text: "Say hi and start collaborating!" },
  ]);
  const [input, setInput] = useState("");
  const scrollRef = useRef(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  if (!open) return null;

  const sendMessage = () => {
    if (!input.trim()) return;
    const userMsg = { from: "me", text: input.trim() };
    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setTimeout(() => {
      const reply = autoReplies[Math.floor(Math.random() * autoReplies.length)];
      setMessages((prev) => [...prev, { from: "bot", text: reply }]);
    }, 700);
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="glass w-full max-w-lg rounded-xl p-4">
        <div className="flex justify-between items-center mb-3">
          <div>
            <p className="font-semibold">{partner?.name || "Skill Buddy"}</p>
            <p className="text-sm text-slate-500">Not real-time — simulated demo</p>
          </div>
          <button onClick={onClose} className="text-slate-500 hover:text-slate-800">
            ✕
          </button>
        </div>
        <div
          ref={scrollRef}
          className="bg-slate-100 dark:bg-slate-800 rounded-lg h-64 overflow-y-auto p-3 space-y-2"
        >
          {messages.map((m, idx) => (
            <div
              key={idx}
              className={`px-3 py-2 rounded-lg w-fit max-w-[80%] ${
                m.from === "me"
                  ? "ml-auto bg-brand-600 text-white"
                  : "bg-white dark:bg-slate-700 text-slate-900 dark:text-white"
              }`}
            >
              {m.text}
            </div>
          ))}
        </div>
        <div className="mt-3 flex gap-2">
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && sendMessage()}
            placeholder="Type a message..."
            className="flex-1 px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800"
          />
          <button
            onClick={sendMessage}
            className="px-4 py-2 rounded-lg bg-brand-600 text-white hover:bg-brand-700"
          >
            Send
          </button>
        </div>
      </div>
    </div>
  );
};

export default ChatPopup;

