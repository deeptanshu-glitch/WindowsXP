import express from "express";
import { verifyJWT } from "../middleware/auth.middleware.js";
import {
  listFiles, createFolder, createFile, renameItem,
  deleteItem, moveItem, copyItem, downloadFile, editFile,
  searchFiles, listRecycleBin, restoreItem, permanentDeleteItem,
  uploadFiles, getStorageUsage, getFileVersions,
  shareFile, getDocumentAccess
} from "../controllers/fileController.js";
import { asyncHandler } from "../utils/asynchandler.js";
import upload from "../middleware/multer.middleware.js";

const router = express.Router();

router.use(verifyJWT);

router.get("/", asyncHandler(listFiles));
router.get("/search", asyncHandler(searchFiles));
router.get("/recycle-bin", asyncHandler(listRecycleBin));
router.get("/usage", asyncHandler(getStorageUsage));
router.get("/versions/:id", asyncHandler(getFileVersions));
router.get("/access/:id", asyncHandler(getDocumentAccess));
router.get("/download/:id", asyncHandler(downloadFile));
router.put("/edit/:id", asyncHandler(editFile));
router.post("/folder", asyncHandler(createFolder));
router.post("/file", asyncHandler(createFile));
router.post("/upload", upload.array("files", 10), asyncHandler(uploadFiles));
router.post("/share/:id", asyncHandler(shareFile));
router.put("/rename/:id", asyncHandler(renameItem));
router.delete("/:id", asyncHandler(deleteItem));
router.delete("/permanent/:id", asyncHandler(permanentDeleteItem));
router.post("/restore/:id", asyncHandler(restoreItem));
router.put("/move", asyncHandler(moveItem));
router.post("/copy", asyncHandler(copyItem));

export default router;