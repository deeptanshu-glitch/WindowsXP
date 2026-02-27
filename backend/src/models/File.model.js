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

// const FileSchema = new mongoose.Schema({
//   user: {
//     type: mongoose.Schema.Types.ObjectId,
//     ref: "User",
//     required: true,
//     index: true
//   },

//   name: {
//     type: String,
//     required: true,
//     trim: true
//   },

//   type: {
//     type: String,
//     enum: ["file", "folder"],
//     required: true
//   },

//   parent: {
//     type: mongoose.Schema.Types.ObjectId,
//     ref: "File",
//     default: null,
//     index: true
//   },

//   content: {
//     type: String,
//     default: null   // only used when type = 'file'
//   }

// }, {
//   timestamps: true
// });

// export const File = mongoose.model("File", FileSchema)