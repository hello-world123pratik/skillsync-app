import Event from "../models/EventModel.js";
import Notification from "../models/NotificationModel.js";
import Group from "../models/groupModel.js";

export const getEvents = async (req, res) => {
  try {
    const events = await Event.find({ user: req.user._id }).sort({ start: 1 });
    res.json(events);
  } catch (err) {
    res.status(500).json({ message: "Failed to fetch events" });
  }
};

export const createEvent = async (req, res) => {
  const { title, description, start, end } = req.body;
  if (!title?.trim() || !start || !end)
    return res.status(400).json({ message: "Title, start, and end are required" });
  if (new Date(end) <= new Date(start))
    return res.status(400).json({ message: "End must be after start" });
  try {
    const event = await Event.create({ title: title.trim(), description, start, end, user: req.user._id });
    res.status(201).json(event);
  } catch (err) {
    res.status(500).json({ message: "Failed to create event" });
  }
};

export const getEventById = async (req, res) => {
  try {
    const event = await Event.findOne({ _id: req.params.id, user: req.user._id });
    if (!event) return res.status(404).json({ message: "Event not found" });
    res.json(event);
  } catch {
    res.status(500).json({ message: "Failed to get event" });
  }
};

export const updateEvent = async (req, res) => {
  try {
    const event = await Event.findOne({ _id: req.params.id, user: req.user._id });
    if (!event) return res.status(404).json({ message: "Event not found" });
    ["title", "description", "start", "end"].forEach((f) => {
      if (req.body[f] !== undefined) event[f] = req.body[f];
    });
    await event.save();
    res.json(event);
  } catch {
    res.status(500).json({ message: "Failed to update event" });
  }
};

export const deleteEvent = async (req, res) => {
  try {
    const event = await Event.findOneAndDelete({
      _id: req.params.id,
      $or: [{ user: req.user._id }, { groupId: { $exists: true } }],
    });
    if (!event) return res.status(404).json({ message: "Event not found" });
    res.json({ message: "Event deleted" });
  } catch {
    res.status(500).json({ message: "Failed to delete event" });
  }
};

export const getEventsByGroup = async (req, res) => {
  try {
    const events = await Event.find({ groupId: req.params.groupId }).sort({ start: 1 });
    res.json(events);
  } catch {
    res.status(500).json({ message: "Failed to fetch group events" });
  }
};

export const createGroupEvent = async (req, res) => {
  const { title, description, start, end } = req.body;
  if (!title?.trim() || !start || !end)
    return res.status(400).json({ message: "Title, start, and end are required" });
  if (new Date(end) <= new Date(start))
    return res.status(400).json({ message: "End must be after start" });

  try {
    const event = await Event.create({
      title: title.trim(), description, start, end,
      user: req.user._id,
      groupId: req.params.groupId,
    });

    // Notify group members
    const group = await Group.findById(req.params.groupId).select("members name");
    if (group) {
      const otherMembers = group.members.filter(
        (m) => m.toString() !== req.user._id.toString()
      );
      if (otherMembers.length > 0) {
        const notifs = otherMembers.map((uid) => ({
          recipient: uid,
          sender: req.user._id,
          type: "event_created",
          title: `New event in ${group.name}`,
          body: title.trim(),
          link: `/groups/${group._id}/calendar`,
          groupId: group._id,
        }));
        const created = await Notification.insertMany(notifs);
        created.forEach((n) => {
          req.io?.emit(`notification:${n.recipient}`, n);
        });
      }
    }

    res.status(201).json(event);
  } catch (err) {
    console.error("createGroupEvent error:", err);
    res.status(500).json({ message: "Failed to create event" });
  }
};
