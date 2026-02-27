import mongoose from "mongoose"


const fileSchema = new mongoose.Schema({
  name: String,
  type: { type: String, enum: ["file", "folder"] },
  parent: { type: mongoose.Schema.Types.ObjectId, ref: "File", default: null },
  owner: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  path: String,
  createdAt: { type: Date, default: Date.now }
});

export default mongoose.model("File", fileSchema);
