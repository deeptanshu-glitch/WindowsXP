import express from "express";
import { verifyJWT } from "../middleware/auth.middleware.js";
import {
  listFiles, createFolder, createFile, renameItem,
  deleteItem, moveItem, copyItem, downloadFile, editFile
} from "../controllers/fileController.js";

const router = express.Router();

router.use(verifyJWT);

router.get("/", listFiles);
router.get("/download/:id", downloadFile);
router.put("/edit/:id", editFile);
router.post("/folder", createFolder);
router.post("/file", createFile);
router.put("/rename/:id", renameItem);
router.delete("/:id", deleteItem);
router.put("/move", moveItem);
router.post("/copy", copyItem);

export default router;