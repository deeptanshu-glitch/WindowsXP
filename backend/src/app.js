import express from "express"
import cors from "cors"
import cookieParser from "cookie-parser"
import fileRoutes from "./routes/fileRoutes.js";
import { ApiError } from "./utils/ApiError.js";
import { requestLogger } from "./middleware/requestLogger.middleware.js";
import { apiLimiter, authLimiter } from "./middleware/rateLimit.middleware.js";
import { logger } from "./utils/logger.js";


const app = express()
app.disable("x-powered-by");
app.use(requestLogger);
app.use("/api", apiLimiter);

const corsOrigins = (process.env.CORS_ORIGINS || "")
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

app.use(cors({
  origin: corsOrigins.length
    ? corsOrigins
    : ["https://winxp-inky.vercel.app","http://localhost:5173","http://localhost:3000","http://localhost:3001"],
  credentials: true
}))



app.use(express.json({limit : "16kb"}))
app.use(express.urlencoded({extended : true, limit : "16kb"}))
app.use(express.static("public"))
app.use(cookieParser())

app.get("/api/health", (req, res) => {
  res.json({
    status: "ok",
    service: "winxp-reborn-backend",
    timestamp: new Date().toISOString()
  });
});

import userRouter from "./routes/user.routes.js"
import chatRouter from "./routes/chat.routes.js"

app.use("/api/v1/users", authLimiter, userRouter)     //   ../api/v1/users/register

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
  logger.error("Request failed", {
    method: req.method,
    path: req.originalUrl,
    statusCode,
    message: err.message
  });
  res.status(statusCode).json(response);
});
// 
export default app