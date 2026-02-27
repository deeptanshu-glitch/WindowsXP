import File from "../models/File.model.js";
import fs from "fs";
import path from "path";

const BASE = path.resolve("storage");
const userDir = (userId) => {
  const dir = path.join(BASE, userId);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  return dir;
};

export const listFiles = async (req, res) => {
  const files = await File.find({ owner: req.user.id });
  res.json(files);
};

export const createFolder = async (req, res) => {
  const folder = await File.create({
    name: req.body.name,
    type: "folder",
    parent: req.body.parent || null,
    owner: req.user.id
  });
  res.json(folder);
};

export const createFile = async (req, res) => {
  const dir = userDir(req.user.id);
  const filename = Date.now() + "-" + req.body.name;
  fs.writeFileSync(path.join(dir, filename), "");
  const file = await File.create({
    name: req.body.name,
    type: "file",
    path: filename,
    parent: req.body.parent || null,
    owner: req.user.id
  });
  res.json(file);
};

export const renameItem = async (req, res) => {
  const file = await File.findOneAndUpdate(
    { _id: req.params.id, owner: req.user.id },
    { name: req.body.name },
    { new: true }
  );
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
  if (!file) return res.status(404).json({ message: "Not found" });
  await deleteRecursive(file, req.user.id);
  res.json({ message: "Deleted" });
};

export const moveItem = async (req, res) => {
  // ensure user owns the file
  const fileDoc = await File.findOne({ _id: req.body.id, owner: req.user.id });
  if (!fileDoc) return res.status(404).json({ message: "Not found" });

  // validate new parent isn't a descendant of the file (to avoid cycles)
  let target = null;
  if (req.body.newParent) {
    target = await File.findOne({ _id: req.body.newParent, owner: req.user.id });
    while (target) {
      if (String(target._id) === String(fileDoc._id)) {
        return res.status(400).json({ message: "Cannot move a folder into its own subfolder" });
      }
      target = target.parent
        ? await File.findOne({ _id: target.parent, owner: req.user.id })
        : null;
    }
  }

  const updated = await File.findOneAndUpdate(
    { _id: fileDoc._id, owner: req.user.id },
    { parent: req.body.newParent || null },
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
  if (!original) return res.status(404).json({ message: "Not found" });
  const dir = userDir(req.user.id);
  const newParent = req.body.newParent || original.parent;
  const copy = await copyRecursive(original, newParent, req.user.id, dir, true);
  res.json(copy);
};

// serve file contents to the client
export const downloadFile = async (req, res) => {
  const file = await File.findOne({ _id: req.params.id, owner: req.user.id });
  if (!file) return res.status(404).json({ message: "Not found" });
  if (file.type !== "file") return res.status(400).json({ message: "Not a file" });
  const filepath = path.join(userDir(req.user.id), file.path);
  if (!fs.existsSync(filepath)) return res.status(404).json({ message: "File missing" });
  res.sendFile(filepath);
};

// update file content
export const editFile = async (req, res) => {
  const file = await File.findOne({ _id: req.params.id, owner: req.user.id });
  if (!file) return res.status(404).json({ message: "Not found" });
  if (file.type !== "file") return res.status(400).json({ message: "Not a file" });
  const filepath = path.join(userDir(req.user.id), file.path);
  fs.writeFileSync(filepath, req.body.content || "");
  res.json({ message: "File saved", file });
};
