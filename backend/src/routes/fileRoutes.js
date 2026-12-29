import express from "express";
import { verifyJWT } from "../middleware/auth.middleware.js";
import {
  listFiles, createFolder, createFile, renameItem,
  deleteItem, moveItem, copyItem, downloadFile, editFile
} from "../controllers/fileController.js";
import { asyncHandler } from "../utils/asynchandler.js";

const router = express.Router();

router.use(verifyJWT);

router.get("/", asyncHandler(listFiles));
router.get("/download/:id", asyncHandler(downloadFile));
router.put("/edit/:id", asyncHandler(editFile));
router.post("/folder", asyncHandler(createFolder));
router.post("/file", asyncHandler(createFile));
router.put("/rename/:id", asyncHandler(renameItem));
router.delete("/:id", asyncHandler(deleteItem));
router.put("/move", asyncHandler(moveItem));
router.post("/copy", asyncHandler(copyItem));

export default router;