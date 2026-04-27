import { useContext, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { AuthContext } from "../context/AuthContext.jsx";
import { useSocket } from "../context/SocketContext.jsx";
import axios from "axios";
import { Users, Globe, PlusCircle, MessageSquare, Calendar, ArrowRight, Zap, Clock, Activity, ChevronRight } from "lucide-react";
import { motion } from "framer-motion";
import { formatDistanceToNow, format } from "date-fns";
import { Skeleton, SkeletonCard } from "../components/ui/Skeleton.jsx";
import { API_URL } from "../config.js";

const card = { hidden: { opacity: 0, y: 16 }, visible: { opacity: 1, y: 0, transition: { duration: 0.35 } } };

export default function Dashboard() {
  const { user } = useContext(AuthContext);
  const { isOnline } = useSocket();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    axios.get("/dashboard").then((r) => setData(r.data)).catch(console.error).finally(() => setLoading(false));
  }, []);

  const greeting = () => {
    const h = new Date().getHours();
    return h < 12 ? "Good morning" : h < 18 ? "Good afternoon" : "Good evening";
  };

  const baseURL = API_URL.replace("/api", "");

  return (
    <div className="h-full overflow-y-auto">
      <div className="max-w-5xl mx-auto px-4 py-10 pb-20 md:pb-10">
        {/* Header */}
        <motion.div initial={{ opacity: 0, y: -12 }} animate={{ opacity: 1, y: 0 }} className="mb-10">
          <p className="text-slate-500 text-sm mb-1">{format(new Date(), "EEEE, MMMM d")}</p>
          <h1 className="text-3xl font-bold text-white">
            {greeting()}, {user?.name?.split(" ")[0] || "there"} 👋
          </h1>
          {!user?.onboardingComplete && (
            <div className="mt-4 flex items-center gap-3 bg-brand-600/10 border border-brand-600/20 rounded-xl px-4 py-3">
              <Zap size={16} className="text-brand-400 shrink-0" />
              <p className="text-sm text-slate-300">Complete your profile to get the most out of SkillSync</p>
              <Link to="/onboarding" className="ml-auto btn-primary text-xs py-1.5 px-4 shrink-0">Complete →</Link>
            </div>
          )}
        </motion.div>

        {/* Stats */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-8">
          {loading ? (
            [1,2,3,4].map(i => <Skeleton key={i} className="h-20 rounded-xl" />)
          ) : (
            <>
              <StatCard label="Groups" value={data?.groupCount ?? 0} icon={<Users size={16} />} color="text-brand-400" />
              <StatCard label="Notifications" value={data?.unreadNotifications ?? 0} icon={<Activity size={16} />} color="text-emerald-400" />
              <StatCard label="Upcoming events" value={data?.upcomingEvents?.length ?? 0} icon={<Calendar size={16} />} color="text-violet-400" />
              <StatCard label="Recent messages" value={data?.recentMessages?.length ?? 0} icon={<MessageSquare size={16} />} color="text-amber-400" />
            </>
          )}
        </div>

        <div className="grid lg:grid-cols-5 gap-6">
          {/* Left: groups + actions */}
          <div className="lg:col-span-3 space-y-6">
            {/* Quick actions */}
            <div>
              <h2 className="section-label mb-3">Quick actions</h2>
              <div className="grid grid-cols-2 gap-3">
                {[
                  { to: "/my-groups", icon: <Users size={18} className="text-brand-400" />, label: "My Groups", desc: "View your spaces" },
                  { to: "/groups", icon: <Globe size={18} className="text-emerald-400" />, label: "Discover", desc: "Find new groups" },
                  { to: "/groups/create", icon: <PlusCircle size={18} className="text-violet-400" />, label: "Create Group", desc: "Start a workspace" },
                  { to: "/people", icon: <MessageSquare size={18} className="text-amber-400" />, label: "People", desc: "Connect with others" },
                ].map((a) => (
                  <motion.div key={a.to} variants={card} initial="hidden" animate="visible">
                    <Link to={a.to} className="flex items-center gap-3 p-4 bg-surface-card border border-surface-border rounded-xl hover:border-brand-600/40 transition group">
                      <div className="w-9 h-9 bg-surface-elevated rounded-lg flex items-center justify-center shrink-0">{a.icon}</div>
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-white">{a.label}</p>
                        <p className="text-xs text-slate-500 truncate">{a.desc}</p>
                      </div>
                      <ArrowRight size={13} className="ml-auto text-slate-600 group-hover:text-slate-400 transition shrink-0" />
                    </Link>
                  </motion.div>
                ))}
              </div>
            </div>

            {/* Active groups */}
            {!loading && data?.groups?.length > 0 && (
              <div>
                <div className="flex items-center justify-between mb-3">
                  <h2 className="section-label">Active groups</h2>
                  <Link to="/my-groups" className="text-xs text-brand-400 hover:text-brand-300 transition flex items-center gap-1">
                    View all <ChevronRight size={12} />
                  </Link>
                </div>
                <div className="space-y-2">
                  {data.groups.map((g) => (
                    <Link key={g._id} to={`/groups/${g._id}`}
                      className="flex items-center gap-3 px-4 py-3 bg-surface-card border border-surface-border rounded-xl hover:border-brand-600/40 transition group">
                      <div className="w-8 h-8 bg-brand-600/20 rounded-lg flex items-center justify-center text-brand-400 font-bold text-sm shrink-0">
                        {g.avatar || g.name?.charAt(0)?.toUpperCase()}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-white truncate">{g.name}</p>
                        <p className="text-xs text-slate-500">{g.members?.length || 0} members</p>
                      </div>
                      {g.lastActivity && (
                        <span className="text-xs text-slate-600 shrink-0">
                          {formatDistanceToNow(new Date(g.lastActivity), { addSuffix: true })}
                        </span>
                      )}
                      <ArrowRight size={13} className="text-slate-600 group-hover:text-slate-400 transition shrink-0" />
                    </Link>
                  ))}
                </div>
              </div>
            )}

            {!loading && data?.groups?.length === 0 && (
              <div className="card p-8 text-center">
                <Users size={28} className="text-slate-600 mx-auto mb-3" />
                <p className="text-white font-medium mb-1">No groups yet</p>
                <p className="text-slate-400 text-sm mb-4">Join existing groups or create your own workspace</p>
                <div className="flex gap-3 justify-center">
                  <Link to="/groups" className="btn-ghost text-sm">Browse groups</Link>
                  <Link to="/groups/create" className="btn-primary text-sm"><PlusCircle size={14} /> Create</Link>
                </div>
              </div>
            )}
          </div>

          {/* Right: upcoming events + recent activity */}
          <div className="lg:col-span-2 space-y-6">
            {/* Upcoming events */}
            <div>
              <h2 className="section-label mb-3">Upcoming events</h2>
              {loading ? <Skeleton className="h-28 rounded-xl" /> : data?.upcomingEvents?.length > 0 ? (
                <div className="space-y-2">
                  {data.upcomingEvents.map((ev) => (
                    <div key={ev._id} className="card p-4 flex items-start gap-3">
                      <div className="w-9 h-9 bg-violet-600/20 rounded-xl flex flex-col items-center justify-center text-violet-400 shrink-0">
                        <span className="text-[9px] font-medium uppercase leading-none">{format(new Date(ev.start), "MMM")}</span>
                        <span className="text-base font-bold leading-none">{format(new Date(ev.start), "d")}</span>
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-white truncate">{ev.title}</p>
                        <p className="text-xs text-slate-500 flex items-center gap-1 mt-0.5">
                          <Clock size={10} />{format(new Date(ev.start), "h:mm a")}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="card p-6 text-center">
                  <Calendar size={22} className="text-slate-600 mx-auto mb-2" />
                  <p className="text-slate-400 text-sm">No upcoming events</p>
                </div>
              )}
            </div>

            {/* Recent messages */}
            {!loading && data?.recentMessages?.length > 0 && (
              <div>
                <h2 className="section-label mb-3">Recent activity</h2>
                <div className="space-y-2">
                  {data.recentMessages.map((m) => (
                    <Link key={m._id} to={`/groups/${m.group?._id}`} className="card p-3 flex items-start gap-3 hover:border-brand-600/30 transition group block">
                      <div className="w-7 h-7 rounded-full bg-brand-600/20 flex items-center justify-center text-brand-400 text-xs font-bold shrink-0">
                        {m.sender?.name?.charAt(0)?.toUpperCase()}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-medium text-slate-300">
                          <span className="text-white">{m.sender?.name}</span> in <span className="text-brand-400">{m.group?.name}</span>
                        </p>
                        <p className="text-xs text-slate-500 truncate mt-0.5">{m.content || "📎 File"}</p>
                      </div>
                      <span className="text-[10px] text-slate-600 shrink-0">{formatDistanceToNow(new Date(m.createdAt), { addSuffix: true })}</span>
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function StatCard({ label, value, icon, color }) {
  return (
    <div className="card p-4">
      <div className={`${color} mb-2`}>{icon}</div>
      <p className="text-2xl font-bold text-white leading-none">{value}</p>
      <p className="text-xs text-slate-500 mt-1">{label}</p>
    </div>
  );
}
