import { useEffect, useState } from "react";
import axios from "axios";
import { Edit3, Check, X, UserMinus, LogOut, Users, Crown, Tag, Globe, Lock, Calendar } from "lucide-react";
import { useToast } from "../context/ToastContext.jsx";
import { useSocket } from "../context/SocketContext.jsx";
import { Link, useNavigate } from "react-router-dom";
import { formatDistanceToNow } from "date-fns";

export default function GroupInfoSidebar({ groupId, currentUserId }) {
  const [group, setGroup] = useState(null);
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({ name: "", description: "", tags: "" });
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();
  const { isOnline } = useSocket();
  const navigate = useNavigate();

  const fetchGroup = async () => {
    try {
      setLoading(true);
      const res = await axios.get(`/groups/${groupId}`);
      setGroup(res.data);
      setForm({ name: res.data.name, description: res.data.description || "", tags: (res.data.tags || []).join(", ") });
    } catch { toast({ type: "error", message: "Failed to load group" }); }
    finally { setLoading(false); }
  };

  useEffect(() => { if (groupId) fetchGroup(); }, [groupId]);

  const handleSave = async () => {
    if (!form.name.trim()) { toast({ type: "error", message: "Name required" }); return; }
    try {
      await axios.put(`/groups/${groupId}`, { ...form, tags: form.tags.split(",").map(t => t.trim()).filter(Boolean) });
      setEditing(false);
      toast({ type: "success", message: "Group updated" });
      fetchGroup();
    } catch { toast({ type: "error", message: "Failed to update" }); }
  };

  const handleRemove = async (memberId) => {
    if (!window.confirm("Remove this member?")) return;
    try {
      await axios.delete(`/groups/${groupId}/members/${memberId}`);
      toast({ type: "success", message: "Member removed" });
      fetchGroup();
    } catch { toast({ type: "error", message: "Failed" }); }
  };

  const handleLeave = async () => {
    if (!window.confirm("Leave this group?")) return;
    try {
      await axios.post(`/groups/${groupId}/leave`);
      toast({ type: "info", message: "You left the group" });
      navigate("/my-groups");
    } catch { toast({ type: "error", message: "Failed to leave" }); }
  };

  const isAdmin = group?.admins?.some(a => (a._id || a).toString() === currentUserId?.toString());

  if (loading) return <div className="flex items-center justify-center h-40"><div className="w-5 h-5 border-2 border-brand-500 border-t-transparent rounded-full animate-spin" /></div>;
  if (!group) return <p className="p-4 text-slate-400 text-sm">Not found</p>;

  return (
    <div className="flex flex-col h-full">
      {/* Group header */}
      <div className="p-4 border-b border-surface-border">
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Group Info</h2>
          {isAdmin && !editing && (
            <button onClick={() => setEditing(true)} className="text-slate-400 hover:text-white transition p-1 rounded"><Edit3 size={13} /></button>
          )}
          {editing && (
            <div className="flex gap-1">
              <button onClick={handleSave} className="text-emerald-400 hover:text-emerald-300 p-1 rounded"><Check size={13} /></button>
              <button onClick={() => setEditing(false)} className="text-slate-400 hover:text-white p-1 rounded"><X size={13} /></button>
            </div>
          )}
        </div>

        {editing ? (
          <div className="space-y-2">
            <input className="input text-sm py-1.5" value={form.name} onChange={e => setForm({...form, name: e.target.value})} placeholder="Group name" />
            <textarea className="input text-sm py-1.5 h-16 resize-none" value={form.description} onChange={e => setForm({...form, description: e.target.value})} placeholder="Description" />
            <input className="input text-sm py-1.5" value={form.tags} onChange={e => setForm({...form, tags: e.target.value})} placeholder="Tags (comma separated)" />
          </div>
        ) : (
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="text-2xl select-none">{group.avatar || "👥"}</span>
              <div>
                <p className="text-white font-semibold">{group.name}</p>
                <p className="text-xs text-slate-500 flex items-center gap-1">
                  {group.isPublic ? <><Globe size={10} /> Public</> : <><Lock size={10} /> Private</>}
                  {group.lastActivity && ` · active ${formatDistanceToNow(new Date(group.lastActivity), { addSuffix: true })}`}
                </p>
              </div>
            </div>
            {group.description && <p className="text-sm text-slate-400 leading-relaxed">{group.description}</p>}
            {group.tags?.length > 0 && (
              <div className="flex flex-wrap gap-1.5 mt-2">
                {group.tags.map(t => (
                  <span key={t} className="badge bg-surface-border text-slate-400 text-[10px] py-0.5 px-2">{t}</span>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Quick links */}
      <div className="px-3 py-2 border-b border-surface-border">
        <Link to={`/groups/${groupId}/calendar`} className="flex items-center gap-2 px-2 py-2 rounded-lg text-sm text-slate-400 hover:text-white hover:bg-surface-elevated transition">
          <Calendar size={14} /> View Calendar
        </Link>
      </div>

      {/* Members */}
      <div className="flex-1 overflow-y-auto p-3">
        <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2 flex items-center gap-1.5 px-2">
          <Users size={11} /> Members ({group.members?.length || 0})
        </p>
        <div className="space-y-0.5">
          {group.members?.map(m => {
            const isCreator = (group.createdBy?._id || group.createdBy)?.toString() === m._id?.toString();
            const memberOnline = isOnline(m._id);
            return (
              <div key={m._id} className="flex items-center gap-2 px-2 py-1.5 rounded-lg hover:bg-surface-elevated transition group">
                <div className="relative shrink-0">
                  <div className="w-7 h-7 rounded-full bg-brand-600/20 flex items-center justify-center text-brand-400 text-xs font-bold">
                    {m.name?.charAt(0)?.toUpperCase()}
                  </div>
                  <div className={`absolute -bottom-0.5 -right-0.5 w-2 h-2 rounded-full border border-surface-card ${memberOnline ? "bg-emerald-500" : "bg-slate-600"}`} />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs text-slate-200 truncate">{m.name}</p>
                  <p className="text-[10px] text-slate-600">{memberOnline ? "Online" : "Offline"}</p>
                </div>
                {isCreator && <Crown size={11} className="text-amber-400 shrink-0" />}
                {isAdmin && m._id !== currentUserId && !isCreator && (
                  <button onClick={() => handleRemove(m._id)} className="opacity-0 group-hover:opacity-100 text-slate-600 hover:text-red-400 transition p-1">
                    <UserMinus size={12} />
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Leave */}
      <div className="p-3 border-t border-surface-border">
        <button onClick={handleLeave} className="btn-danger w-full text-xs py-2">
          <LogOut size={13} /> Leave Group
        </button>
      </div>
    </div>
  );
}
