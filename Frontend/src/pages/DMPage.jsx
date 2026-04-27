import { useEffect, useState, useRef, useContext, useCallback } from "react";
import { useParams, Link } from "react-router-dom";
import axios from "axios";
import { AuthContext } from "../context/AuthContext.jsx";
import { useSocket } from "../context/SocketContext.jsx";
import { useToast } from "../context/ToastContext.jsx";
import { Send, ArrowLeft, Loader2, MessageSquare } from "lucide-react";
import { format, isToday, isYesterday } from "date-fns";
import { API_URL } from "../config.js";

export default function DMPage() {
  const { userId } = useParams();
  const { user } = useContext(AuthContext);
  const { socket, joinDM, isOnline } = useSocket();
  const { toast } = useToast();
  const [messages, setMessages] = useState([]);
  const [otherUser, setOtherUser] = useState(null);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);

  const scrollToBottom = useCallback(() =>
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" }), []);

  const fetchMessages = useCallback(async () => {
    try {
      const res = await axios.get(`/messages/direct/${userId}`);
      setMessages(Array.isArray(res.data) ? res.data : []);
    } catch {}
    finally { setLoading(false); }
  }, [userId]);

  useEffect(() => {
    axios.get(`/users/${userId}`).then(r => setOtherUser(r.data)).catch(() => {});
    fetchMessages();
    const roomId = [user?._id?.toString(), userId].sort().join("-");
    joinDM(roomId);
  }, [userId, fetchMessages, joinDM, user?._id]);

  useEffect(() => { scrollToBottom(); }, [messages, loading, scrollToBottom]);

  useEffect(() => {
    if (!socket) return;
    const handler = (msg) => {
      if ((msg.sender?._id === userId || msg.sender === userId) || (msg.recipient === userId || msg.recipient?._id === userId)) {
        setMessages(prev => [...prev, msg]);
        scrollToBottom();
      }
    };
    const roomId = [user?._id?.toString(), userId].sort().join("-");
    socket.on("dm:new", handler);
    return () => socket.off("dm:new", handler);
  }, [socket, userId, user?._id, scrollToBottom]);

  const sendMessage = async (e) => {
    e.preventDefault();
    if (!input.trim()) return;
    setSending(true);
    try {
      await axios.post("/messages/direct", { recipientId: userId, content: input.trim() });
      setInput("");
      await fetchMessages();
      scrollToBottom();
    } catch { toast({ type: "error", message: "Failed to send" }); }
    finally { setSending(false); inputRef.current?.focus(); }
  };

  const baseURL = API_URL.replace("/api", "");
  const otherAvatar = otherUser?.profileImage
    ? (otherUser.profileImage.startsWith("http") ? otherUser.profileImage : `${baseURL}${otherUser.profileImage}`)
    : null;
  const online = isOnline(userId);

  // Group by date
  const grouped = {};
  messages.forEach(msg => {
    const d = new Date(msg.createdAt);
    const label = isToday(d) ? "Today" : isYesterday(d) ? "Yesterday" : format(d, "MMMM d, yyyy");
    if (!grouped[label]) grouped[label] = [];
    grouped[label].push(msg);
  });

  return (
    <div className="flex flex-col h-screen bg-surface">
      {/* Header */}
      <header className="flex items-center gap-3 px-4 h-14 bg-surface-card border-b border-surface-border shrink-0">
        <Link to="/people" className="text-slate-500 hover:text-white transition mr-1">
          <ArrowLeft size={18} />
        </Link>
        <div className="relative">
          {otherAvatar ? (
            <img src={otherAvatar} className="w-8 h-8 rounded-full object-cover" alt={otherUser?.name} />
          ) : (
            <div className="w-8 h-8 rounded-full bg-brand-600/20 flex items-center justify-center text-brand-400 font-bold text-sm">
              {otherUser?.name?.charAt(0)?.toUpperCase() || "?"}
            </div>
          )}
          <div className={`absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full border-2 border-surface-card ${online ? "bg-emerald-500" : "bg-slate-600"}`} />
        </div>
        <div>
          <p className="text-sm font-semibold text-white">{otherUser?.name || "Loading..."}</p>
          <p className="text-xs text-slate-500">{online ? "Online" : "Offline"}</p>
        </div>
        <Link to={`/profile/${userId}`} className="ml-auto btn-ghost text-xs py-1.5 px-3">View Profile</Link>
      </header>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-4 py-4">
        {loading ? (
          <div className="flex items-center justify-center h-full">
            <Loader2 size={22} className="text-brand-400 animate-spin" />
          </div>
        ) : messages.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-center">
            <div className="w-14 h-14 bg-surface-elevated rounded-2xl flex items-center justify-center mx-auto mb-3">
              <MessageSquare size={22} className="text-slate-500" />
            </div>
            <p className="text-white font-medium mb-1">Start a conversation</p>
            <p className="text-slate-400 text-sm">Send {otherUser?.name?.split(" ")[0] || "them"} a message!</p>
          </div>
        ) : (
          Object.entries(grouped).map(([label, msgs]) => (
            <div key={label}>
              <div className="flex items-center gap-3 my-4">
                <div className="flex-1 border-t border-surface-border" />
                <span className="text-[11px] text-slate-500 font-medium">{label}</span>
                <div className="flex-1 border-t border-surface-border" />
              </div>
              {msgs.map((msg, idx) => {
                const isMe = msg.sender?._id === user?._id || msg.sender === user?._id;
                const isFirst = idx === 0 || (msgs[idx-1]?.sender?._id ?? msgs[idx-1]?.sender) !== (msg.sender?._id ?? msg.sender);
                return (
                  <div key={msg._id} className={`flex gap-2 mb-1 items-end ${isMe ? "flex-row-reverse" : ""}`}>
                    {!isMe && (
                      <div className={`w-7 h-7 rounded-full bg-brand-600/20 flex items-center justify-center text-brand-400 text-xs font-bold shrink-0 ${!isFirst ? "opacity-0" : ""}`}>
                        {otherUser?.name?.charAt(0)?.toUpperCase()}
                      </div>
                    )}
                    <div className={`max-w-[70%] flex flex-col ${isMe ? "items-end" : "items-start"}`}>
                      <div className={`rounded-2xl px-3.5 py-2.5 text-sm ${isMe ? "bg-brand-600 text-white rounded-br-sm" : "bg-surface-elevated text-slate-200 rounded-bl-sm"}`}>
                        <p className="whitespace-pre-wrap break-words">{msg.content}</p>
                        <span className={`text-[10px] mt-0.5 block ${isMe ? "text-brand-200" : "text-slate-500"}`}>
                          {format(new Date(msg.createdAt), "h:mm a")}
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          ))
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <form onSubmit={sendMessage} className="flex gap-2 px-4 py-3 bg-surface-card border-t border-surface-border">
        <input
          ref={inputRef}
          type="text"
          value={input}
          onChange={e => setInput(e.target.value)}
          placeholder={`Message ${otherUser?.name?.split(" ")[0] || "them"}...`}
          className="input flex-1 py-2.5"
          onKeyDown={e => { if (e.key === "Enter") { e.preventDefault(); sendMessage(e); } }}
        />
        <button type="submit" disabled={sending || !input.trim()} className="btn-primary px-4 py-2.5 shrink-0">
          {sending ? <Loader2 size={16} className="animate-spin" /> : <Send size={16} />}
        </button>
      </form>
    </div>
  );
}
