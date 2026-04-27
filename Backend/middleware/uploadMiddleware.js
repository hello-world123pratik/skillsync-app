import multer from "multer";
import path from "path";
import fs from "fs";
import crypto from "crypto";

const ensureDir = (dir) => { if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true }); };
ensureDir("./uploads/avatars");
ensureDir("./uploads/files");

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    if (file.fieldname === "profileImage" || file.fieldname === "resume") {
      cb(null, "./uploads/avatars");
    } else {
      cb(null, "./uploads/files");
    }
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    const hash = crypto.randomBytes(8).toString("hex");
    const prefix = file.fieldname === "profileImage" ? "avatar" :
                   file.fieldname === "resume" ? "resume" : "file";
    cb(null, `${prefix}-${req.user._id}-${hash}${ext}`);
  },
});

const fileFilter = (req, file, cb) => {
  const allowed = /jpeg|jpg|png|gif|webp|pdf|doc|docx|ppt|pptx|xls|xlsx|txt|mp4|webm|mov/;
  const ext = path.extname(file.originalname).toLowerCase().slice(1);
  if (allowed.test(ext)) cb(null, true);
  else cb(new Error("File type not allowed"), false);
};

export const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: 50 * 1024 * 1024 },
});

export const uploadFields = multer({
  storage,
  fileFilter,
  limits: { fileSize: 10 * 1024 * 1024 },
}).fields([
  { name: "profileImage", maxCount: 1 },
  { name: "resume", maxCount: 1 },
]);
