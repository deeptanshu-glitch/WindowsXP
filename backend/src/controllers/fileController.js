import File from "../models/File.model.js";
import fs from "fs/promises";
import path from "path";
import mongoose from "mongoose";
import { ApiError } from "../utils/ApiError.js";
import { User } from "../models/User.model.js";

const BASE = path.resolve("storage");
const STORAGE_QUOTA_BYTES = 100 * 1024 * 1024;
const userDir = async (userId) => {
  const dir = path.join(BASE, userId);
  await fs.mkdir(dir, { recursive: true });
  return dir;
};

const getDescendantIds = async (rootIds, userId, deletedAt) => {
  const descendants = [];
  let parents = rootIds;
  while (parents.length) {
    const children = await File.find({
      parent: { $in: parents },
      owner: userId,
      ...(deletedAt === undefined ? {} : { deletedAt })
    }).select("_id").lean();
    parents = children.map((child) => child._id);
    descendants.push(...parents);
  }
  return descendants;
};

const getOwnedParent = async (parentId, userId) => {
  if (parentId == null || parentId === "") return null;
  if (!mongoose.isValidObjectId(parentId)) {
    throw new ApiError(400, "Invalid parent folder");
  }
  const parent = await File.findOne({ _id: parentId, owner: userId });
  if (!parent) throw new ApiError(404, "Parent folder not found");
  if (parent.type !== "folder") throw new ApiError(400, "Parent must be a folder");
  return parent._id;
};

const getUsageBytes = async (userId) => {
  const files = await File.find({ owner: userId, type: "file", deletedAt: null })
    .select("size path").lean();
  const dir = await userDir(userId);
  const sizes = await Promise.all(files.map(async (file) => {
    if (file.size > 0) return file.size;
    try {
      return (await fs.stat(path.join(dir, file.path))).size;
    } catch (error) {
      if (error.code === "ENOENT") return 0;
      throw error;
    }
  }));
  return sizes.reduce((total, size) => total + size, 0);
};

async function softDeleteRecursive(file, userId) {
  const descendants = await getDescendantIds([file._id], userId, null);
  await File.updateMany(
    { _id: { $in: [file._id, ...descendants] }, owner: userId, deletedAt: null },
    { $set: { deletedAt: new Date() } }
  );
}

async function restoreRecursive(file, userId) {
  const descendants = await getDescendantIds([file._id], userId, { $ne: null });
  await File.updateMany(
    { _id: { $in: [file._id, ...descendants] }, owner: userId, deletedAt: { $ne: null } },
    { $set: { deletedAt: null } }
  );
}

async function permanentDeleteRecursive(file, userId) {
  const descendants = await getDescendantIds([file._id], userId);
  const ids = [file._id, ...descendants];
  const files = await File.find({ _id: { $in: ids }, owner: userId, type: "file" })
    .select("path versions.path").lean();
  const dir = await userDir(userId);
  const paths = files.flatMap((item) => [
    item.path,
    ...(item.versions || []).map((version) => version.path)
  ]).filter(Boolean);
  await Promise.all(paths.map(async (filePath) => {
    try {
      await fs.unlink(path.join(dir, filePath));
    } catch (error) {
      if (error.code !== "ENOENT") throw error;
    }
  }));
  await File.deleteMany({ _id: { $in: ids }, owner: userId });
}

export const listFiles = async (req, res) => {
  const files = await File.find({ owner: req.user.id, deletedAt: null }).lean();
  res.json(files);
};

export const createFolder = async (req, res) => {
  const name = typeof req.body.name === "string" ? req.body.name.trim() : "";
  if (!name) throw new ApiError(400, "Folder name is required");
  if (name.length > 255) throw new ApiError(400, "Folder name is too long");
  const parent = await getOwnedParent(req.body.parent, req.user.id);
  const folder = await File.create({
    name,
    type: "folder",
    parent,
    owner: req.user.id
  });
  res.json(folder);
};

export const createFile = async (req, res) => {
  const name = typeof req.body.name === "string" ? req.body.name.trim() : "";
  if (!name) throw new ApiError(400, "File name is required");
  if (name.length > 255) throw new ApiError(400, "File name is too long");
  const parent = await getOwnedParent(req.body.parent, req.user.id);
  const dir = await userDir(req.user.id);
  const filename = Date.now() + "-" + name;
  await fs.writeFile(path.join(dir, filename), "");
  const file = await File.create({
    name,
    type: "file",
    path: filename,
    size: 0,
    mimeType: "text/plain",
    parent,
    owner: req.user.id
  });
  res.json(file);
};

