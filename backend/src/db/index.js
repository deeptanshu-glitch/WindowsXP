import mongoose from "mongoose";
import { DB_NAME } from "../constants.js";

const connectDB = async () => {
    try {
        const databaseName = process.env.DB_NAME || DB_NAME;
        const connectionInstance = await mongoose.connect(
            process.env.MONGODB_URI,
            { dbName: databaseName }
        )
        console.log(`\n MongoDB connected !! DB host : ${connectionInstance.connection.host}`)
    } catch (error) {
        console.log("MONGODB connection error ", error);
        process.exit(1)
    }
}

export default connectDB;