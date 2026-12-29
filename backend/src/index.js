import dotenv from "dotenv"
import http from "http";
import connectDB from "./db/index.js";
import app from "./app.js"
import { initializeCollaboration } from "./realtime/collaboration.js";


dotenv.config({
    path : './.env'
})

connectDB()
.then(() => {
    const server = http.createServer(app);
    initializeCollaboration(server);
    server.listen(process.env.PORT, () => {
        console.log(`Server is running at port : ${process.env.PORT}`);
        
    })
})
.catch((err) => {
    console.log("MONGODB connection failed !", err);
    
})