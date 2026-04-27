import { useNavigate } from "react-router-dom";
import { useNotifications } from "../../context/NotificationContext.jsx";
import { Bell, CheckCheck, Trash2, MessageSquare, Users, Calendar, X } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { motion } from "framer-motion";

const TYPE_ICON = {
  message: <MessageSquare size={13} className="text-brand-400" />,
  group_join: <Users size={13} className="text-emerald-400" />,
  event_created: <Calendar size={13} className="text-violet-400" />,
  system: <Bell size={13} className="text-amber-400" />,
};

export default function NotificationPanel({ onClose, collapsed, mobile }) {
  const { notifications, markAllRead, clearAll, markRead } = useNotifications();
  const navigate = useNavigate();

  const handleClick = async (n) => {
    await markRead(n._id);
    if (n.link) navigate(n.link);
    onClose();
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 8, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: 8 }}
      transition={{ duration: 0.15 }}
      className={`${mobile ? "w-full" : collapsed ? "fixed left-16 bottom-12 w-80" : "absolute left-full ml-2 bottom-0 w-80"} bg-surface-elevated border border-surface-border rounded-xl shadow-2xl z-50 overflow-hidden`}
    >
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-surface-border">
        <h3 className="text-sm font-semibold text-white">Notifications</h3>
        <div className="flex items-center gap-2">
          {notifications.length > 0 && (
            <>
              <button onClick={markAllRead} title="Mark all read" className="text-slate-400 hover:text-brand-400 transition">
                <CheckCheck size={14} />
              </button>
              <button onClick={clearAll} title="Clear all" className="text-slate-400 hover:text-red-400 transition">
                <Trash2 size={14} />
              </button>
            </>
          )}
          <button onClick={onClose} className="text-slate-500 hover:text-white transition">
            <X size={14} />
          </button>
        </div>
      </div>

      {/* List */}
      <div className="max-h-96 overflow-y-auto">
        {notifications.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-10 text-center px-4">
            <Bell size={24} className="text-slate-600 mb-2" />
            <p className="text-slate-400 text-sm">All caught up!</p>
          </div>
        ) : (
          notifications.map((n) => (
            <button
              key={n._id}
              onClick={() => handleClick(n)}
              className={`w-full text-left flex items-start gap-3 px-4 py-3 hover:bg-white/5 transition border-b border-surface-border/50 last:border-0 ${!n.read ? "bg-brand-600/5" : ""}`}
            >
              <div className="w-7 h-7 rounded-lg bg-surface-card flex items-center justify-center shrink-0 mt-0.5">
                {TYPE_ICON[n.type] || <Bell size={13} className="text-slate-400" />}
              </div>
              <div className="flex-1 min-w-0">
                <p className={`text-xs font-medium leading-snug ${n.read ? "text-slate-400" : "text-white"}`}>
                  {n.title}
                </p>
                {n.body && <p className="text-xs text-slate-500 mt-0.5 truncate">{n.body}</p>}
                <p className="text-[10px] text-slate-600 mt-1">
                  {formatDistanceToNow(new Date(n.createdAt), { addSuffix: true })}
                </p>
              </div>
              {!n.read && <div className="w-1.5 h-1.5 bg-brand-500 rounded-full shrink-0 mt-1.5" />}
            </button>
          ))
        )}
      </div>
    </motion.div>
  );
}
