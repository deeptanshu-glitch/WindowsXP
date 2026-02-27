// import fs from "fs";
// import path from "path";
// import { fileURLToPath } from "url";

// const _filename = fileURLToPath(import.meta.url);
// const _dirname = path.dirname(_filename);

// // Upload File Controller
 
// const uploadFile = (req, res) => {
//   try {
//     if (!req.file) {
//       return res.status(400).json({
//         success: false,
//         message: "No file uploaded"
//       });
//     }

//     res.status(200).json({
//       success: true,
//       message: "File uploaded successfully",
//       file: {
//         filename: req.file.filename,
//         path: req.file.path,
//         size: req.file.size
//       }
//     });

//   } catch (error) {
//     res.status(500).json({
//       success: false,
//       message: error.message
//     });
//   }
// };


// //  Check if File Exists
 
// const checkFile = (req, res) => {
//   try {
//     const { username, filename } = req.params;

//     const filePath = path.join(
//       __dirname,
//       "../uploads",
//       username,
//       filename
//     );

//     if (!fs.existsSync(filePath)) {
//       return res.status(404).json({
//         exists: false,
//         message: "File does not exist"
//       });
//     }

//     res.json({
//       exists: true,
//       message: "File exists"
//     });

//   } catch (error) {
//     res.status(500).json({
//       message: error.message
//     });
//   }
// };


// //Delete File Controller
 
// const deleteFile = (req, res) => {
//   try {
//     const { username, filename } = req.params;

//     const filePath = path.join(
//       __dirname,
//       "../uploads",
//       username,
//       filename
//     );

//     if (!fs.existsSync(filePath)) {
//       return res.status(404).json({
//         message: "File not found"
//       });
//     }

//     fs.unlinkSync(filePath);

//     res.json({
//       success: true,
//       message: "File deleted successfully"
//     });

//   } catch (error) {
//     res.status(500).json({
//       message: error.message
//     });
//   }
// };

// export {uploadFile, checkFile ,deleteFile}