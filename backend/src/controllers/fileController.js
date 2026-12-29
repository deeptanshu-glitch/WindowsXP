import File from "../models/File.model.js";
import fs from "fs";
import path from "path";
import mongoose from "mongoose";
import { ApiError } from "../utils/ApiError.js";

const BASE = path.resolve("storage");
const userDir = (userId) => {
  const dir = path.join(BASE, userId);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  return dir;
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

export const listFiles = async (req, res) => {
  const files = await File.find({ owner: req.user.id });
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
  const dir = userDir(req.user.id);
  const filename = Date.now() + "-" + name;
  fs.writeFileSync(path.join(dir, filename), "");
  const file = await File.create({
    name,
    type: "file",
    path: filename,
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

// recursively delete a file/folder and its descendants
async function deleteRecursive(file, userId) {
  // find children
  const children = await File.find({ parent: file._id, owner: userId });
  for (const child of children) {
    await deleteRecursive(child, userId);
  }
  // remove physical file if necessary
  if (file.type === "file") {
    const filePath = path.join(userDir(userId), file.path);
    if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
  }
  await File.deleteOne({ _id: file._id });
}

export const deleteItem = async (req, res) => {
  const file = await File.findOne({ _id: req.params.id, owner: req.user.id });
  if (!file) throw new ApiError(404, "Item not found");
  await deleteRecursive(file, req.user.id);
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
    fs.copyFileSync(path.join(dir, item.path), path.join(dir, newPath));
  }

  const created = await File.create({
    name: newName,
    type: item.type,
    path: newPath,
    parent: newParent,
    owner: userId
  });

  // copy children recursively
  const children = await File.find({ parent: item._id, owner: userId });
  for (const child of children) {
    await copyRecursive(child, created._id, userId, dir, false);
  }

  return created;
}

export const copyItem = async (req, res) => {
  const original = await File.findOne({ _id: req.body.id, owner: req.user.id });
  if (!original) throw new ApiError(404, "Item not found");
  const dir = userDir(req.user.id);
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
  const filepath = path.join(userDir(req.user.id), file.path);
  if (!fs.existsSync(filepath)) throw new ApiError(404, "File missing");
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
  const filepath = path.join(userDir(req.user.id), file.path);
  fs.writeFileSync(filepath, req.body.content);
  res.json({ message: "File saved", file });
};