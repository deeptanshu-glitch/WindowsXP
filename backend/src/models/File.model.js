import mongoose from "mongoose"

const FileSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
    index: true
  },

  name: {
    type: String,
    required: true,
    trim: true
  },

  type: {
    type: String,
    enum: ["file", "folder"],
    required: true
  },

  parent: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "File",
    default: null,
    index: true
  },

  content: {
    type: String,
    default: null   // only used when type = 'file'
  }

}, {
  timestamps: true
});

export const File = mongoose.model("File", FileSchema)