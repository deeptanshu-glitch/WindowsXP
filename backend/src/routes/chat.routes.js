import crypto from "crypto";
import fs from "fs/promises";
import path from "path";
import express from "express";
import File from "../models/File.model.js";
import { verifyJWT } from "../middleware/auth.middleware.js";

const router = express.Router();
const GEMINI_URL =
  "https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent";
const BASE = path.resolve("storage");
const pendingConfirmations = new Map();

const userDir = async (userId) => {
  const dir = path.join(BASE, String(userId));
  await fs.mkdir(dir, { recursive: true });
  return dir;
};

const toolDefinitions = [{
  name: "search_files",
  description: "Search the authenticated user's virtual filesystem by file or folder name.",
  parameters: {
    type: "object",
    properties: { query: { type: "string", description: "Search text" } },
    required: ["query"]
  }
}, {
  name: "create_folder",
  description: "Create a folder in the authenticated user's virtual filesystem.",
  parameters: {
    type: "object",
    properties: { name: { type: "string" } },
    required: ["name"]
  }
}, {
  name: "create_text_file",
  description: "Create a text file and optionally save content in it.",
  parameters: {
    type: "object",
    properties: {
      name: { type: "string" },
      content: { type: "string" }
    },
    required: ["name"]
  }
}, {
  name: "summarize_file",
  description: "Read an owned text file and summarize or explain its content.",
  parameters: {
    type: "object",
    properties: { name: { type: "string" } },
    required: ["name"]
  }
}, {
  name: "delete_item",
  description: "Move an owned file or folder to the Recycle Bin. Requires confirmation.",
  parameters: {
    type: "object",
    properties: { name: { type: "string" } },
    required: ["name"]
  }
}, {
  name: "move_item",
  description: "Move an owned file or folder into another owned folder.",
  parameters: {
    type: "object",
    properties: {
      name: { type: "string" },
      destination: { type: "string" }
    },
    required: ["name", "destination"]
  }
}];

const validateText = (value, label, maxLength = 255) => {
  if (typeof value !== "string" || !value.trim()) throw new Error(`${label} is required`);
  if (value.length > maxLength) throw new Error(`${label} is too long`);
  return value.trim();
};

const findOwnedItem = async (userId, name) => {
  const normalized = validateText(name, "Name");
  const matches = await File.find({
    owner: userId,
    deletedAt: null,
    name: { $regex: `^${normalized.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`, $options: "i" }
  }).limit(1);
  return matches[0] || null;
};

const getReadableText = async (item, userId) => {
  if (!item || item.type !== "file") throw new Error("The requested item is not a text file");
  try {
    return await fs.readFile(path.join(await userDir(userId), item.path), "utf8");
  } catch (error) {
    if (error.code === "ENOENT") throw new Error("The requested file is missing");
    throw error;
  }
};

const softDeleteChildren = async (item, userId) => {
  await File.updateOne(
    { _id: item._id, owner: userId },
    { $set: { deletedAt: new Date() } }
  );
  const children = await File.find({ parent: item._id, owner: userId, deletedAt: null });
  for (const child of children) await softDeleteChildren(child, userId);
};

