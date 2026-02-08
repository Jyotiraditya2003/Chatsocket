import { uniqueNamesGenerator, colors, names } from "unique-names-generator";
import express from "express";
import http from "http";
import { Server } from "socket.io";

const app = express();
const server = http.createServer(app);


const io = new Server(server, {
  cors: {
    origin: "*",
    methods: ["GET", "POST"],
  },
});

const chatHistory = [];

// Listen for new web socket connections
io.on("connection", (socket) => {
  const username = getUniqueUsername();
  console.log(`${username} connected`);

  socket.emit("receive-message", {
    chatHistory: getAllMessages(),
    username,
  });

  // Listen for new messages from the client
  socket.on("post-message", (data) => {
    const { message } = data || { message: "" };
    console.log("Received message:", message);

    chatHistory.push({ username, message });


    io.emit("receive-message", {
      chatHistory: getAllMessages(),
    });
  });

  socket.on("disconnect", () => {
    console.log(`${username} disconnected`);
  });
});


app.use(express.static(process.cwd() + "/frontend"));

app.get("/", (req, res) => {
  res.sendFile(process.cwd() + "/frontend/index.html");
});


const PORT = process.env.PORT || 3000;

server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});


function getAllMessages() {
  return Array.from(chatHistory).reverse();
}

function getUniqueUsername() {
  return uniqueNamesGenerator({
    dictionaries: [names, colors],
    length: 2,
    style: "capital",
    separator: " ",
  });
}

