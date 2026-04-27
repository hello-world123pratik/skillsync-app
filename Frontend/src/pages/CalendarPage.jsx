import { useEffect, useState, useCallback } from "react";
import axios from "axios";
import { useParams, Link } from "react-router-dom";
import { CalendarDays, Plus, Trash2, ArrowLeft, Loader2, Clock, ChevronLeft, ChevronRight, X } from "lucide-react";
import { useToast } from "../context/ToastContext.jsx";
import { format, startOfMonth, endOfMonth, startOfWeek, endOfWeek, addDays, addMonths, subMonths, isSameMonth, isToday, isSameDay, parseISO } from "date-fns";
import Modal from "../components/ui/Modal.jsx";

export default function CalendarPage() {
  const { groupId } = useParams();
  const { toast } = useToast();
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [selectedDay, setSelectedDay] = useState(null);
  const [form, setForm] = useState({ title: "", description: "", start: "", end: "" });
  const [groupName, setGroupName] = useState("Group");

  const fetchEvents = useCallback(async () => {
    try {
      const res = await axios.get(`/events/group/${groupId}`);
      setEvents(Array.isArray(res.data) ? res.data : []);
    } catch { toast({ type: "error", message: "Failed to load events" }); }
    finally { setLoading(false); }
  }, [groupId]);

  useEffect(() => {
    fetchEvents();
    axios.get(`/groups/${groupId}`).then(r => setGroupName(r.data.name)).catch(() => {});
  }, [groupId, fetchEvents]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.title || !form.start || !form.end) { toast({ type: "error", message: "Title, start & end required" }); return; }
    if (new Date(form.end) <= new Date(form.start)) { toast({ type: "error", message: "End must be after start" }); return; }
    setSubmitting(true);
    try {
      const res = await axios.post(`/events/group/${groupId}`, form);
      setEvents(prev => [...prev, res.data]);
      setForm({ title: "", description: "", start: "", end: "" });
      setShowModal(false);
      toast({ type: "success", message: "Event created!" });
    } catch { toast({ type: "error", message: "Failed to create event" }); }
    finally { setSubmitting(false); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this event?")) return;
    try {
      await axios.delete(`/events/${id}`);
      setEvents(prev => prev.filter(e => e._id !== id));
      toast({ type: "success", message: "Event deleted" });
    } catch { toast({ type: "error", message: "Failed to delete" }); }
  };

  const handleDayClick = (day) => {
    setSelectedDay(day);
    const dateStr = format(day, "yyyy-MM-dd");
    setForm(prev => ({ ...prev, start: `${dateStr}T09:00`, end: `${dateStr}T10:00` }));
    setShowModal(true);
  };

  // Build calendar grid
  const monthStart = startOfMonth(currentMonth);
  const monthEnd = endOfMonth(monthStart);
  const calStart = startOfWeek(monthStart);
  const calEnd = endOfWeek(monthEnd);

  const calDays = [];
  let day = calStart;
  while (day <= calEnd) { calDays.push(day); day = addDays(day, 1); }

  const eventsOnDay = (d) => events.filter(e => isSameDay(parseISO(e.start), d));
  const upcomingEvents = [...events]
    .filter(e => new Date(e.end || e.start) >= new Date())
    .sort((a, b) => new Date(a.start) - new Date(b.start))
    .slice(0, 5);

  return (
    <div className="h-full overflow-y-auto">
      <div className="max-w-5xl mx-auto px-4 py-10 pb-24 md:pb-10">
        {/* Header */}
        <div className="flex items-center gap-3 mb-6">
          <Link to={`/groups/${groupId}`} className="text-slate-500 hover:text-white transition">
            <ArrowLeft size={18} />
          </Link>
          <div>
            <h1 className="text-2xl font-bold text-white">Calendar</h1>
            <p className="text-slate-400 text-sm">{groupName}</p>
          </div>
          <button onClick={() => setShowModal(true)} className="btn-primary ml-auto text-sm">
            <Plus size={15} /> New Event
          </button>
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Calendar grid */}
          <div className="lg:col-span-2 card p-5">
            {/* Month nav */}
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold text-white">{format(currentMonth, "MMMM yyyy")}</h2>
              <div className="flex gap-1">
                <button onClick={() => setCurrentMonth(subMonths(currentMonth, 1))} className="btn-ghost p-2 text-xs">
                  <ChevronLeft size={16} />
                </button>
                <button onClick={() => setCurrentMonth(new Date())} className="btn-ghost text-xs px-3 py-1.5">Today</button>
                <button onClick={() => setCurrentMonth(addMonths(currentMonth, 1))} className="btn-ghost p-2 text-xs">
                  <ChevronRight size={16} />
                </button>
              </div>
            </div>

            {/* Day headers */}
            <div className="grid grid-cols-7 mb-2">
              {["Sun","Mon","Tue","Wed","Thu","Fri","Sat"].map(d => (
                <div key={d} className="text-center text-xs font-medium text-slate-500 py-1">{d}</div>
              ))}
            </div>

            {/* Day cells */}
            <div className="grid grid-cols-7 gap-0.5">
              {calDays.map((d, i) => {
                const dayEvents = eventsOnDay(d);
                const inMonth = isSameMonth(d, currentMonth);
                const today = isToday(d);
                return (
                  <button
                    key={i}
                    onClick={() => handleDayClick(d)}
                    className={`relative min-h-[64px] p-1.5 rounded-lg text-left transition group ${
                      inMonth ? "hover:bg-surface-elevated" : "opacity-30"
                    } ${today ? "ring-1 ring-brand-600" : ""}`}
                  >
                    <span className={`text-xs font-medium inline-flex w-6 h-6 items-center justify-center rounded-full mb-1 ${
                      today ? "bg-brand-600 text-white" : "text-slate-400 group-hover:text-white"
                    }`}>
                      {format(d, "d")}
                    </span>
                    {dayEvents.slice(0, 2).map(ev => (
                      <div key={ev._id} className="text-[9px] font-medium bg-brand-600/20 text-brand-400 rounded px-1 py-0.5 truncate mb-0.5">
                        {ev.title}
                      </div>
                    ))}
                    {dayEvents.length > 2 && (
                      <span className="text-[9px] text-slate-500">+{dayEvents.length - 2} more</span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Sidebar: upcoming */}
          <div>
            <h3 className="section-label mb-3">Upcoming events</h3>
            {loading ? (
              <div className="flex justify-center py-8">
                <Loader2 size={20} className="text-brand-400 animate-spin" />
              </div>
            ) : upcomingEvents.length === 0 ? (
              <div className="card p-6 text-center">
                <CalendarDays size={22} className="text-slate-600 mx-auto mb-2" />
                <p className="text-slate-400 text-sm">No upcoming events</p>
                <button onClick={() => setShowModal(true)} className="btn-primary text-xs mt-3">
                  <Plus size={12} /> Schedule one
                </button>
              </div>
            ) : (
              <div className="space-y-3">
                {upcomingEvents.map(ev => (
                  <div key={ev._id} className="card p-4 group hover:border-brand-600/30 transition">
                    <div className="flex items-start gap-3">
                      <div className="w-9 h-9 bg-brand-600/20 rounded-xl flex flex-col items-center justify-center text-brand-400 shrink-0">
                        <span className="text-[9px] font-medium uppercase leading-none">{format(new Date(ev.start), "MMM")}</span>
                        <span className="text-base font-bold leading-none">{format(new Date(ev.start), "d")}</span>
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-white truncate">{ev.title}</p>
                        <p className="text-xs text-slate-500 flex items-center gap-1 mt-0.5">
                          <Clock size={10} />
                          {format(new Date(ev.start), "h:mm a")} – {format(new Date(ev.end), "h:mm a")}
                        </p>
                        {ev.description && <p className="text-xs text-slate-400 mt-1 line-clamp-2">{ev.description}</p>}
                      </div>
                      <button onClick={() => handleDelete(ev._id)} className="opacity-0 group-hover:opacity-100 text-slate-600 hover:text-red-400 transition p-1 shrink-0">
                        <Trash2 size={13} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Create event modal */}
      <Modal open={showModal} onClose={() => setShowModal(false)} title="Create Event">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="label">Title <span className="text-red-400">*</span></label>
            <input className="input" placeholder="e.g. Team standup" value={form.title} onChange={e => setForm({...form, title: e.target.value})} required autoFocus />
          </div>
          <div>
            <label className="label">Description <span className="text-slate-600">(optional)</span></label>
            <textarea className="input h-20 resize-none" placeholder="Details, agenda, links..." value={form.description} onChange={e => setForm({...form, description: e.target.value})} />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label">Start <span className="text-red-400">*</span></label>
              <input type="datetime-local" className="input" value={form.start} onChange={e => setForm({...form, start: e.target.value})} required />
            </div>
            <div>
              <label className="label">End <span className="text-red-400">*</span></label>
              <input type="datetime-local" className="input" value={form.end} onChange={e => setForm({...form, end: e.target.value})} required />
            </div>
          </div>
          <div className="flex gap-3 pt-2">
            <button type="button" onClick={() => setShowModal(false)} className="btn-ghost flex-1">Cancel</button>
            <button type="submit" disabled={submitting} className="btn-primary flex-1">
              {submitting ? <Loader2 size={15} className="animate-spin" /> : <Plus size={15} />}
              Create Event
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
