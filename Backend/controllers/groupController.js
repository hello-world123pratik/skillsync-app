import Group from "../models/groupModel.js";
import Notification from "../models/NotificationModel.js";

export const getMyGroups = async (req, res) => {
  try {
    const groups = await Group.find({ members: req.user._id })
      .populate("members", "name profileImage")
      .populate("createdBy", "name")
      .sort({ lastActivity: -1 })
      .lean();
    res.json(groups);
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
};

export const getAllGroups = async (req, res) => {
  try {
    const { search, tag } = req.query;
    let query = { isPublic: true };
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: "i" } },
        { description: { $regex: search, $options: "i" } },
        { tags: { $in: [new RegExp(search, "i")] } },
      ];
    }
    if (tag) query.tags = { $in: [tag] };

    const groups = await Group.find(query)
      .populate("members", "name profileImage")
      .populate("createdBy", "name")
      .sort({ lastActivity: -1 })
      .lean();
    res.json(groups);
  } catch (err) {
    res.status(500).json({ message: "Failed to fetch groups" });
  }
};

export const createGroup = async (req, res) => {
  const { name, description, tags, isPublic, avatar } = req.body;
  if (!name?.trim()) return res.status(400).json({ message: "Group name required" });

  try {
    const group = await Group.create({
      name: name.trim(),
      description: description?.trim(),
      tags: Array.isArray(tags) ? tags : (tags ? tags.split(",").map(t => t.trim()).filter(Boolean) : []),
      isPublic: isPublic !== false,
      avatar: avatar || "",
      createdBy: req.user._id,
      members: [req.user._id],
      admins: [req.user._id],
    });
    const populated = await Group.findById(group._id)
      .populate("members", "name profileImage")
      .populate("createdBy", "name");
    res.status(201).json(populated);
  } catch (err) {
    res.status(500).json({ message: "Failed to create group" });
  }
};

export const joinGroup = async (req, res) => {
  try {
    const group = await Group.findById(req.params.id);
    if (!group) return res.status(404).json({ message: "Group not found" });
    if (!group.isPublic) return res.status(403).json({ message: "This group is private" });

    const alreadyMember = group.members.some(m => m.toString() === req.user._id.toString());
    if (!alreadyMember) {
      group.members.push(req.user._id);
      await group.save();

      // Notify creator
      const notif = await Notification.create({
        recipient: group.createdBy,
        sender: req.user._id,
        type: "group_join",
        title: `${req.user.name} joined ${group.name}`,
        link: `/groups/${group._id}`,
        groupId: group._id,
      });
      req.io?.emit(`notification:${group.createdBy}`, notif);
    }

    const populated = await Group.findById(group._id)
      .populate("members", "name profileImage")
      .populate("createdBy", "name");
    res.json({ message: "Joined", group: populated });
  } catch (err) {
    res.status(500).json({ message: "Failed to join" });
  }
};

export const getGroupDetails = async (req, res) => {
  try {
    const group = await Group.findById(req.params.id)
      .populate("members", "name email profileImage lastSeen")
      .populate("createdBy", "name profileImage")
      .populate("admins", "name");
    if (!group) return res.status(404).json({ message: "Group not found" });
    res.json(group);
  } catch (err) {
    res.status(500).json({ message: "Error retrieving group" });
  }
};

export const leaveGroup = async (req, res) => {
  try {
    const group = await Group.findById(req.params.id);
    if (!group) return res.status(404).json({ message: "Group not found" });
    group.members = group.members.filter(m => m.toString() !== req.user._id.toString());
    if (group.members.length === 0) {
      await Group.findByIdAndDelete(group._id);
      return res.json({ message: "Left and group deleted" });
    }
    // If creator left, transfer ownership
    if (group.createdBy.toString() === req.user._id.toString() && group.members.length > 0) {
      group.createdBy = group.members[0];
      group.admins = [group.members[0]];
    }
    await group.save();
    res.json({ message: "Left group" });
  } catch (err) {
    res.status(500).json({ message: "Failed to leave" });
  }
};

export const removeGroupMember = async (req, res) => {
  try {
    const group = await Group.findById(req.params.groupId);
    if (!group) return res.status(404).json({ message: "Group not found" });
    const isAdmin = group.admins.some(a => a.toString() === req.user._id.toString());
    if (!isAdmin) return res.status(403).json({ message: "Not authorized" });
    group.members = group.members.filter(id => id.toString() !== req.params.memberId);
    await group.save();
    res.json({ message: "Member removed" });
  } catch (err) {
    res.status(500).json({ message: "Error removing member" });
  }
};

export const updateGroup = async (req, res) => {
  try {
    const group = await Group.findById(req.params.id);
    if (!group) return res.status(404).json({ message: "Group not found" });
    const isAdmin = group.admins.some(a => a.toString() === req.user._id.toString());
    if (!isAdmin) return res.status(403).json({ message: "Not authorized" });

    if (req.body.name) group.name = req.body.name.trim();
    if (req.body.description !== undefined) group.description = req.body.description;
    if (req.body.tags !== undefined) {
      group.tags = Array.isArray(req.body.tags)
        ? req.body.tags
        : req.body.tags.split(",").map(t => t.trim()).filter(Boolean);
    }
    if (req.body.avatar !== undefined) group.avatar = req.body.avatar;
    if (req.body.isPublic !== undefined) group.isPublic = req.body.isPublic;

    await group.save();
    const updated = await Group.findById(group._id)
      .populate("members", "name profileImage")
      .populate("createdBy", "name");
    res.json({ message: "Updated", group: updated });
  } catch (err) {
    res.status(500).json({ message: "Failed to update" });
  }
};
