import { useState, useEffect, useContext } from "react";
import { Navigate } from "react-router-dom";
import axios from "axios";
import { AuthContext } from "../context/AuthContext.jsx";
import { Camera, X, Loader2, BadgeCheck, User, MapPin, Github, Linkedin, Globe, Briefcase, GraduationCap, Save } from "lucide-react";
import { useToast } from "../context/ToastContext.jsx";
import { API_URL } from "../config.js";

const SKILL_SUGGESTIONS = ["JavaScript","Python","React","Node.js","Design","Machine Learning","Java","DevOps","Data Science","Figma","TypeScript","Go","Rust","Flutter","iOS","Android","SQL","Docker","AWS","GraphQL"];

export default function UserProfilePage() {
  const { user, refreshUser } = useContext(AuthContext);
  const { toast } = useToast();
  const [form, setForm] = useState({ name: "", email: "", phone: "", bio: "", education: "", experience: "", location: "", website: "", github: "", linkedin: "" });
  const [skills, setSkills] = useState([]);
  const [interests, setInterests] = useState([]);
  const [newSkill, setNewSkill] = useState("");
  const [profileImage, setProfileImage] = useState(null);
  const [preview, setPreview] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [activeTab, setActiveTab] = useState("profile");

  useEffect(() => {
    if (!user) return;
    axios.get("/profile").then(res => {
      const d = res.data;
      setForm({
        name: d.name || "", email: d.email || "", phone: d.phone || "",
        bio: d.bio || "", education: d.education || "", experience: d.experience || "",
        location: d.location || "", website: d.website || "",
        github: d.github || "", linkedin: d.linkedin || "",
      });
      setSkills(d.skills || []);
      setInterests(d.interests || []);
      if (d.profileImage) setPreview(d.profileImage);
    }).catch(() => toast({ type: "error", message: "Failed to load profile" }))
      .finally(() => setLoading(false));
  }, [user]);

  if (!user) return <Navigate to="/login" replace />;
  if (loading) return (
    <div className="h-full flex items-center justify-center">
      <Loader2 size={22} className="text-brand-400 animate-spin" />
    </div>
  );

  const handleImageChange = e => {
    const file = e.target.files[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) { toast({ type: "error", message: "Select an image file" }); return; }
    if (file.size > 5 * 1024 * 1024) { toast({ type: "error", message: "Image max 5MB" }); return; }
    setProfileImage(file);
    setPreview(URL.createObjectURL(file));
  };

  const addSkill = () => {
    const t = newSkill.trim();
    if (!t || skills.includes(t)) { setNewSkill(""); return; }
    setSkills([...skills, t]); setNewSkill("");
  };

  const handleSubmit = async e => {
    e.preventDefault();
    setSaving(true);
    const data = new FormData();
    Object.entries(form).forEach(([k, v]) => { if (v) data.append(k, v); });
    data.append("skills", [...new Set(skills)].join(","));
    data.append("interests", [...new Set(interests)].join(","));
    if (profileImage) data.append("profileImage", profileImage);
    try {
      await axios.put("/profile", data, { headers: { "Content-Type": "multipart/form-data" } });
      toast({ type: "success", message: "Profile saved!" });
      await refreshUser();
    } catch (err) {
      toast({ type: "error", message: err.response?.data?.message || "Failed to save" });
    } finally { setSaving(false); }
  };

  const baseURL = API_URL.replace("/api", "");
  const avatarSrc = preview ? (preview.startsWith("blob:") || preview.startsWith("http") ? preview : `${baseURL}${preview}`) : null;

  const TABS = [
    { id: "profile", label: "Profile" },
    { id: "skills", label: "Skills & Interests" },
    { id: "links", label: "Links" },
  ];

  return (
    <div className="h-full overflow-y-auto">
      <div className="max-w-2xl mx-auto px-4 py-10 pb-24 md:pb-10">
        <h1 className="text-3xl font-bold text-white mb-8">Edit Profile</h1>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Avatar card */}
          <div className="card p-6 flex items-center gap-6">
            <div className="relative shrink-0">
              {avatarSrc ? (
                <img src={avatarSrc} alt="avatar" className="w-20 h-20 rounded-2xl object-cover ring-2 ring-brand-600/30" />
              ) : (
                <div className="w-20 h-20 rounded-2xl bg-surface-elevated flex items-center justify-center text-slate-400 text-3xl font-bold">
                  {user.name?.charAt(0)?.toUpperCase()}
                </div>
              )}
              <label className="absolute -bottom-1.5 -right-1.5 w-7 h-7 bg-brand-600 rounded-full flex items-center justify-center cursor-pointer hover:bg-brand-500 transition shadow-lg">
                <Camera size={13} className="text-white" />
                <input type="file" accept="image/*" onChange={handleImageChange} className="hidden" />
              </label>
            </div>
            <div>
              <p className="text-white font-semibold text-lg">{form.name}</p>
              <p className="text-slate-400 text-sm">{form.email}</p>
              {form.location && <p className="text-slate-500 text-xs flex items-center gap-1 mt-1"><MapPin size={10} />{form.location}</p>}
              <p className="text-xs text-slate-600 mt-1.5">Click the camera icon to update photo</p>
            </div>
          </div>

          {/* Tabs */}
          <div className="flex gap-1 bg-surface-card border border-surface-border rounded-xl p-1">
            {TABS.map(t => (
              <button key={t.id} type="button" onClick={() => setActiveTab(t.id)}
                className={`flex-1 py-2 rounded-lg text-sm font-medium transition ${activeTab === t.id ? "bg-surface-elevated text-white" : "text-slate-500 hover:text-white"}`}>
                {t.label}
              </button>
            ))}
          </div>

          {activeTab === "profile" && (
            <div className="card p-5 space-y-4">
              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="label">Full name</label>
                  <input className="input" value={form.name} onChange={e => setForm({...form, name: e.target.value})} required />
                </div>
                <div>
                  <label className="label">Email</label>
                  <input type="email" className="input" value={form.email} onChange={e => setForm({...form, email: e.target.value})} required />
                </div>
                <div>
                  <label className="label">Phone <span className="text-slate-600">(optional)</span></label>
                  <input className="input" value={form.phone} onChange={e => setForm({...form, phone: e.target.value})} placeholder="+1 234 567 8900" />
                </div>
                <div>
                  <label className="label">Location <span className="text-slate-600">(optional)</span></label>
                  <input className="input" value={form.location} onChange={e => setForm({...form, location: e.target.value})} placeholder="City, Country" />
                </div>
              </div>
              <div>
                <label className="label">Bio</label>
                <textarea className="input h-24 resize-none" value={form.bio} onChange={e => setForm({...form, bio: e.target.value})} placeholder="Tell people about yourself..." maxLength={300} />
                <p className="text-xs text-slate-600 mt-1">{form.bio.length}/300</p>
              </div>
              <div>
                <label className="label flex items-center gap-2"><GraduationCap size={14} /> Education</label>
                <input className="input" value={form.education} onChange={e => setForm({...form, education: e.target.value})} placeholder="Degree, University" />
              </div>
              <div>
                <label className="label flex items-center gap-2"><Briefcase size={14} /> Experience</label>
                <textarea className="input h-20 resize-none" value={form.experience} onChange={e => setForm({...form, experience: e.target.value})} placeholder="Role, Company / freelance..." />
              </div>
            </div>
          )}

          {activeTab === "skills" && (
            <div className="card p-5 space-y-5">
              <div>
                <label className="label flex items-center gap-2"><BadgeCheck size={14} /> Skills</label>
                <div className="flex gap-2 mb-3">
                  <input className="input flex-1" placeholder="Add skill (Enter to add)" value={newSkill}
                    onChange={e => setNewSkill(e.target.value)}
                    onKeyDown={e => { if (e.key === "Enter" || e.key === ",") { e.preventDefault(); addSkill(); } }} />
                  <button type="button" onClick={addSkill} className="btn-primary px-4 py-2.5 text-sm">Add</button>
                </div>
                {skills.length > 0 ? (
                  <div className="flex flex-wrap gap-2 mb-3">
                    {skills.map(s => (
                      <span key={s} className="badge bg-brand-600/15 text-brand-400 py-1 px-3 gap-2">
                        {s}
                        <button type="button" onClick={() => setSkills(skills.filter(x => x !== s))} className="text-brand-400/60 hover:text-red-400 transition"><X size={11} /></button>
                      </span>
                    ))}
                  </div>
                ) : <p className="text-slate-500 text-sm mb-3">No skills added yet</p>}
                <div className="flex flex-wrap gap-1.5">
                  {SKILL_SUGGESTIONS.filter(s => !skills.includes(s)).slice(0,10).map(s => (
                    <button key={s} type="button" onClick={() => setSkills([...skills, s])}
                      className="text-xs px-2.5 py-1 rounded-full border border-surface-border text-slate-400 hover:border-brand-600/50 hover:text-brand-400 transition">+ {s}</button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {activeTab === "links" && (
            <div className="card p-5 space-y-4">
              <div>
                <label className="label flex items-center gap-2"><Globe size={14} /> Website</label>
                <input className="input" value={form.website} onChange={e => setForm({...form, website: e.target.value})} placeholder="https://yoursite.com" />
              </div>
              <div>
                <label className="label flex items-center gap-2"><Github size={14} /> GitHub</label>
                <input className="input" value={form.github} onChange={e => setForm({...form, github: e.target.value})} placeholder="https://github.com/username" />
              </div>
              <div>
                <label className="label flex items-center gap-2"><Linkedin size={14} /> LinkedIn</label>
                <input className="input" value={form.linkedin} onChange={e => setForm({...form, linkedin: e.target.value})} placeholder="https://linkedin.com/in/username" />
              </div>
            </div>
          )}

          <button type="submit" disabled={saving} className="btn-primary w-full">
            {saving ? <><Loader2 size={16} className="animate-spin" /> Saving...</> : <><Save size={16} /> Save Changes</>}
          </button>
        </form>
      </div>
    </div>
  );
}
