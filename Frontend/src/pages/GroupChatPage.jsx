import { useEffect, useState, useRef, useContext, useCallback } from "react";
import { useParams, Link } from "react-router-dom";
import axios from "axios";
import { AuthContext } from "../context/AuthContext.jsx";
import { useSocket } from "../context/SocketContext.jsx";
import { useToast } from "../context/ToastContext.jsx";
import GroupInfoSidebar from "../components/GroupInfoSidebar.jsx";
import {
  Send, Paperclip, CalendarDays, Info, X, FileText,
  Trash2, Loader2, MessageSquare, SmilePlus, Search,
  Edit3, Check, CornerUpLeft, ImageIcon, Pin,
} from "lucide-react";
import { API_URL } from "../config.js";
import { formatDistanceToNow, format } from "date-fns";
import data from "@emoji-mart/data";
import Picker from "@emoji-mart/react";

// ─── Helpers ────────────────────────────────────────────────
function groupMessagesByDate(messages) {
  const groups = {};
  messages.forEach((msg) => {
    const d = new Date(msg.createdAt);
    const now = new Date();
    const yesterday = new Date(); yesterday.setDate(now.getDate() - 1);
    let label = d.toDateString() === now.toDateString() ? "Today"
      : d.toDateString() === yesterday.toDateString() ? "Yesterday"
      : format(d, "EEEE, MMMM d");
    if (!groups[label]) groups[label] = [];
    groups[label].push(msg);
  });
  return Object.entries(groups).map(([dateLabel, msgs]) => ({ dateLabel, msgs }));
}