export const renameItem = async (req, res) => {
  const name = typeof req.body.name === "string" ? req.body.name.trim() : "";
  if (!name) throw new ApiError(400, "Name is required");
  if (name.length > 255) throw new ApiError(400, "Name is too long");
  const file = await File.findOneAndUpdate(
    { _id: req.params.id, owner: req.user.id },
    { name },
    { new: true }
  );
  if (!file) throw new ApiError(404, "Item not found");
  res.json(file);
};

export const deleteItem = async (req, res) => {
  const file = await File.findOne({ _id: req.params.id, owner: req.user.id, deletedAt: null });
  if (!file) throw new ApiError(404, "Item not found");
  await softDeleteRecursive(file, req.user.id);
  res.json({ message: "Deleted" });
};

export const moveItem = async (req, res) => {
  // ensure user owns the file
  const fileDoc = await File.findOne({ _id: req.body.id, owner: req.user.id });
  if (!fileDoc) throw new ApiError(404, "Item not found");
  const newParent = await getOwnedParent(req.body.newParent, req.user.id);

  // validate new parent isn't a descendant of the file (to avoid cycles)
  let target = newParent
    ? await File.findOne({ _id: newParent, owner: req.user.id })
    : null;
  if (target) {
    while (target) {
      if (String(target._id) === String(fileDoc._id)) {
        throw new ApiError(400, "Cannot move a folder into its own subfolder");
      }
      target = target.parent
        ? await File.findOne({ _id: target.parent, owner: req.user.id })
        : null;
    }
  }

  const updated = await File.findOneAndUpdate(
    { _id: fileDoc._id, owner: req.user.id },
    { parent: newParent },
    { new: true }
  );
  res.json(updated);
};

// recursively copy an item (file or folder) along with all descendants
async function copyRecursive(item, newParent, userId, dir, isRoot) {
  let newPath = null;
  let newName = item.name;
  if (isRoot) {
    newName += " (copy)";
  }

  if (item.type === "file") {
    // copy physical file
    newPath = Date.now() + "-copy-" + item.path;
    const sourcePath = path.join(dir, item.path);
    try {
      await fs.copyFile(sourcePath, path.join(dir, newPath));
    } catch (error) {
      if (error.code !== "ENOENT") throw error;
    }
  }

  const created = await File.create({
    name: newName,
    type: item.type,
    path: newPath,
    size: item.size || 0,
    mimeType: item.mimeType,
    versions: [],
    parent: newParent,
    owner: userId
  });

  // copy children recursively
  const children = await File.find({ parent: item._id, owner: userId }).lean();
  for (const child of children) {
    await copyRecursive(child, created._id, userId, dir, false);
  }

  return created;
}

export const copyItem = async (req, res) => {
  const original = await File.findOne({ _id: req.body.id, owner: req.user.id });
  if (!original) throw new ApiError(404, "Item not found");
  const dir = await userDir(req.user.id);
  const newParent = await getOwnedParent(
    req.body.newParent != null ? req.body.newParent : original.parent,
    req.user.id
  );
  const copy = await copyRecursive(original, newParent, req.user.id, dir, true);
  res.json(copy);
};

// serve file contents to the client
export const downloadFile = async (req, res) => {
  const file = await File.findOne({ _id: req.params.id, owner: req.user.id });
  if (!file) throw new ApiError(404, "File not found");
  if (file.type !== "file") throw new ApiError(400, "Not a file");
  const filepath = path.join(await userDir(req.user.id), file.path);
  try {
    await fs.access(filepath);
  } catch (error) {
    if (error.code === "ENOENT") throw new ApiError(404, "File missing");
    throw error;
  }
  res.sendFile(filepath);
};

// update file content
export const editFile = async (req, res) => {
  const file = await File.findOne({ _id: req.params.id, owner: req.user.id });
  if (!file) throw new ApiError(404, "File not found");
  if (file.type !== "file") throw new ApiError(400, "Not a file");
  if (typeof req.body.content !== "string") {
    throw new ApiError(400, "Content must be a string");
  }
  const dir = await userDir(req.user.id);
  const filepath = path.join(dir, file.path);
  let currentFile;
  try {
    currentFile = await fs.stat(filepath);
  } catch (error) {
    if (error.code !== "ENOENT") throw error;
  }
  if (currentFile) {
    const versionPath = `${Date.now()}-version-${file.path}`;
    await fs.copyFile(filepath, path.join(dir, versionPath));
    file.versions.unshift({
      path: versionPath,
      size: currentFile.size,
      createdAt: new Date()
    });
    file.versions = file.versions.slice(0, 20);
  }
  await fs.writeFile(filepath, req.body.content);
  file.size = Buffer.byteLength(req.body.content, "utf8");
  await file.save();
  res.json({ message: "File saved", file });
};

export const searchFiles = async (req, res) => {
  const query = typeof req.query.q === "string" ? req.query.q.trim() : "";
  if (!query) return res.json([]);
  const escaped = query.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const files = await File.find({
    owner: req.user.id,
    deletedAt: null,
    name: { $regex: escaped, $options: "i" }
  }).limit(100).lean();
  res.json(files);
};

