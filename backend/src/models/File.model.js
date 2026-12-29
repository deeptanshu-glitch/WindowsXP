import mongoose from "mongoose"


const fileSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, maxlength: 255 },
  type: { type: String, enum: ["file", "folder"], required: true },
  parent: { type: mongoose.Schema.Types.ObjectId, ref: "File", default: null },
  owner: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
  path: String,
  size: { type: Number, default: 0, min: 0 },
  mimeType: { type: String, default: "application/octet-stream" },
  deletedAt: { type: Date, default: null, index: true },
  versions: [{
    path: String,
    size: Number,
    createdAt: { type: Date, default: Date.now }
  }],
  sharedWith: [{
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    permission: { type: String, enum: ["read", "write"], default: "read" }
  }],
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

fileSchema.pre("save", function () {
  this.updatedAt = new Date();
});

fileSchema.index({ owner: 1, parent: 1, deletedAt: 1 });
fileSchema.index({ owner: 1, name: 1 });

export default mongoose.model("File", fileSchema);