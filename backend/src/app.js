import express from "express"
import cors from "cors"
import cookieParser from "cookie-parser"
import fileRoutes from "./routes/fileRoutes.js";
import { ApiError } from "./utils/ApiError.js";


const app = express()

app.use(cors({
  origin: ["https://winxp-inky.vercel.app","http://localhost:5173","http://localhost:3000","http://localhost:3001"],
  credentials: true
}))



app.use(express.json({limit : "16kb"}))
app.use(express.urlencoded({extended : true, limit : "16kb"}))
app.use(express.static("public"))
app.use(cookieParser())


import userRouter from "./routes/user.routes.js"
import chatRouter from "./routes/chat.routes.js"

app.use("/api/v1/users", userRouter)     //   ../api/v1/users/register

// public auth endpoint - returns authenticated:false when there is no valid token
app.get("/api/auth/me", async (req, res) => {
  try {
    const token = req.cookies?.accessToken || req.header("Authorization")?.replace("Bearer ", "");
    if (!token) {
      return res.json({ authenticated: false });
    }

    const jwt = await import('jsonwebtoken');
    const { User } = await import("./models/User.model.js");

    const decoded = jwt.verify(token, process.env.ACCESS_TOKEN_SECRET);
    const user = await User.findById(decoded?._id).select("-passwordHash -refreshToken");
    if (!user) {
      return res.json({ authenticated: false });
    }

    return res.json({ authenticated: true, user });
  } catch (err) {
    return res.json({ authenticated: false });
  }
});

app.use("/api/files", fileRoutes);
app.use("/api", chatRouter);             //   POST /api/chat for Clippy
//app.use("/api", uploadRoute)

app.use((req, res, next) => {
  next(new ApiError(404, `Route not found: ${req.method} ${req.originalUrl}`));
});

app.use((err, req, res, next) => {
  const statusCode = err instanceof ApiError
    ? err.statusCode
    : (err.statusCode || err.status || 500);
  const response = {
    success: false,
    message: err.message || "Something went wrong",
  };
  if (process.env.NODE_ENV !== "production" && err.stack) {
    response.stack = err.stack;
  }
  res.status(statusCode).json(response);
});
// 
export default app