export const listRecycleBin = async (req, res) => {
  const files = await File.find({ owner: req.user.id, deletedAt: { $ne: null } }).lean();
  res.json(files);
};

export const restoreItem = async (req, res) => {
  const file = await File.findOne({ _id: req.params.id, owner: req.user.id, deletedAt: { $ne: null } });
  if (!file) throw new ApiError(404, "Item not found in Recycle Bin");
  await restoreRecursive(file, req.user.id);
  res.json({ message: "Restored", item: file });
};

export const permanentDeleteItem = async (req, res) => {
  const file = await File.findOne({ _id: req.params.id, owner: req.user.id });
  if (!file) throw new ApiError(404, "Item not found");
  await permanentDeleteRecursive(file, req.user.id);
  res.json({ message: "Permanently deleted" });
};

export const uploadFiles = async (req, res) => {
  const uploaded = req.files || [];
  const created = [];
  try {
    if (!uploaded.length) throw new ApiError(400, "No files uploaded");
    const parent = await getOwnedParent(req.body.parent, req.user.id);
    const usage = await getUsageBytes(req.user.id);
    const incoming = uploaded.reduce((total, file) => total + file.size, 0);
    if (usage + incoming > STORAGE_QUOTA_BYTES) {
      throw new ApiError(413, "Storage quota exceeded");
    }

    for (const upload of uploaded) {
      const name = typeof upload.originalname === "string"
        ? upload.originalname.replace(/[\\/\0]/g, "_").slice(0, 255)
        : "uploaded-file";
      created.push(await File.create({
        name,
        type: "file",
        path: upload.filename,
        size: upload.size,
        mimeType: upload.mimetype || "application/octet-stream",
        parent,
        owner: req.user.id
      }));
    }
  } catch (error) {
    if (created.length) {
      await File.deleteMany({ _id: { $in: created.map((file) => file._id) }, owner: req.user.id });
    }
    await Promise.all(uploaded.map(async (file) => {
      try {
        await fs.unlink(file.path);
      } catch (cleanupError) {
        if (cleanupError.code !== "ENOENT") throw cleanupError;
      }
    }));
    throw error;
  }
  res.status(201).json(created);
};

export const getStorageUsage = async (req, res) => {
  const used = await getUsageBytes(req.user.id);
  res.json({
    used,
    quota: STORAGE_QUOTA_BYTES,
    remaining: Math.max(0, STORAGE_QUOTA_BYTES - used),
    usedPercent: Number(((used / STORAGE_QUOTA_BYTES) * 100).toFixed(2))
  });
};

export const getFileVersions = async (req, res) => {
  const file = await File.findOne({ _id: req.params.id, owner: req.user.id });
  if (!file) throw new ApiError(404, "File not found");
  if (file.type !== "file") throw new ApiError(400, "Not a file");
  res.json(file.versions || []);
};

export const shareFile = async (req, res) => {
  const file = await File.findOne({ _id: req.params.id, owner: req.user.id, deletedAt: null });
  if (!file) throw new ApiError(404, "File not found");
  if (file.type !== "file") throw new ApiError(400, "Only files can be shared");

  const username = typeof req.body.username === "string" ? req.body.username.trim().toLowerCase() : "";
  const permission = req.body.permission === "write" ? "write" : "read";
  if (!username) throw new ApiError(400, "Username is required");
  const target = await User.findOne({ username });
  if (!target) throw new ApiError(404, "User not found");
  if (String(target._id) === String(req.user.id)) {
    throw new ApiError(400, "Cannot share a file with yourself");
  }

  const existing = file.sharedWith.find((item) => String(item.user) === String(target._id));
  if (existing) {
    existing.permission = permission;
  } else {
    file.sharedWith.push({ user: target._id, permission });
  }
  await file.save();
  res.json({
    sharedWith: file.sharedWith.map((item) => ({
      user: item.user,
      permission: item.permission
    }))
  });
};

export const getDocumentAccess = async (req, res) => {
  const file = await File.findOne({
    _id: req.params.id,
    deletedAt: null,
    $or: [
      { owner: req.user.id },
      { "sharedWith.user": req.user.id }
    ]
  }).populate("sharedWith.user", "username");
  if (!file) throw new ApiError(404, "Document not found");
  let permission = "read";
  if (String(file.owner) === String(req.user.id)) {
    permission = "write";
  } else {
    const entry = file.sharedWith.find((item) => String(item.user._id) === String(req.user.id));
    permission = entry?.permission || "read";
  }
  res.json({
    documentId: file._id,
    permission,
    sharedWith: file.sharedWith.map((item) => ({
      username: item.user?.username,
      permission: item.permission
    }))
  });
};