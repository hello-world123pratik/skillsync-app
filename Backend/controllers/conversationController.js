// Legacy — DM functionality moved to messageController.js
export const createOrGetConversation = (req, res) => res.status(410).json({ message: "Use /api/messages/direct instead" });
export const getUserConversations = (req, res) => res.status(410).json({ message: "Use /api/messages/conversations instead" });
export const deleteConversation = (req, res) => res.status(410).json({ message: "Deprecated" });
