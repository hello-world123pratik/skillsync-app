import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import { MessageSquare, CalendarDays, Users, PlusCircle, ArrowRight, Clock } from "lucide-react";
import { motion } from "framer-motion";
import { formatDistanceToNow } from "date-fns";
import EmptyState from "../components/ui/EmptyState.jsx";
import { SkeletonCard } from "../components/ui/Skeleton.jsx";
import { useSocket } from "../context/SocketContext.jsx";

export default function AllMyGroupsPage() {
  const [groups, setGroups] = useState([]);
  const [loading, setLoading] = useState(true);
  const { isOnline } = useSocket();

  useEffect(() => {
    axios.get("/groups/my")
      .then((r) => setGroups(r.data || []))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="h-full overflow-y-auto">
      <div className="max-w-4xl mx-auto px-4 py-10 pb-24 md:pb-10">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-white mb-1">My Groups</h1>
            <p className="text-slate-400">Spaces you're a member of</p>
          </div>
          <Link to="/groups/create" className="btn-primary text-sm">
            <PlusCircle size={15} /> New Group
          </Link>
        </div>

        {loading ? (
          <div className="grid sm:grid-cols-2 gap-4">
            {[1,2,3,4].map(i => <SkeletonCard key={i} />)}
          </div>
        ) : groups.length === 0 ? (
          <EmptyState
            icon={<Users size={24} />}
            title="No groups yet"
            description="Join communities or create your own workspace to get started"
            action={
              <div className="flex gap-3">
                <Link to="/groups" className="btn-ghost text-sm">Browse groups</Link>
                <Link to="/groups/create" className="btn-primary text-sm"><PlusCircle size={14} /> Create</Link>
              </div>
            }
          />
        ) : (
          <motion.div
            initial="hidden"
            animate="visible"
            variants={{ hidden: {}, visible: { transition: { staggerChildren: 0.06 } } }}
            className="grid sm:grid-cols-2 gap-4"
          >
            {groups.map((g) => (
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
                    <p className="text-sm text-slate-400 mt-0.5 line-clamp-2">
                      {g.description || <span className="italic text-slate-600">No description</span>}
                    </p>
                  </div>
                </div>

                {/* Tags */}
                {g.tags?.length > 0 && (
                  <div className="flex flex-wrap gap-1.5">
                    {g.tags.slice(0, 3).map((t) => (
                      <span key={t} className="badge bg-surface-elevated text-slate-400 text-[10px] py-0.5 px-2">{t}</span>
                    ))}
                  </div>
                )}

                <div className="flex items-center justify-between text-xs text-slate-500">
                  <span className="flex items-center gap-1"><Users size={11} /> {g.members?.length || 0} members</span>
                  {g.lastActivity && (
                    <span className="flex items-center gap-1">
                      <Clock size={10} /> {formatDistanceToNow(new Date(g.lastActivity), { addSuffix: true })}
                    </span>
                  )}
                </div>

                {/* Member avatars */}
                {g.members?.length > 0 && (
                  <div className="flex items-center gap-1">
                    {g.members.slice(0, 6).map((m) => (
                      <div key={m._id} className="relative" title={m.name}>
                        <div className="w-6 h-6 rounded-full bg-surface-elevated border border-surface-border flex items-center justify-center text-[9px] text-slate-400 font-bold">
                          {m.name?.charAt(0)?.toUpperCase()}
                        </div>
                        {isOnline(m._id) && (
                          <div className="absolute -bottom-0.5 -right-0.5 w-2 h-2 bg-emerald-500 rounded-full border border-surface-card" />
                        )}
                      </div>
                    ))}
                    {g.members.length > 6 && (
                      <span className="text-xs text-slate-500 ml-1">+{g.members.length - 6}</span>
                    )}
                  </div>
                )}

                <div className="flex gap-2 pt-2 border-t border-surface-border">
                  <Link to={`/groups/${g._id}`} className="flex-1 btn-primary py-2 text-xs">
                    <MessageSquare size={13} /> Chat
                  </Link>
                  <Link to={`/groups/${g._id}/calendar`} className="flex-1 btn-ghost py-2 text-xs">
                    <CalendarDays size={13} /> Calendar
                  </Link>
                </div>
              </motion.div>
            ))}
          </motion.div>
        )}
      </div>
    </div>
  );
}
