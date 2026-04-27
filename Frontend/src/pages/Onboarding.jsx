import { useState, useContext } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { AuthContext } from "../context/AuthContext.jsx";
import { useToast } from "../context/ToastContext.jsx";
import { X, ChevronRight, ChevronLeft, Check, Zap } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

const SKILL_SUGGESTIONS = ["JavaScript","Python","React","Node.js","Design","Machine Learning","Java","DevOps","Data Science","Figma","TypeScript","Go","Rust","Flutter","iOS","Android"];
const INTEREST_SUGGESTIONS = ["Web Dev","Open Source","AI/ML","Gaming","Startups","Research","Freelancing","Networking","Teaching","Product"];

const steps = ["Welcome", "Skills", "Interests", "Profile", "Done"];

export default function Onboarding() {
  const { user, refreshUser } = useContext(AuthContext);
  const { toast } = useToast();
  const navigate = useNavigate();
  const [step, setStep] = useState(0);
  const [form, setForm] = useState({ bio: "", skills: [], interests: [], location: "", github: "", linkedin: "" });
  const [saving, setSaving] = useState(false);

  const toggleItem = (field, item) => {
    setForm(prev => ({
      ...prev,
      [field]: prev[field].includes(item)
        ? prev[field].filter(i => i !== item)
        : [...prev[field], item],
    }));
  };

  const handleFinish = async () => {
    setSaving(true);
    try {
      const data = new FormData();
      data.append("bio", form.bio);
      data.append("skills", form.skills.join(","));
      data.append("interests", form.interests.join(","));
      data.append("location", form.location);
      data.append("github", form.github);
      data.append("linkedin", form.linkedin);
      data.append("onboardingComplete", "true");
      await axios.put("/profile", data, { headers: { "Content-Type": "multipart/form-data" } });
      await refreshUser();
      toast({ type: "success", message: "Profile set up! Welcome to SkillSync 🎉" });
      navigate("/dashboard");
    } catch {
      toast({ type: "error", message: "Failed to save. Continuing anyway..." });
      navigate("/dashboard");
    } finally { setSaving(false); }
  };

  return (
    <div className="min-h-screen bg-surface flex items-center justify-center px-4">
      <div className="w-full max-w-lg">
        {/* Progress */}
        <div className="flex items-center gap-2 mb-8">
          {steps.map((s, i) => (
            <div key={s} className="flex items-center gap-2 flex-1">
              <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold border-2 transition-all ${
                i < step ? "bg-brand-600 border-brand-600 text-white" :
                i === step ? "border-brand-600 text-brand-400" :
                "border-surface-border text-slate-600"
              }`}>
                {i < step ? <Check size={13} /> : i + 1}
              </div>
              {i < steps.length - 1 && <div className={`flex-1 h-0.5 ${i < step ? "bg-brand-600" : "bg-surface-border"}`} />}
            </div>
          ))}
        </div>

        <AnimatePresence mode="wait">
          <motion.div key={step} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} transition={{ duration: 0.2 }}>

            {step === 0 && (
              <div className="text-center">
                <div className="w-16 h-16 bg-brand-600 rounded-2xl flex items-center justify-center mx-auto mb-6">
                  <Zap size={28} className="text-white" />
                </div>
                <h1 className="text-3xl font-bold text-white mb-3">Welcome to SkillSync, {user?.name?.split(" ")[0]}!</h1>
                <p className="text-slate-400 mb-8 text-lg">Let's set up your profile so you can connect with the right people and groups.</p>
                <p className="text-slate-500 text-sm">Takes about 2 minutes ✨</p>
              </div>
            )}

            {step === 1 && (
              <div>
                <h2 className="text-2xl font-bold text-white mb-2">What are your skills?</h2>
                <p className="text-slate-400 mb-6">Select all that apply — helps others find you</p>
                <div className="flex flex-wrap gap-2">
                  {SKILL_SUGGESTIONS.map(s => (
                    <button key={s} onClick={() => toggleItem("skills", s)}
                      className={`px-3 py-1.5 rounded-full text-sm font-medium border transition ${
                        form.skills.includes(s) ? "bg-brand-600 border-brand-600 text-white" : "border-surface-border text-slate-300 hover:border-brand-600/50"
                      }`}>{s}</button>
                  ))}
                </div>
                <p className="text-xs text-slate-500 mt-4">{form.skills.length} selected</p>
              </div>
            )}

            {step === 2 && (
              <div>
                <h2 className="text-2xl font-bold text-white mb-2">What are you interested in?</h2>
                <p className="text-slate-400 mb-6">We'll use this to recommend groups for you</p>
                <div className="flex flex-wrap gap-2">
                  {INTEREST_SUGGESTIONS.map(i => (
                    <button key={i} onClick={() => toggleItem("interests", i)}
                      className={`px-3 py-1.5 rounded-full text-sm font-medium border transition ${
                        form.interests.includes(i) ? "bg-emerald-600 border-emerald-600 text-white" : "border-surface-border text-slate-300 hover:border-emerald-600/50"
                      }`}>{i}</button>
                  ))}
                </div>
              </div>
            )}

            {step === 3 && (
              <div className="space-y-4">
                <h2 className="text-2xl font-bold text-white mb-2">Tell us more about you</h2>
                <p className="text-slate-400 mb-6">All optional — add what you're comfortable sharing</p>
                <div>
                  <label className="label">Bio</label>
                  <textarea className="input resize-none h-24" placeholder="A brief intro about yourself..." value={form.bio} onChange={e => setForm({...form, bio: e.target.value})} maxLength={300} />
                </div>
                <div>
                  <label className="label">Location</label>
                  <input className="input" placeholder="City, Country" value={form.location} onChange={e => setForm({...form, location: e.target.value})} />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="label">GitHub</label>
                    <input className="input" placeholder="github.com/username" value={form.github} onChange={e => setForm({...form, github: e.target.value})} />
                  </div>
                  <div>
                    <label className="label">LinkedIn</label>
                    <input className="input" placeholder="linkedin.com/in/..." value={form.linkedin} onChange={e => setForm({...form, linkedin: e.target.value})} />
                  </div>
                </div>
              </div>
            )}

            {step === 4 && (
              <div className="text-center">
                <div className="w-20 h-20 bg-emerald-600/20 rounded-2xl flex items-center justify-center mx-auto mb-6">
                  <Check size={36} className="text-emerald-400" />
                </div>
                <h2 className="text-3xl font-bold text-white mb-3">You're all set! 🚀</h2>
                <p className="text-slate-400 mb-2">Your profile is ready. Start exploring groups, connecting with people, and scheduling events.</p>
              </div>
            )}
          </motion.div>
        </AnimatePresence>

        {/* Nav buttons */}
        <div className="flex items-center justify-between mt-10">
          <button onClick={() => step > 0 ? setStep(s => s - 1) : navigate("/dashboard")}
            className="btn-ghost text-sm">
            {step === 0 ? "Skip for now" : <><ChevronLeft size={15} /> Back</>}
          </button>
          {step < steps.length - 1 ? (
            <button onClick={() => setStep(s => s + 1)} className="btn-primary">
              Continue <ChevronRight size={15} />
            </button>
          ) : (
            <button onClick={handleFinish} disabled={saving} className="btn-primary">
              {saving ? "Saving..." : "Go to Dashboard 🎉"}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
