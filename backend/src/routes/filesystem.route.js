import upload from "../middleware/multer.middleware.js";
import express from "express";


const router = express.Router();

// single file upload
router.post("/upload", upload.single("file"), (req, res) => {
  res.json({
    message: "File uploaded successfully",
    file: req.file
  });
});

export default router;