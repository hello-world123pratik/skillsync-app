import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import axios from "axios";
import { User, GraduationCap, Briefcase, BadgeCheck, Calendar, ArrowLeft, Loader2, MapPin, Globe, Github, Linkedin, MessageSquare } from "lucide-react";
import { API_URL } from "../config.js";
import { format } from "date-fns";
import { useSocket } from "../context/SocketContext.jsx";

export default function OtherUserProfilePage() {
  const { userId } = useParams();
  const [profileUser, setProfileUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const { isOnline } = useSocket();

  useEffect(() => {
    axios.get(`/users/${userId}`)
      .then(r => setProfileUser(r.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [userId]);

  if (loading) return (
    <div className="h-full flex items-center justify-center">
      <Loader2 size={22} className="text-brand-400 animate-spin" />
    </div>
  );

  if (!profileUser) return (
    <div className="h-full flex items-center justify-center">
      <div className="text-center">
        <p className="text-white font-semibold mb-2">User not found</p>
        <Link to="/people" className="btn-ghost text-sm">Back to People</Link>
      </div>
    </div>
  );

  const baseURL = API_URL.replace("/api", "");
  const avatarUrl = profileUser.profileImage
    ? (profileUser.profileImage.startsWith("http") ? profileUser.profileImage : `${baseURL}${profileUser.profileImage}`)
    : null;
  const online = isOnline(profileUser._id);
  const joinDate = profileUser.createdAt ? format(new Date(profileUser.createdAt), "MMMM yyyy") : null;

  return (
    <div className="h-full overflow-y-auto">
      <div className="max-w-2xl mx-auto px-4 py-10 pb-24 md:pb-10">
        <Link to="/people" className="inline-flex items-center gap-2 text-slate-500 hover:text-white text-sm transition mb-6">
          <ArrowLeft size={15} /> Back to People
        </Link>

        {/* Hero card */}
        <div className="card p-6 mb-5">
          <div className="flex items-start gap-5">
            <div className="relative shrink-0">
              {avatarUrl ? (
                <img src={avatarUrl} alt="avatar" className="w-20 h-20 rounded-2xl object-cover ring-2 ring-brand-600/30" />
              ) : (
                <div className="w-20 h-20 rounded-2xl bg-brand-600/20 flex items-center justify-center text-brand-400 text-3xl font-bold">
                  {profileUser.name?.charAt(0)?.toUpperCase() || "?"}
                </div>
              )}
              <div className={`absolute -bottom-1 -right-1 w-4 h-4 rounded-full border-2 border-surface-card ${online ? "bg-emerald-500" : "bg-slate-600"}`} />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h1 className="text-2xl font-bold text-white">{profileUser.name}</h1>
                  <p className="text-slate-400 text-sm mt-0.5">{online ? "🟢 Online now" : "Last seen recently"}</p>
                </div>
                <Link to={`/dm/${userId}`} className="btn-primary text-xs py-2 px-4 shrink-0">
                  <MessageSquare size={13} /> Message
                </Link>
              </div>
              {profileUser.bio && (
                <p className="text-slate-300 text-sm mt-3 leading-relaxed">{profileUser.bio}</p>
              )}
              <div className="flex flex-wrap gap-3 mt-3">
                {profileUser.location && (
                  <span className="text-xs text-slate-500 flex items-center gap-1"><MapPin size={11} />{profileUser.location}</span>
                )}
                {joinDate && (
                  <span className="text-xs text-slate-500 flex items-center gap-1"><Calendar size={11} />Joined {joinDate}</span>
                )}
              </div>
              {/* Social links */}
              <div className="flex gap-3 mt-3">
                {profileUser.website && (
                  <a href={profileUser.website} target="_blank" rel="noopener noreferrer" className="text-slate-400 hover:text-white transition"><Globe size={16} /></a>
                )}
                {profileUser.github && (
                  <a href={profileUser.github} target="_blank" rel="noopener noreferrer" className="text-slate-400 hover:text-white transition"><Github size={16} /></a>
                )}
                {profileUser.linkedin && (
                  <a href={profileUser.linkedin} target="_blank" rel="noopener noreferrer" className="text-slate-400 hover:text-white transition"><Linkedin size={16} /></a>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Info cards */}
        <div className="space-y-4">
          {profileUser.skills?.length > 0 && (
            <div className="card p-5">
              <p className="text-xs text-slate-500 uppercase tracking-wider mb-3 flex items-center gap-1.5"><BadgeCheck size={12} /> Skills</p>
              <div className="flex flex-wrap gap-2">
                {profileUser.skills.map((s, i) => (
                  <span key={i} className="badge bg-brand-600/15 text-brand-400 py-1 px-3">{s}</span>
                ))}
              </div>
            </div>
          )}

          {profileUser.education && (
            <div className="card p-5 flex items-start gap-3">
              <GraduationCap size={18} className="text-brand-400 shrink-0 mt-0.5" />
              <div>
                <p className="text-xs text-slate-500 uppercase tracking-wider mb-1">Education</p>
                <p className="text-white text-sm">{profileUser.education}</p>
              </div>
            </div>
          )}

          {profileUser.experience && (
            <div className="card p-5 flex items-start gap-3">
              <Briefcase size={18} className="text-brand-400 shrink-0 mt-0.5" />
              <div>
                <p className="text-xs text-slate-500 uppercase tracking-wider mb-1">Experience</p>
                <p className="text-white text-sm">{profileUser.experience}</p>
              </div>
            </div>
          )}

          {!profileUser.skills?.length && !profileUser.education && !profileUser.experience && !profileUser.bio && (
            <div className="card p-8 text-center">
              <User size={28} className="text-slate-600 mx-auto mb-2" />
              <p className="text-slate-400 text-sm">Profile not filled out yet</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
