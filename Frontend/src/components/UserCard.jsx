import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";

export default function UserCard({ user }) {
  return (
    <Link
      to={`/profile/${user._id}`}
      className="card flex items-center gap-4 p-4 hover:border-brand-600/30 transition group"
    >
      <div className="w-10 h-10 rounded-xl bg-brand-600/20 flex items-center justify-center text-brand-400 font-bold shrink-0">
        {user.name?.charAt(0)?.toUpperCase()}
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-white font-medium text-sm">{user.name}</p>
        <p className="text-slate-400 text-xs truncate">{user.email}</p>
      </div>
      <ArrowRight size={14} className="text-slate-600 group-hover:text-slate-400 transition shrink-0" />
    </Link>
  );
}