// ─── MessageBubble ─────────────────────────────────────────
function MessageBubble({ msg, isMe, isFirst, onDelete, onEdit, onReact, onReply }) {
  const [hovered, setHovered] = useState(false);
  const [editing, setEditing] = useState(false);
  const [editVal, setEditVal] = useState(msg.content || "");
  const [showPicker, setShowPicker] = useState(false);
  const baseURL = API_URL.replace("/api", "");
  const fileExt = msg.fileUrl?.split(".").pop()?.toLowerCase();
  const fullFileUrl = msg.fileUrl
    ? (msg.fileUrl.startsWith("http") ? msg.fileUrl : `${baseURL}${msg.fileUrl}`)
    : null;

  const handleEditSubmit = (e) => {
    e.preventDefault();
    if (editVal.trim()) { onEdit(msg._id, editVal.trim()); setEditing(false); }
  };

  // Group reactions by emoji
  const reactionGroups = {};
  (msg.reactions || []).forEach((r) => {
    if (!reactionGroups[r.emoji]) reactionGroups[r.emoji] = [];
    reactionGroups[r.emoji].push(r.user?.name || "?");
  });

  if (msg.deleted) {
    return (
      <div className={`flex gap-2 mb-1 ${isMe ? "flex-row-reverse" : ""}`}>
        {!isMe && <div className="w-7 shrink-0" />}
        <span className="text-xs text-slate-600 italic px-3 py-1">Message deleted</span>
      </div>
    );
  }

  return (
    <div
      className={`flex items-end gap-2 mb-1 group/msg ${isMe ? "flex-row-reverse" : ""}`}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => { setHovered(false); setShowPicker(false); }}
    >
      {/* Avatar */}
      {!isMe && (
        <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold shrink-0 ${isFirst ? "bg-brand-600/30 text-brand-400" : "opacity-0"}`}>
          {msg.sender?.name?.charAt(0)?.toUpperCase()}
        </div>
      )}

      <div className={`max-w-[72%] flex flex-col ${isMe ? "items-end" : "items-start"} gap-0.5`}>
        {/* Sender name & time */}
        {isFirst && (
          <div className={`flex items-center gap-2 px-1 ${isMe ? "flex-row-reverse" : ""}`}>
            <span className="text-xs font-medium text-slate-400">{isMe ? "You" : msg.sender?.name || "Unknown"}</span>
            <span className="text-[10px] text-slate-600">{format(new Date(msg.createdAt), "h:mm a")}</span>
          </div>
        )}

        {/* Reply context */}
        {msg.replyTo && (
          <div className={`px-3 py-1.5 rounded-lg bg-surface-card border border-surface-border text-xs text-slate-400 max-w-[90%] mb-1 ${isMe ? "border-r-2 border-r-brand-600" : "border-l-2 border-l-slate-500"}`}>
            <span className="font-medium text-slate-300">{msg.replyTo.sender?.name || "Unknown"}</span>
            <p className="truncate mt-0.5">{msg.replyTo.content || "📎 File"}</p>
          </div>
        )}

        {/* Bubble */}
        <div className={`relative rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed ${
          isMe ? "bg-brand-600 text-white rounded-br-sm" : "bg-surface-elevated text-slate-200 rounded-bl-sm"
        }`}>
          {editing ? (
            <form onSubmit={handleEditSubmit} className="flex gap-2 items-end min-w-[200px]">
              <input
                autoFocus
                className="bg-transparent border-b border-white/40 outline-none flex-1 text-sm"
                value={editVal}
                onChange={(e) => setEditVal(e.target.value)}
              />
              <button type="submit" className="text-white/80 hover:text-white"><Check size={14} /></button>
              <button type="button" onClick={() => setEditing(false)} className="text-white/50 hover:text-white"><X size={14} /></button>
            </form>
          ) : (
            <>
              {msg.content && <p className="whitespace-pre-wrap break-words">{msg.content}</p>}
              {msg.edited && <span className="text-[10px] opacity-60 ml-1">(edited)</span>}
            </>
          )}

          {/* File */}
          {fullFileUrl && (
            msg.fileType === "image" ? (
              <img src={fullFileUrl} alt="image" className="max-w-full rounded-lg mt-2 max-h-60 object-cover cursor-pointer" onClick={() => window.open(fullFileUrl, "_blank")} />
            ) : msg.fileType === "video" ? (
              <video controls className="max-w-full rounded-lg mt-2 max-h-48">
                <source src={fullFileUrl} />
              </video>
            ) : (
              <a href={fullFileUrl} target="_blank" rel="noopener noreferrer"
                className={`flex items-center gap-2 mt-1.5 text-xs ${isMe ? "text-brand-200 hover:text-white" : "text-brand-400 hover:text-brand-300"} transition`}>
                <FileText size={13} />{msg.originalFileName || "Download"}
              </a>
            )
          )}
          {!isFirst && (
            <span className={`text-[10px] mt-0.5 block ${isMe ? "text-brand-200" : "text-slate-500"}`}>
              {format(new Date(msg.createdAt), "h:mm a")}
            </span>
          )}
        </div>

        {/* Reactions */}
        {Object.keys(reactionGroups).length > 0 && (
          <div className="flex flex-wrap gap-1 mt-0.5">
            {Object.entries(reactionGroups).map(([emoji, users]) => (
              <button
                key={emoji}
                onClick={() => onReact(msg._id, emoji)}
                title={users.join(", ")}
                className="flex items-center gap-1 bg-surface-elevated border border-surface-border rounded-full px-2 py-0.5 text-xs hover:border-brand-600/40 transition"
              >
                {emoji} <span className="text-slate-400">{users.length}</span>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Action toolbar */}
      {hovered && (
        <div className={`flex items-center gap-0.5 bg-surface-elevated border border-surface-border rounded-lg px-1.5 py-1 shadow-lg shrink-0 ${isMe ? "mr-1" : "ml-1"}`}>
          <ActionBtn title="Reply" onClick={() => onReply(msg)}>
            <CornerUpLeft size={13} />
          </ActionBtn>
          <div className="relative">
            <ActionBtn title="React" onClick={() => setShowPicker(!showPicker)}>
              <SmilePlus size={13} />
            </ActionBtn>
            {showPicker && (
              <div className={`absolute bottom-full mb-2 z-50 ${isMe ? "right-0" : "left-0"}`}>
                <Picker
                  data={data}
                  theme="dark"
                  previewPosition="none"
                  skinTonePosition="none"
                  onEmojiSelect={(e) => { onReact(msg._id, e.native); setShowPicker(false); }}
                  perLine={8}
                />
              </div>
            )}
          </div>
          {isMe && (
            <>
              <ActionBtn title="Edit" onClick={() => { setEditing(true); setEditVal(msg.content || ""); }}>
                <Edit3 size={13} />
              </ActionBtn>
              <ActionBtn title="Delete" danger onClick={() => onDelete(msg._id)}>
                <Trash2 size={13} />
              </ActionBtn>
            </>
          )}
        </div>
      )}
    </div>
  );
}

function ActionBtn({ children, onClick, title, danger }) {
  return (
    <button title={title} onClick={onClick}
      className={`p-1.5 rounded-md transition ${danger ? "text-slate-400 hover:text-red-400 hover:bg-red-500/10" : "text-slate-400 hover:text-white hover:bg-white/10"}`}>
      {children}
    </button>
  );
}

// ─── Main Page ─────────────────────────────────────────────
export default function GroupChatPage() {
  const { groupId } = useParams();
  const { user } = useContext(AuthContext);
  const { socket, joinGroup, leaveGroup, emitTypingStart, emitTypingStop } = useSocket();
  const { toast } = useToast();

  const [messages, setMessages] = useState([]);
  const [group, setGroup] = useState(null);
  const [input, setInput] = useState("");
  const [file, setFile] = useState(null);
  const [showSidebar, setShowSidebar] = useState(false);
  const [loadingMsgs, setLoadingMsgs] = useState(true);
  const [sending, setSending] = useState(false);
  const [typingUser, setTypingUser] = useState(null);
  const [replyTo, setReplyTo] = useState(null);
  const [showSearch, setShowSearch] = useState(false);
  const [searchQ, setSearchQ] = useState("");
  const [searchResults, setSearchResults] = useState([]);

  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);
  const fileInputRef = useRef(null);
  const typingTimeoutRef = useRef(null);

  const scrollToBottom = useCallback(() =>
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" }), []);

  const fetchMessages = useCallback(async () => {
    try {
      const res = await axios.get(`/messages/${groupId}?limit=100`);
      setMessages(Array.isArray(res.data) ? res.data : []);
    } catch {}
    finally { setLoadingMsgs(false); }
  }, [groupId]);

  useEffect(() => {
    axios.get(`/groups/${groupId}`).then((r) => setGroup(r.data)).catch(() => {});
    fetchMessages();
    joinGroup(groupId);
    return () => leaveGroup(groupId);
  }, [groupId, fetchMessages, joinGroup, leaveGroup]);

  useEffect(() => { if (!loadingMsgs) scrollToBottom(); }, [messages, loadingMsgs, scrollToBottom]);

  // Socket events
  useEffect(() => {
    if (!socket) return;
    const onNew = (msg) => setMessages((prev) => [...prev, msg]);
    const onDeleted = ({ messageId }) => setMessages((prev) => prev.map((m) => m._id === messageId ? { ...m, deleted: true, content: "" } : m));
    const onEdited = (updated) => setMessages((prev) => prev.map((m) => m._id === updated._id ? updated : m));
    const onReaction = ({ messageId, reactions }) => setMessages((prev) => prev.map((m) => m._id === messageId ? { ...m, reactions } : m));
    const onTyping = ({ userName, typing }) => setTypingUser(typing ? userName : null);

    socket.on("message:new", onNew);
    socket.on("message:deleted", onDeleted);
    socket.on("message:edited", onEdited);
    socket.on("message:reaction", onReaction);
    socket.on("typing:update", onTyping);
    return () => {
      socket.off("message:new", onNew);
      socket.off("message:deleted", onDeleted);
      socket.off("message:edited", onEdited);
      socket.off("message:reaction", onReaction);
      socket.off("typing:update", onTyping);
    };
  }, [socket]);

  const handleInputChange = (e) => {
    setInput(e.target.value);
    emitTypingStart(groupId, user?.name);
    clearTimeout(typingTimeoutRef.current);
    typingTimeoutRef.current = setTimeout(() => emitTypingStop(groupId), 2000);
  };

  const sendMessage = async (e) => {
    e.preventDefault();
    if (!input.trim() && !file) return;
    setSending(true);
    emitTypingStop(groupId);
    const formData = new FormData();
    formData.append("groupId", groupId);
    if (input.trim()) formData.append("content", input.trim());
    if (file) formData.append("file", file);
    if (replyTo) formData.append("replyToId", replyTo._id);
    try {
      await axios.post("/messages", formData, { headers: { "Content-Type": "multipart/form-data" } });
      setInput(""); setFile(null); setReplyTo(null);
      if (fileInputRef.current) fileInputRef.current.value = "";
      scrollToBottom();
    } catch { toast({ type: "error", message: "Failed to send" }); }
    finally { setSending(false); inputRef.current?.focus(); }
  };

  const handleDelete = async (id) => {
    try { await axios.delete(`/messages/${id}`); }
    catch { toast({ type: "error", message: "Could not delete" }); }
  };

  const handleEdit = async (id, content) => {
    try { await axios.patch(`/messages/${id}/edit`, { content }); }
    catch { toast({ type: "error", message: "Could not edit" }); }
  };

  const handleReact = async (id, emoji) => {
    try { await axios.post(`/messages/${id}/react`, { emoji }); }
    catch { toast({ type: "error", message: "Could not react" }); }
  };

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!searchQ.trim()) return;
    try {
      const res = await axios.get(`/messages/search?q=${searchQ}&groupId=${groupId}`);
      setSearchResults(res.data);
    } catch { toast({ type: "error", message: "Search failed" }); }
  };

  const grouped = groupMessagesByDate(messages);
  const baseURL = API_URL.replace("/api", "");

  return (
    <div className="flex h-screen bg-surface overflow-hidden">
      {/* MAIN CHAT */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Header */}
        <header className="flex items-center justify-between px-4 h-14 bg-surface-card border-b border-surface-border shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-8 h-8 bg-brand-600/20 rounded-lg flex items-center justify-center text-brand-400 font-bold text-sm shrink-0">
              {group?.avatar || group?.name?.charAt(0)?.toUpperCase()}
            </div>
            <div className="min-w-0">
              <h1 className="text-sm font-semibold text-white truncate">{group?.name || "Group Chat"}</h1>
              <p className="text-xs text-slate-500">{group?.members?.length || 0} members · {messages.length} messages</p>
            </div>
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            <button onClick={() => { setShowSearch(!showSearch); setSearchResults([]); }} className={`btn-ghost text-xs py-1.5 px-3 ${showSearch ? "bg-surface-elevated text-white" : ""}`}>
              <Search size={13} />
            </button>
            <Link to={`/groups/${groupId}/calendar`} className="btn-ghost text-xs py-1.5 px-3 hidden sm:flex">
              <CalendarDays size={13} /> Calendar
            </Link>
            <button onClick={() => setShowSidebar((p) => !p)} className={`btn-ghost text-xs py-1.5 px-3 ${showSidebar ? "bg-surface-elevated text-white" : ""}`}>
              <Info size={13} />
            </button>
          </div>
        </header>

        {/* Search bar */}
        {showSearch && (
          <div className="px-4 py-2 bg-surface-card border-b border-surface-border">
            <form onSubmit={handleSearch} className="flex gap-2">
              <input className="input flex-1 py-2 text-sm" placeholder="Search messages..." value={searchQ} onChange={(e) => setSearchQ(e.target.value)} autoFocus />
              <button type="submit" className="btn-primary text-xs px-4 py-2">Search</button>
              <button type="button" onClick={() => { setShowSearch(false); setSearchResults([]); setSearchQ(""); }} className="btn-ghost text-xs px-3 py-2"><X size={14} /></button>
            </form>
            {searchResults.length > 0 && (
              <div className="mt-2 space-y-1 max-h-48 overflow-y-auto">
                {searchResults.map((m) => (
                  <div key={m._id} className="text-xs bg-surface-elevated rounded-lg px-3 py-2">
                    <span className="text-brand-400 font-medium">{m.sender?.name}: </span>
                    <span className="text-slate-300">{m.content}</span>
                    <span className="text-slate-600 ml-2">{format(new Date(m.createdAt), "MMM d, h:mm a")}</span>
                  </div>
                ))}
              </div>
            )}
            {searchResults.length === 0 && searchQ && (
              <p className="text-xs text-slate-500 mt-2">No results for "{searchQ}"</p>
            )}
          </div>
        )}

        {/* Messages area */}
        <div className="flex-1 overflow-y-auto px-4 py-4">
          {loadingMsgs ? (
            <div className="flex items-center justify-center h-full">
              <Loader2 size={22} className="text-brand-400 animate-spin" />
            </div>
          ) : messages.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-center">
              <div className="w-16 h-16 bg-surface-elevated rounded-2xl flex items-center justify-center mx-auto mb-4">
                <MessageSquare size={24} className="text-slate-500" />
              </div>
              <p className="text-white font-semibold mb-1">Start the conversation</p>
              <p className="text-slate-400 text-sm">Be the first to send a message in <span className="text-white font-medium">{group?.name}</span></p>
            </div>
          ) : (
            grouped.map(({ dateLabel, msgs }) => (
              <div key={dateLabel}>
                <div className="flex items-center gap-3 my-5">
                  <div className="flex-1 border-t border-surface-border" />
                  <span className="text-[11px] text-slate-500 font-medium bg-surface px-2">{dateLabel}</span>
                  <div className="flex-1 border-t border-surface-border" />
                </div>
                {msgs.map((msg, idx) => {
                  const isMe = msg.sender?._id === user?._id;
                  const isFirst = idx === 0 || msgs[idx - 1]?.sender?._id !== msg.sender?._id ||
                    (new Date(msg.createdAt) - new Date(msgs[idx - 1]?.createdAt)) > 5 * 60 * 1000;
                  return (
                    <MessageBubble
                      key={msg._id}
                      msg={msg}
                      isMe={isMe}
                      isFirst={isFirst}
                      onDelete={handleDelete}
                      onEdit={handleEdit}
                      onReact={handleReact}
                      onReply={setReplyTo}
                    />
                  );
                })}
              </div>
            ))
          )}
          {typingUser && (
            <div className="flex items-center gap-2 mt-2 text-xs text-slate-400">
              <div className="flex gap-0.5">
                {[0, 1, 2].map(i => (
                  <span key={i} className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: `${i * 0.15}s` }} />
                ))}
              </div>
              {typingUser} is typing...
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Reply preview */}
        {replyTo && (
          <div className="px-4 py-2 bg-surface-card border-t border-surface-border flex items-center gap-3">
            <CornerUpLeft size={14} className="text-brand-400 shrink-0" />
            <div className="flex-1 min-w-0">
              <p className="text-xs text-brand-400 font-medium">Replying to {replyTo.sender?.name}</p>
              <p className="text-xs text-slate-400 truncate">{replyTo.content || "File"}</p>
            </div>
            <button onClick={() => setReplyTo(null)} className="text-slate-500 hover:text-white transition"><X size={14} /></button>
          </div>
        )}

        {/* File preview */}
        {file && (
          <div className="px-4 py-2 bg-surface-card border-t border-surface-border flex items-center gap-2">
            <FileText size={14} className="text-slate-400" />
            <span className="text-xs text-slate-300 flex-1 truncate">{file.name}</span>
            <span className="text-xs text-slate-500">{(file.size / 1024).toFixed(0)} KB</span>
            <button onClick={() => { setFile(null); if (fileInputRef.current) fileInputRef.current.value = ""; }} className="text-slate-500 hover:text-red-400 transition"><X size={14} /></button>
          </div>
        )}

        {/* Input bar */}
        <form onSubmit={sendMessage} className="flex items-end gap-2 px-4 py-3 bg-surface-card border-t border-surface-border">
          <button type="button" onClick={() => fileInputRef.current?.click()} className="text-slate-500 hover:text-slate-300 p-2 rounded-lg hover:bg-surface-elevated transition shrink-0">
            <Paperclip size={18} />
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*,video/*,application/pdf,.doc,.docx,.ppt,.pptx,.xls,.xlsx,.txt"
            onChange={(e) => {
              const f = e.target.files[0];
              if (f && f.size > 50 * 1024 * 1024) { toast({ type: "error", message: "Max 50MB" }); e.target.value = ""; return; }
              setFile(f || null);
            }}
            className="hidden"
          />
          <textarea
            ref={inputRef}
            value={input}
            onChange={handleInputChange}
            placeholder={`Message ${group?.name || "group"}...`}
            className="input flex-1 py-2.5 resize-none min-h-[42px] max-h-[120px] overflow-y-auto"
            rows={1}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); sendMessage(e); }
            }}
            onInput={(e) => {
              e.target.style.height = "auto";
              e.target.style.height = Math.min(e.target.scrollHeight, 120) + "px";
            }}
          />
          <button type="submit" disabled={sending || (!input.trim() && !file)} className="btn-primary py-2.5 px-4 shrink-0">
            {sending ? <Loader2 size={16} className="animate-spin" /> : <Send size={16} />}
          </button>
        </form>
      </div>

      {/* GROUP SIDEBAR */}
      {showSidebar && (
        <div className="w-72 border-l border-surface-border shrink-0 overflow-y-auto bg-surface-card hidden sm:block">
          <GroupInfoSidebar groupId={groupId} currentUserId={user?._id} onClose={() => setShowSidebar(false)} />
        </div>
      )}
    </div>
  );
}
