import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import axios from "axios";
import { PlusCircle, ArrowLeft, Loader2, Tag, X, Globe, Lock } from "lucide-react";
import { useToast } from "../context/ToastContext.jsx";

const EMOJI_OPTIONS = ["💡","🚀","🎓","💻","🔬","🎨","🤝","📚","🌍","⚡","🛠️","🎯","🧪","🌱","🏆"];
const TAG_SUGGESTIONS = ["JavaScript","Python","Design","Machine Learning","React","DevOps","Mobile","Data Science","Open Source","AI","Startup","Research"];

export default function GroupCreatePage() {
  const [form, setForm] = useState({ name: "", description: "", tags: [], avatar: "🚀", isPublic: true });
  const [tagInput, setTagInput] = useState("");
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();
  const navigate = useNavigate();

  const addTag = (tag) => {
    const t = tag.trim();
    if (!t || form.tags.includes(t) || form.tags.length >= 5) return;
    setForm({ ...form, tags: [...form.tags, t] });
    setTagInput("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name.trim()) { toast({ type: "error", message: "Group name is required" }); return; }
    setLoading(true);
    try {
      const res = await axios.post("/groups", { ...form, tags: form.tags });
      toast({ type: "success", message: `"${form.name}" created! 🎉` });
      navigate(`/groups/${res.data._id}`);
    } catch (err) {
      toast({ type: "error", message: err.response?.data?.message || "Failed to create" });
    } finally { setLoading(false); }
  };

  return (
    <div className="h-full overflow-y-auto">
      <div className="max-w-2xl mx-auto px-4 py-10 pb-24 md:pb-10">
        <Link to="/my-groups" className="inline-flex items-center gap-2 text-slate-500 hover:text-white text-sm transition mb-6">
          <ArrowLeft size={15} /> Back to Groups
        </Link>

        <div className="mb-8">
          <h1 className="text-3xl font-bold text-white mb-1">Create a group</h1>
          <p className="text-slate-400">Set up a shared space for your team or community</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Emoji picker */}
          <div className="card p-5">
            <label className="label">Group icon</label>
            <div className="flex flex-wrap gap-2 mt-2">
              {EMOJI_OPTIONS.map((e) => (
                <button type="button" key={e} onClick={() => setForm({ ...form, avatar: e })}
                  className={`w-10 h-10 text-xl rounded-xl transition border-2 ${form.avatar === e ? "border-brand-600 bg-brand-600/20 scale-110" : "border-transparent hover:border-surface-border bg-surface-elevated"}`}>
                  {e}
                </button>
              ))}
            </div>
          </div>

          {/* Basic info */}
          <div className="card p-5 space-y-4">
            <div>
              <label className="label">Group name <span className="text-red-400">*</span></label>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-brand-600/20 rounded-xl flex items-center justify-center text-2xl shrink-0 select-none">
                  {form.avatar}
                </div>
                <input
                  type="text"
                  className="input flex-1"
                  placeholder="e.g. React Study Group"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  maxLength={60}
                  required
                />
              </div>
              <p className="text-xs text-slate-600 mt-1 ml-13">{form.name.length}/60</p>
            </div>

            <div>
              <label className="label">Description <span className="text-slate-600">(optional)</span></label>
              <textarea
                className="input resize-none h-24"
                placeholder="What is this group about? What will members do here?"
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                maxLength={300}
              />
              <p className="text-xs text-slate-600 mt-1">{form.description.length}/300</p>
            </div>
          </div>

          {/* Tags */}
          <div className="card p-5">
            <label className="label">Tags <span className="text-slate-600">(up to 5)</span></label>
            <div className="flex gap-2 mb-3">
              <input
                className="input flex-1"
                placeholder="Add a tag..."
                value={tagInput}
                onChange={(e) => setTagInput(e.target.value)}
                onKeyDown={(e) => { if (e.key === "Enter" || e.key === ",") { e.preventDefault(); addTag(tagInput); } }}
              />
              <button type="button" onClick={() => addTag(tagInput)} className="btn-ghost px-4 py-2.5 text-sm">Add</button>
            </div>
            {form.tags.length > 0 && (
              <div className="flex flex-wrap gap-2 mb-3">
                {form.tags.map((t) => (
                  <span key={t} className="badge bg-brand-600/15 text-brand-400 py-1 px-3 gap-2">
                    {t}
                    <button type="button" onClick={() => setForm({ ...form, tags: form.tags.filter(x => x !== t) })} className="text-brand-400/60 hover:text-red-400 transition">
                      <X size={11} />
                    </button>
                  </span>
                ))}
              </div>
            )}
            <div className="flex flex-wrap gap-1.5">
              {TAG_SUGGESTIONS.filter(t => !form.tags.includes(t)).slice(0, 8).map(t => (
                <button type="button" key={t} onClick={() => addTag(t)}
                  className="text-xs px-2.5 py-1 rounded-full border border-surface-border text-slate-400 hover:border-brand-600/50 hover:text-brand-400 transition">
                  + {t}
                </button>
              ))}
            </div>
          </div>

          {/* Visibility */}
          <div className="card p-5">
            <label className="label">Visibility</label>
            <div className="grid grid-cols-2 gap-3 mt-2">
              <button type="button" onClick={() => setForm({ ...form, isPublic: true })}
                className={`flex items-center gap-3 p-4 rounded-xl border-2 transition ${form.isPublic ? "border-brand-600 bg-brand-600/10" : "border-surface-border hover:border-brand-600/40"}`}>
                <Globe size={20} className={form.isPublic ? "text-brand-400" : "text-slate-500"} />
                <div className="text-left">
                  <p className={`text-sm font-medium ${form.isPublic ? "text-white" : "text-slate-400"}`}>Public</p>
                  <p className="text-xs text-slate-500">Anyone can join</p>
                </div>
              </button>
              <button type="button" onClick={() => setForm({ ...form, isPublic: false })}
                className={`flex items-center gap-3 p-4 rounded-xl border-2 transition ${!form.isPublic ? "border-brand-600 bg-brand-600/10" : "border-surface-border hover:border-brand-600/40"}`}>
                <Lock size={20} className={!form.isPublic ? "text-brand-400" : "text-slate-500"} />
                <div className="text-left">
                  <p className={`text-sm font-medium ${!form.isPublic ? "text-white" : "text-slate-400"}`}>Private</p>
                  <p className="text-xs text-slate-500">Invite only</p>
                </div>
              </button>
            </div>
          </div>

          <div className="flex gap-3">
            <Link to="/my-groups" className="btn-ghost flex-1">Cancel</Link>
            <button type="submit" disabled={loading || !form.name.trim()} className="btn-primary flex-1">
              {loading ? <><Loader2 size={15} className="animate-spin" /> Creating...</> : <><PlusCircle size={15} /> Create Group</>}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