const executeTool = async (toolName, args, userId) => {
  switch (toolName) {
    case "search_files": {
      const query = validateText(args.query, "Search query", 100);
      const escaped = query.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      const matches = await File.find({
        owner: userId,
        deletedAt: null,
        name: { $regex: escaped, $options: "i" }
      }).limit(20);
      return {
        reply: matches.length
          ? `I found ${matches.length} item(s): ${matches.map((item) => item.name).join(", ")}`
          : `I couldn't find any items matching "${query}".`,
        data: matches.map((item) => ({ id: item._id, name: item.name, type: item.type }))
      };
    }
    case "create_folder": {
      const name = validateText(args.name, "Folder name");
      const existing = await File.findOne({ owner: userId, parent: null, name, deletedAt: null });
      if (existing) throw new Error(`A folder named "${name}" already exists`);
      await File.create({ name, type: "folder", parent: null, owner: userId });
      return { reply: `Created the folder "${name}".` };
    }
    case "create_text_file": {
      const name = validateText(args.name, "File name");
      const content = typeof args.content === "string" ? args.content.slice(0, 16 * 1024) : "";
      const existing = await File.findOne({ owner: userId, parent: null, name, deletedAt: null });
      if (existing) throw new Error(`A file named "${name}" already exists`);
      const filename = `${Date.now()}-${name.replace(/[\\/\0]/g, "_")}`;
      await fs.writeFile(path.join(await userDir(userId), filename), content, "utf8");
      await File.create({
        name,
        type: "file",
        path: filename,
        size: Buffer.byteLength(content, "utf8"),
        mimeType: "text/plain",
        parent: null,
        owner: userId
      });
      return { reply: `Created "${name}"${content ? " with the requested content" : ""}.` };
    }
    case "summarize_file": {
      const name = validateText(args.name, "File name");
      const item = await findOwnedItem(userId, name);
      if (!item) throw new Error(`I couldn't find "${name}".`);
      const content = await getReadableText(item, userId);
      if (!content.trim()) return { reply: `"${name}" is empty, so there is nothing to summarize.` };
      const excerpt = content.slice(0, 6000);
      return {
        reply: `Summarization context loaded from "${name}".`,
        summarize: { name, content: excerpt }
      };
    }
    case "delete_item": {
      const name = validateText(args.name, "Item name");
      const item = await findOwnedItem(userId, name);
      if (!item) throw new Error(`I couldn't find "${name}".`);
      const confirmationId = crypto.randomUUID();
      pendingConfirmations.set(confirmationId, {
        userId: String(userId),
        toolName,
        args: { id: String(item._id), name },
        expiresAt: Date.now() + 5 * 60 * 1000
      });
      return {
        reply: `Move "${name}" to the Recycle Bin?`,
        confirmation: { id: confirmationId, action: "delete", name }
      };
    }
    case "move_item": {
      const name = validateText(args.name, "Item name");
      const destination = validateText(args.destination, "Destination");
      const item = await findOwnedItem(userId, name);
      if (!item) throw new Error(`I couldn't find "${name}".`);
      const folder = await File.findOne({
        owner: userId,
        type: "folder",
        deletedAt: null,
        name: { $regex: `^${destination.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`, $options: "i" }
      });
      if (!folder) throw new Error(`I couldn't find the destination folder "${destination}".`);
      let cursor = folder;
      while (cursor) {
        if (String(cursor._id) === String(item._id)) throw new Error("A folder cannot be moved into itself");
        cursor = cursor.parent ? await File.findOne({ _id: cursor.parent, owner: userId }) : null;
      }
      await File.updateOne({ _id: item._id, owner: userId }, { $set: { parent: folder._id } });
      return { reply: `Moved "${name}" into "${destination}".` };
    }
    default:
      throw new Error(`Unsupported tool: ${toolName}`);
  }
};

