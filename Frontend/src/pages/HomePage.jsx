import { Link } from "react-router-dom";
import { Users, MessageSquare, CalendarClock, Rocket, LogIn, ArrowRight, Zap, Shield, Globe, Star } from "lucide-react";
import { motion } from "framer-motion";

const features = [
  { icon: <Users size={20} className="text-brand-400" />, title: "Team Spaces", desc: "Create focused workspaces for projects, courses, or communities. Invite with one link." },
  { icon: <MessageSquare size={20} className="text-emerald-400" />, title: "Real-time Chat", desc: "Rich messaging with emoji reactions, file sharing, message editing, and typing indicators." },
  { icon: <CalendarClock size={20} className="text-violet-400" />, title: "Group Calendar", desc: "Schedule events directly inside your group. Everyone stays aligned on deadlines." },
  { icon: <Globe size={20} className="text-amber-400" />, title: "Group Discovery", desc: "Browse and join groups by tags and interests. Find people who share your goals." },
  { icon: <Shield size={20} className="text-sky-400" />, title: "Rich Profiles", desc: "Showcase skills, experience, and projects. Find collaborators by expertise." },
  { icon: <Zap size={20} className="text-pink-400" />, title: "Direct Messages", desc: "Message any user privately. Build relationships beyond group chats." },
];

const STATS = [
  { label: "Active users", value: "Built for you" },
  { label: "Free forever", value: "100% OSS" },
];

const c = { hidden: {}, visible: { transition: { staggerChildren: 0.07 } } };
const it = { hidden: { opacity: 0, y: 20 }, visible: { opacity: 1, y: 0, transition: { duration: 0.4 } } };

export default function HomePage() {
  return (
    <div className="min-h-screen bg-surface text-slate-200">
      {/* Nav */}
      <nav className="border-b border-surface-border bg-surface-card/80 backdrop-blur-xl sticky top-0 z-50">
        <div className="max-w-6xl mx-auto px-6 h-14 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 bg-brand-600 rounded-lg flex items-center justify-center">
              <Zap size={14} className="text-white" />
            </div>
            <span className="font-bold text-white tracking-tight">SkillSync</span>
          </div>
          <div className="flex items-center gap-2">
            <Link to="/login" className="btn-ghost text-sm py-2 px-4">Log in</Link>
            <Link to="/register" className="btn-primary text-sm py-2 px-4">Get started</Link>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="relative overflow-hidden pt-28 pb-32 px-6">
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[700px] bg-brand-600/8 rounded-full blur-3xl" />
        </div>
        <div className="max-w-4xl mx-auto text-center relative">
          <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
            <span className="inline-flex items-center gap-2 bg-brand-600/15 text-brand-400 border border-brand-600/20 rounded-full px-4 py-1.5 text-sm font-medium mb-8">
              <Star size={12} fill="currentColor" /> Open source · Free forever
            </span>
          </motion.div>
          <motion.h1 initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
            className="text-5xl sm:text-6xl lg:text-7xl font-bold text-white leading-[1.08] tracking-tight mb-6">
            Where teams learn<br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-brand-400 via-violet-400 to-pink-400">
              and build together
            </span>
          </motion.h1>
          <motion.p initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
            className="text-xl text-slate-400 max-w-2xl mx-auto mb-10 leading-relaxed">
            SkillSync gives students, developers, and communities a single place to chat, schedule events, and collaborate — built on open-source tools.
          </motion.p>
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}
            className="flex flex-col sm:flex-row gap-3 justify-center">
            <Link to="/register" className="inline-flex items-center gap-2 bg-brand-600 hover:bg-brand-500 text-white px-8 py-3.5 rounded-xl font-semibold transition-all shadow-lg shadow-brand-600/20 text-base">
              <Rocket size={18} /> Start for free
            </Link>
            <Link to="/login" className="inline-flex items-center gap-2 text-slate-300 hover:text-white border border-surface-border hover:border-slate-500 bg-surface-elevated px-8 py-3.5 rounded-xl font-semibold transition-all text-base">
              <LogIn size={18} /> Sign in <ArrowRight size={14} />
            </Link>
          </motion.div>
        </div>
      </section>

      {/* Stats */}
      <section className="border-y border-surface-border bg-surface-card/40 py-8">
        <div className="max-w-2xl mx-auto px-6 grid grid-cols-2 gap-6 text-center">
          {STATS.map(s => (
            <div key={s.label}>
              <p className="text-lg font-bold text-white">{s.value}</p>
              <p className="text-sm text-slate-500 mt-0.5">{s.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Features */}
      <section className="py-24 px-6">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold text-white mb-4">Everything your team needs</h2>
            <p className="text-slate-400 text-lg">No more jumping between tools — SkillSync brings it all together.</p>
          </div>
          <motion.div variants={c} initial="hidden" whileInView="visible" viewport={{ once: true, margin: "-50px" }}
            className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {features.map(f => (
              <motion.div key={f.title} variants={it}
                className="bg-surface-card border border-surface-border rounded-2xl p-6 hover:border-brand-600/30 transition">
                <div className="w-10 h-10 bg-surface-elevated rounded-lg flex items-center justify-center mb-4">{f.icon}</div>
                <h3 className="text-white font-semibold mb-2">{f.title}</h3>
                <p className="text-slate-400 text-sm leading-relaxed">{f.desc}</p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 px-6">
        <div className="max-w-2xl mx-auto text-center">
          <div className="bg-gradient-to-br from-brand-600/15 to-violet-600/10 border border-brand-600/20 rounded-3xl p-12">
            <h2 className="text-3xl sm:text-4xl font-bold text-white mb-4">Ready to build something together?</h2>
            <p className="text-slate-400 mb-8">Create your free account and start collaborating in minutes.</p>
            <Link to="/register" className="inline-flex items-center gap-2 bg-brand-600 hover:bg-brand-500 text-white px-8 py-3.5 rounded-xl font-semibold transition-all shadow-lg shadow-brand-600/20">
              Get started free <ArrowRight size={16} />
            </Link>
          </div>
        </div>
      </section>

      <footer className="border-t border-surface-border py-6 text-center text-slate-600 text-sm">
        &copy; {new Date().getFullYear()} SkillSync
      </footer>
    </div>
  );
}