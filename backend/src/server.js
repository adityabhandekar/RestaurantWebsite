import "dotenv/config";
import {createServer} from "node:http";
import {attachOrderSocket} from "./sockets/orderSocket.js";
import app from "./app.js";
import connectDB from "./config/database.js";

const PORT = process.env.PORT || 5000;

const startServer = async () => {
    if (!process.env.MONGODB_URI) {
        throw new Error("MONGODB_URI is missing");
    }

    if (
        !process.env.JWT_SECRET ||
        process.env.JWT_SECRET.length < 32
    ) {
        throw new Error("Invalid JWT_SECRET");
    }

    await connectDB();

    const server=createServer(app);
    attachOrderSocket(server);
    server.listen(PORT, () => {
        console.log("----------------------------");
        console.log("Restaurant Backend Started");
        console.log(`Port: ${PORT}`);
        console.log(`URL: http://localhost:${PORT}`);
        console.log("----------------------------");
    });
};

startServer().catch((error) => {
    console.error(error.message);
    process.exit(1);
});