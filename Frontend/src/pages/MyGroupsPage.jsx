import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import { Search, UserPlus, CalendarDays, MessageSquare, Users, Globe, Loader2, Tag, Filter, X } from "lucide-react";
import { useToast } from "../context/ToastContext.jsx";
import { motion } from "framer-motion";
import EmptyState from "../components/ui/EmptyState.jsx";
import { SkeletonCard } from "../components/ui/Skeleton.jsx";

const POPULAR_TAGS = ["JavaScript","Python","Design","Machine Learning","React","DevOps","Mobile","Open Source","AI","Startup"];

export default function MyGroupsPage() {
  const [groups, setGroups] = useState([]);
  const [myGroupIds, setMyGroupIds] = useState(new Set());
  const [search, setSearch] = useState("");
  const [activeTag, setActiveTag] = useState("");
  const [loading, setLoading] = useState(true);
  const [joiningId, setJoiningId] = useState(null);
  const { toast } = useToast();

  const fetchGroups = async (q = "", tag = "") => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (q) params.set("search", q);
      if (tag) params.set("tag", tag);
      const [allRes, myRes] = await Promise.all([
        axios.get(`/groups?${params}`),
        axios.get("/groups/my"),
      ]);
      setGroups(Array.isArray(allRes.data) ? allRes.data : []);
      setMyGroupIds(new Set((myRes.data || []).map((g) => g._id)));
    } catch {
      toast({ type: "error", message: "Failed to load groups" });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchGroups(); }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    fetchGroups(search, activeTag);
  };

  const handleTagClick = (tag) => {
    const next = activeTag === tag ? "" : tag;
    setActiveTag(next);
    fetchGroups(search, next);
  };

  const handleJoin = async (groupId) => {
    setJoiningId(groupId);
    try {
      await axios.post(`/groups/${groupId}/join`);
      setMyGroupIds((prev) => new Set([...prev, groupId]));
      toast({ type: "success", message: "Joined group! 🎉" });
    } catch (err) {
      toast({ type: "error", message: err.response?.data?.message || "Could not join" });
    } finally {
      setJoiningId(null);
    }
  };

  return (
    <div className="h-full overflow-y-auto">
      <div className="max-w-4xl mx-auto px-4 py-10 pb-24 md:pb-10">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-white mb-1">Discover Groups</h1>
          <p className="text-slate-400">Find communities that match your skills and interests</p>
        </div>

        {/* Search */}
        <form onSubmit={handleSearch} className="relative mb-4">
          <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500 pointer-events-none" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name, description or tag..."
            className="input pl-10 pr-24"
          />
          <button type="submit" className="absolute right-2 top-1/2 -translate-y-1/2 btn-primary text-xs py-1.5 px-4">
            Search
          </button>
        </form>

        {/* Tag chips */}
        <div className="flex flex-wrap gap-2 mb-6">
          {POPULAR_TAGS.map((tag) => (
            <button
              key={tag}
              onClick={() => handleTagClick(tag)}
              className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium border transition ${
                activeTag === tag
                  ? "bg-brand-600 border-brand-600 text-white"
                  : "border-surface-border text-slate-400 hover:border-brand-600/50 hover:text-white"
              }`}
            >
              <Tag size={10} /> {tag}
              {activeTag === tag && <X size={10} />}
            </button>
          ))}
        </div>

        {/* Results */}
        {loading ? (
          <div className="grid sm:grid-cols-2 gap-4">
            {[1,2,3,4].map(i => <SkeletonCard key={i} />)}
          </div>
        ) : groups.length === 0 ? (
          <EmptyState
            icon={<Globe size={24} />}
            title={search || activeTag ? "No groups found" : "No groups yet"}
            description={search || activeTag ? `Try a different search or tag` : "Be the first to create one!"}
            action={<Link to="/groups/create" className="btn-primary inline-flex">Create a group</Link>}
          />
        ) : (
          <>
            <p className="text-xs text-slate-500 mb-4">{groups.length} group{groups.length !== 1 ? "s" : ""} found</p>
            <motion.div
              initial="hidden"
              animate="visible"
              variants={{ hidden: {}, visible: { transition: { staggerChildren: 0.05 } } }}
              className="grid sm:grid-cols-2 gap-4"
            >
              {groups.map((g) => {
                const joined = myGroupIds.has(g._id);
                return (
                  <motion.div
                    key={g._id}
                    variants={{ hidden: { opacity: 0, y: 12 }, visible: { opacity: 1, y: 0 } }}
                    className="card p-5 flex flex-col gap-3 hover:border-brand-600/30 transition"
                  >
                    <div className="flex items-start gap-3">
                      <div className="w-11 h-11 bg-brand-600/20 rounded-xl flex items-center justify-center text-brand-400 font-bold text-lg shrink-0 select-none">
                        {g.avatar || g.name?.charAt(0)?.toUpperCase()}
                      </div>
                      <div className="flex-1 min-w-0">
                        <Link to={`/groups/${g._id}`} className="font-semibold text-white hover:text-brand-400 transition block truncate">
                          {g.name}
                        </Link>
                        {g.description ? (
                          <p className="text-sm text-slate-400 mt-0.5 line-clamp-2">{g.description}</p>
                        ) : (
                          <p className="text-sm text-slate-600 italic mt-0.5">No description</p>
                        )}
                      </div>
                    </div>

                    {/* Tags */}
                    {g.tags?.length > 0 && (
                      <div className="flex flex-wrap gap-1.5">
                        {g.tags.slice(0, 4).map((t) => (
                          <span key={t} className="badge bg-surface-elevated text-slate-400 text-[10px] py-0.5 px-2">{t}</span>
                        ))}
                      </div>
                    )}

                    <div className="flex items-center gap-2 text-xs text-slate-500 flex-wrap">
                      <span className="flex items-center gap-1"><Users size={11} /> {g.members?.length || 0} member{g.members?.length !== 1 ? "s" : ""}</span>
                      {joined && <span className="badge bg-brand-600/15 text-brand-400 py-0.5">✓ Joined</span>}
                      {!g.isPublic && <span className="badge bg-amber-600/15 text-amber-400 py-0.5">🔒 Private</span>}
                    </div>

                    <div className="flex gap-2 pt-2 border-t border-surface-border">
                      <Link to={`/groups/${g._id}`} className="flex-1 btn-ghost py-2 text-xs">
                        <MessageSquare size={13} /> Chat
                      </Link>
                      <Link to={`/groups/${g._id}/calendar`} className="flex-1 btn-ghost py-2 text-xs hidden sm:flex">
                        <CalendarDays size={13} /> Events
                      </Link>
                      {!joined && (
                        <button
                          onClick={() => handleJoin(g._id)}
                          disabled={joiningId === g._id}
                          className="flex-1 btn-primary py-2 text-xs"
                        >
                          {joiningId === g._id ? <Loader2 size={13} className="animate-spin" /> : <UserPlus size={13} />}
                          Join
                        </button>
                      )}
                    </div>
                  </motion.div>
                );
              })}
            </motion.div>
          </>
        )}
      </div>
    </div>
  );
}
