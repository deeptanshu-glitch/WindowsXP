import express from "express"
import cors from "cors"
import cookieParser from "cookie-parser"
import uploadRoutes from "./routes/filesystem.route.js";


const app = express()

app.use(cors({
  origin: "http://localhost:5173",
  credentials: true
}))

app.use(cors({
    origin : process.env.CORS_ORIGIN,
    credentials : true
}))

app.use(express.json({limit : "16kb"}))
app.use(express.urlencoded({extended : true, limit : "16kb"}))
app.use(express.static("public"))
app.use(cookieParser())


import userRouter from "./routes/user.routes.js"
import chatRouter from "./routes/chat.routes.js"

app.use("/api/v1/users", userRouter)     //   ../api/v1/users/register
app.use("/api", chatRouter);             //   POST /api/chat for Clippy
app.use("/api", uploadRoutes);

export default app