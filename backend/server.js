const express = require("express");
const dotenv = require("dotenv");
const cors = require("cors");
const connectDB = require("./config/db");
const authRoutes = require("./routes/authRoutes");
const userRoutes = require("./routes/userRoutes");
const roomRoutes = require("./routes/roomRoutes");
const http = require("http");
const { Server } = require("socket.io");

dotenv.config();

const app = express();

app.use(cors());
app.use(express.json());

connectDB();

app.get("/", (req, res) => {
  res.send("DevSync API is running...");
});

app.use("/api/auth", authRoutes);
app.use("/api/user", userRoutes);
app.use("/api/room", roomRoutes);
const server = http.createServer(app);

// Socket.io setup
const io = new Server(server, {
  cors: {
    origin: "*",
  },
});

// Socket connection
const rooms = require("./utils/roomStore");
const users = {}; // store users per room
const roomState = {};

io.on("connection", (socket) => {
  console.log("User connected:", socket.id);

  socket.on("joinRoom", ({ roomId, username }) => {
    socket.join(roomId);

    // 🔥 prevent duplicate user entries
    users[socket.id] = { username, roomId };

    // 🔥 get unique users
    const roomUsers = Object.values(users).filter(
      (user, index, self) =>
        user.roomId === roomId &&
        index === self.findIndex((u) => u.username === user.username),
    );
    // send updated user list
    io.to(roomId).emit("roomUsers", roomUsers);

    console.log(`${username} joined room ${roomId}`);
  });

  socket.on("codeChange", ({ roomId, code }) => {
    socket.to(roomId).emit("codeUpdate", code);
  });

  //  FILE SYNC
  socket.on("syncFiles", ({ roomId, files }) => {
    // 🔥 SAVE STATE
    roomState[roomId] = {
      ...roomState[roomId],
      files,
    };

    socket.to(roomId).emit("updateFiles", files);
  });
  //  ACTIVE FILE SYNC
  socket.on("syncActiveFile", ({ roomId, activeFile }) => {
    roomState[roomId] = {
      ...roomState[roomId],
      activeFile,
    };

    socket.to(roomId).emit("updateActiveFile", activeFile);
  });

  socket.on("disconnect", () => {
    const user = users[socket.id];

    if (user) {
      const { roomId } = user;

      delete users[socket.id];

      const roomUsers = Object.values(users).filter((u) => u.roomId === roomId);
      if (roomUsers.length === 0) {
        rooms.delete(roomId); // remove empty room
      }
      io.to(roomId).emit("roomUsers", roomUsers);
    }

    console.log("User disconnected:", socket.id);
  });
});

const PORT = process.env.PORT || 5000;

server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
