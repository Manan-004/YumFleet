

import express from "express"
import http from "http"
import dotenv from "dotenv"
import { Server } from "socket.io"
import axios from "axios"

dotenv.config()
const app = express()
app.use(express.json())
const server = http.createServer(app)
const port = process.env.PORT || 5000

const io = new Server(server, {
    cors: {
        origin: process.env.NEXT_BASE_URL
    }
})

io.on("connection", (socket) => {

    socket.on("identity", async (userId) => {
        // FIX 1: Join a room named after the User ID.
        // This makes sure notifications reach the user even if they refresh.
        socket.join(userId);
        console.log(`User ${userId} joined room. Socket ID: ${socket.id}`);
        
        try {
            await axios.post(`${process.env.NEXT_BASE_URL}/api/socket/connect`, { userId, socketId: socket.id })
        } catch (error) {
            console.error("Error syncing identity to Next.js API");
        }
    })

    socket.on("update-location", async ({ userId, latitude, longitude }) => {
        const location = {
            type: "Point",
            coordinates: [longitude, latitude]
        }
        // FIX 2: Emit location immediately so the map is smooth
        io.emit("update-deliveryBoy-location", { userId, location })

        // Save to DB in background (don't make the user wait)
        axios.post(`${process.env.NEXT_BASE_URL}/api/socket/update-location`, { userId, location })
            .catch(err => console.error("Location update failed in DB"));
    })

    socket.on("join-room", (roomId) => {
        console.log("join room with", roomId)
        socket.join(roomId)
    })

    socket.on("send-message", async (message) => {
        console.log(message)
        // Send to others in the room immediately
        socket.to(message.roomId).emit("send-message", message);
        
        try {
            await axios.post(`${process.env.NEXT_BASE_URL}/api/chat/save`, message)
        } catch (error) {
            console.error("Message save failed");
        }
    })

    socket.on("disconnect", (reason) => {
        // This is normal when you close/refresh a Chrome tab!
        console.log("user disconnected:", socket.id, "| Reason:", reason)
    })
})

// FIX 3: Updated Notify route to use userId
app.post("/notify", (req, res) => {
    const { event, data, socketId, userId } = req.body
    
    if (userId) {
        // Best approach: Send to the user's permanent Room
        io.to(userId).emit(event, data)
    } else if (socketId) {
        // Fallback: Send to specific socket
        io.to(socketId).emit(event, data)
    } else {
        // Broadcast to everyone
        io.emit(event, data)
    }

    return res.status(200).json({ "success": true })
})

server.listen(port, () => {
    console.log("server started at", port)
})