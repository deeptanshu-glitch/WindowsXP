import { randomUUID } from "crypto";
import fs from "fs";
import path from "path";
import multer from "multer";

const storage = multer.diskStorage({
  destination(req, file, callback) {
    const destination = path.resolve("storage", String(req.user.id));
    fs.mkdir(destination, { recursive: true }, (error) => callback(error, destination));
  },
  filename(req, file, callback) {
    callback(null, randomUUID());
  }
});

const upload = multer({
  storage,
  limits: { fileSize: 25 * 1024 * 1024, files: 10 }
});

export default upload;
  
// import multer from "multer";
// import { CloudinaryStorage } from "multer-storage-cloudinary";
// import cloudinary from "./config/cloudinary.js";

// const storage = new CloudinaryStorage({
//   cloudinary,
//   params: {
//     folder: "user_uploads", // folder name in Cloudinary
//     allowed_formats: ["jpg", "png", "jpeg", "pdf"],
//   },
// });