const fallbackIntent = (message) => {
  const text = message.toLowerCase();
  const folderMatch = text.match(/(?:create|make)\s+(?:a\s+)?folder\s+(?:named\s+)?(.+?)(?:[.!]|$)/i);
  if (folderMatch) return { toolName: "create_folder", args: { name: folderMatch[1].trim().replace(/^["']|["']$/g, "") } };

  const fileMatch = text.match(/(?:create|save|make)\s+(?:a\s+)?(?:text\s+)?(?:file|note)\s+(?:named\s+)?(.+?)(?:[.!]|$)/i);
  if (fileMatch) return { toolName: "create_text_file", args: { name: fileMatch[1].trim().replace(/^["']|["']$/g, "") } };

  const studyPlanMatch = text.match(/create\s+(?:a\s+)?study\s+plan\s+(?:and\s+)?(?:save\s+(?:it\s+)?)?(?:as\s+)?(.+)/i);
  if (studyPlanMatch) {
    const name = studyPlanMatch[1].replace(/^["']|["']$/g, "").replace(/\b(?:a\s+)?text\s+file\b/i, "").replace(/[.!]$/, "").trim();
    return {
      toolName: "create_text_file",
      args: {
        name: name || "Study Plan.txt",
        content: "Study Plan\n\n1. Review course notes\n2. Practice questions\n3. Schedule focused revision sessions\n"
      }
    };
  }

  const findMatch = text.match(/(?:find|search(?: for)?|list)\s+(?:all\s+)?(.+)/i);
  if (findMatch) return { toolName: "search_files", args: { query: findMatch[1].replace(/\b(notes|files|folders)\b/gi, "").trim() || "note" } };

  const summarizeMatch = text.match(/summarize(?:\s+this)?(?:\s+document|\s+file)?(?:\s+named)?\s*(.+)?/i);
  if (summarizeMatch?.[1]) return { toolName: "summarize_file", args: { name: summarizeMatch[1].trim() } };
  return null;
};

router.post("/chat", verifyJWT, async (req, res) => {
  const message = typeof req.body?.message === "string" ? req.body.message.trim() : "";
  if (!message) return res.status(400).json({ error: "Message is required." });

  const apiKey = process.env.GEMINI_API_KEY;
  try {
    if (!apiKey) {
      const fallback = fallbackIntent(message);
      if (!fallback) {
        return res.status(503).json({
          error: "Gemini is not configured. Set GEMINI_API_KEY on the backend.",
          reply: "Clippy is running in limited mode. Configure the backend API key for natural-language answers."
        });
      }
      const result = await executeTool(fallback.toolName, fallback.args, req.user.id);
      return res.json({ reply: result.reply, ...result });
    }

    const contents = (req.body.history || []).slice(-10).map((item) => ({
      role: item.role === "assistant" ? "model" : "user",
      parts: [{ text: item.content || item.text || "" }]
    }));
    contents.push({ role: "user", parts: [{ text: message }] });

    const payload = {
      contents,
      systemInstruction: {
        parts: [{ text: "You are Clippy. Use the provided tools for virtual filesystem operations. Never reveal private files or claim an operation succeeded unless a tool result says it succeeded." }]
      },
      tools: [{ functionDeclarations: toolDefinitions }],
      generationConfig: { maxOutputTokens: 512, temperature: 0.2 }
    };

    const geminiResponse = await fetch(`${GEMINI_URL}?key=${apiKey}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });
    if (!geminiResponse.ok) {
      return res.status(502).json({ error: "AI service error." });
    }

    const data = await geminiResponse.json();
    const candidate = data?.candidates?.[0];
    const functionCall = candidate?.content?.parts?.find((part) => part.functionCall)?.functionCall;
    if (functionCall) {
      const result = await executeTool(functionCall.name, functionCall.args || {}, req.user.id);
      if (result.summarize) {
        const secondPayload = {
          contents: [{
            role: "user",
            parts: [{ text: `Summarize this document in 3 concise points:\n\n${result.summarize.content}` }]
          }],
          generationConfig: { maxOutputTokens: 300, temperature: 0.2 }
        };
        const summaryResponse = await fetch(`${GEMINI_URL}?key=${apiKey}`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(secondPayload)
        });
        if (summaryResponse.ok) {
          const summaryData = await summaryResponse.json();
          const summary = summaryData?.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
          if (summary) return res.json({ reply: summary, tool: "summarize_file", name: result.summarize.name });
        }
      }
      return res.json({ reply: result.reply, tool: functionCall.name, ...result });
    }

    const text = candidate?.content?.parts?.map((part) => part.text || "").join("").trim()
      || "I'm not sure how to help with that.";
    return res.json({ reply: text, tool: null });
  } catch (error) {
    return res.status(400).json({ error: error.message || "Unable to complete the request." });
  }
});

router.post("/chat/confirm", verifyJWT, async (req, res) => {
  const { confirmationId, approved } = req.body || {};
  const pending = pendingConfirmations.get(confirmationId);
  if (!pending) return res.status(404).json({ error: "Confirmation expired or not found." });
  pendingConfirmations.delete(confirmationId);
  if (pending.expiresAt < Date.now()) return res.status(410).json({ error: "Confirmation expired." });
  if (pending.userId !== String(req.user.id)) return res.status(403).json({ error: "Not authorized." });
  if (!approved) return res.json({ reply: "Operation cancelled." });

  const item = await File.findOne({ _id: pending.args.id, owner: req.user.id, deletedAt: null });
  if (!item) return res.status(404).json({ error: "Item no longer exists." });
  await softDeleteChildren(item, req.user.id);
  return res.json({ reply: `Moved "${pending.args.name}" to the Recycle Bin.` });
});

export default router;
