import fs from "fs/promises";
import path from "path";
import jwt from "jsonwebtoken";
import { Server } from "socket.io";
import * as Y from "yjs";
import File from "../models/File.model.js";
import { User } from "../models/User.model.js";

const documents = new Map();
const BASE = path.resolve("storage");

const parseCookieToken = (cookieHeader) => {
  if (!cookieHeader) return null;
  for (const part of cookieHeader.split(";")) {
    const separator = part.indexOf("=");
    if (separator === -1) continue;
    const key = part.slice(0, separator).trim();
    if (key === "accessToken") return decodeURIComponent(part.slice(separator + 1).trim());
  }
  return null;
};

const getSocketUser = async (socket) => {
  const headerToken = socket.handshake.headers.authorization?.replace(/^Bearer\s+/i, "");
  const cookieToken = parseCookieToken(socket.handshake.headers.cookie)?.trim();
  const token = socket.handshake.auth?.token || headerToken || cookieToken;
  if (!token) return null;
  const decoded = jwt.verify(token, process.env.ACCESS_TOKEN_SECRET);
  return User.findById(decoded._id).select("_id username");
};

const getDocumentAccess = async (documentId, userId) => {
  const file = await File.findOne({
    _id: documentId,
    owner: userId,
    deletedAt: null
  });
  if (file) return { file, permission: "write" };
  const shared = await File.findOne({
    _id: documentId,
    deletedAt: null,
    "sharedWith.user": userId
  });
  if (!shared) return null;
  const entry = shared.sharedWith.find((item) => String(item.user) === String(userId));
  return entry ? { file: shared, permission: entry.permission } : null;
};

const getUserDir = async (userId) => {
  const dir = path.join(BASE, String(userId));
  await fs.mkdir(dir, { recursive: true });
  return dir;
};

const readDocumentFile = async (filePath) => {
  try {
    return await fs.readFile(filePath, "utf8");
  } catch (error) {
    if (error.code === "ENOENT") return "";
    throw error;
  }
};

export const initializeCollaboration = (server) => {
  const io = new Server(server, {
    cors: {
      origin: ["https://winxp-inky.vercel.app", "http://localhost:5173", "http://localhost:3000", "http://localhost:3001"],
      credentials: true
    }
  });
  const getPresence = async (room) => {
    const sockets = await io.in(room).fetchSockets();
    return {
      collaborators: sockets.length,
      users: [...new Set(sockets.map((socket) => socket.data.username).filter(Boolean))]
    };
  };

  io.on("connection", async (socket) => {
    let user;
    try {
      user = await getSocketUser(socket);
    } catch {
      socket.emit("collaboration:error", "Authentication required");
      socket.disconnect(true);
      return;
    }
    if (!user) {
      socket.emit("collaboration:error", "Authentication required");
      socket.disconnect(true);
      return;
    }
    socket.data.username = user.username;

    socket.on("document:join", async ({ documentId }) => {
      try {
        const access = await getDocumentAccess(documentId, user._id);
        if (!access) {
          socket.emit("collaboration:error", "You do not have access to this document");
          return;
        }

        const room = `document:${documentId}`;
        socket.join(room);
        let documentState = documents.get(documentId);
        if (!documentState) {
          const ydoc = new Y.Doc();
          const filePath = path.join(await getUserDir(access.file.owner), access.file.path);
          const initialText = await readDocumentFile(filePath);
          ydoc.getText("content").insert(0, initialText);
          documentState = { ydoc, saveTimer: null };
          documents.set(documentId, documentState);
        }

        const state = Y.encodeStateAsUpdate(documentState.ydoc);
        const presence = await getPresence(room);
        socket.emit("document:state", {
          update: Array.from(state),
          permission: access.permission,
          ...presence
        });

        socket.on("document:update", (payload) => {
          if (access.permission !== "write") {
            socket.emit("collaboration:error", "This document is read-only");
            return;
          }
          if (!payload?.update || !Array.isArray(payload.update)) return;
          Y.applyUpdate(documentState.ydoc, Uint8Array.from(payload.update));
          socket.to(room).emit("document:update", { update: payload.update });

          if (documentState.saveTimer) clearTimeout(documentState.saveTimer);
          documentState.saveTimer = setTimeout(async () => {
            const content = documentState.ydoc.getText("content").toString();
            try {
              const filePath = path.join(await getUserDir(access.file.owner), access.file.path);
              await fs.writeFile(filePath, content, "utf8");
              await File.updateOne(
                { _id: documentId, owner: access.file.owner },
                { $set: { size: Buffer.byteLength(content, "utf8"), updatedAt: new Date() } }
              );
              io.to(room).emit("document:saved", { savedAt: new Date().toISOString() });
            } catch (error) {
              io.to(room).emit("collaboration:error", "Automatic save failed");
            }
          }, 500);
        });

        io.to(room).emit("document:presence", {
          ...(await getPresence(room)),
          joined: user.username
        });
      } catch (error) {
        socket.emit("collaboration:error", error.message || "Unable to join document");
      }
    });

    socket.on("disconnect", () => {
      for (const room of socket.rooms) {
        if (!room.startsWith("document:")) continue;
        getPresence(room).then((presence) => {
          io.to(room).emit("document:presence", presence);
        });
      }
    });
  });

  return io;
};
