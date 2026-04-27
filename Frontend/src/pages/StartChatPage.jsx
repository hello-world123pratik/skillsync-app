import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import { Search, ArrowRight, User, Loader2, MapPin, BadgeCheck } from "lucide-react";
import { useSocket } from "../context/SocketContext.jsx";
import { API_URL } from "../config.js";
import EmptyState from "../components/ui/EmptyState.jsx";
import { formatDistanceToNow } from "date-fns";

export default function StartChatPage() {
  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const { isOnline } = useSocket();

  const fetchUsers = async (q = "") => {
    setLoading(true);
    try {
      const params = q ? `?search=${encodeURIComponent(q)}` : "";
      const res = await axios.get(`/users${params}`);
      setUsers(Array.isArray(res.data) ? res.data : []);
    } catch { console.error("users fetch failed"); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchUsers(); }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    fetchUsers(search);
  };

  const baseURL = API_URL.replace("/api", "");

  return (
    <div className="h-full overflow-y-auto">
      <div className="max-w-2xl mx-auto px-4 py-10 pb-24 md:pb-10">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-white mb-1">People</h1>
          <p className="text-slate-400">Browse profiles and connect with other members</p>
        </div>

        <form onSubmit={handleSearch} className="relative mb-6">
          <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500 pointer-events-none" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name or skill..."
            className="input pl-10 pr-24"
          />
          <button type="submit" className="absolute right-2 top-1/2 -translate-y-1/2 btn-primary text-xs py-1.5 px-4">Search</button>
        </form>

        {loading ? (
          <div className="flex justify-center py-12"><Loader2 size={22} className="text-brand-400 animate-spin" /></div>
        ) : users.length === 0 ? (
          <EmptyState icon={<User size={24} />} title="No users found" description={search ? `No match for "${search}"` : "No other users yet"} />
        ) : (
          <div className="space-y-2">
            {users.map(u => {
              const online = isOnline(u._id);
              const avatarUrl = u.profileImage ? (u.profileImage.startsWith("http") ? u.profileImage : `${baseURL}${u.profileImage}`) : null;
              return (
                <Link key={u._id} to={`/profile/${u._id}`}
                  className="card flex items-center gap-4 p-4 hover:border-brand-600/30 transition group">
                  <div className="relative shrink-0">
                    {avatarUrl ? (
                      <img src={avatarUrl} alt={u.name} className="w-11 h-11 rounded-xl object-cover" />
                    ) : (
                      <div className="w-11 h-11 rounded-xl bg-brand-600/20 flex items-center justify-center text-brand-400 font-bold text-lg">
                        {u.name?.charAt(0)?.toUpperCase()}
                      </div>
                    )}
                    <div className={`absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full border-2 border-surface-card ${online ? "bg-emerald-500" : "bg-slate-600"}`} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-white font-medium text-sm">{u.name}</p>
                    {u.bio ? (
                      <p className="text-slate-400 text-xs truncate mt-0.5">{u.bio}</p>
                    ) : (
                      <p className="text-slate-600 text-xs mt-0.5">{online ? "Online now" : u.lastSeen ? `Active ${formatDistanceToNow(new Date(u.lastSeen), { addSuffix: true })}` : "New member"}</p>
                    )}
                    {u.skills?.length > 0 && (
                      <div className="flex gap-1.5 mt-1.5 flex-wrap">
                        {u.skills.slice(0, 3).map(s => (
                          <span key={s} className="badge bg-brand-600/10 text-brand-400 text-[10px] py-0.5 px-2">{s}</span>
                        ))}
                      </div>
                    )}
                  </div>
                  <ArrowRight size={15} className="text-slate-600 group-hover:text-slate-400 transition shrink-0" />
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
