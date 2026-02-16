const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const { v4: uuidv4 } = require("uuid");
const http = require("http");
const { Server } = require("socket.io");

const Poll = require("./models/Poll");

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: "*",
  },
});

app.use(cors());
app.use(express.json());

/* =========================
   MongoDB Connection
========================= */
mongoose
  .connect("mongodb://127.0.0.1:27017/polls")
  .then(() => console.log("MongoDB Connected"))
  .catch((err) => console.log("MongoDB Error:", err));

/* =========================
   Create Poll API
========================= */
app.post("/create", async (req, res) => {
  try {
    const { question, options, expiry } = req.body;

    if (!question || !options || options.length < 2) {
      return res.status(400).json({
        message: "Invalid poll data",
      });
    }

    const poll = new Poll({
      pollId: uuidv4(),
      question,
      options: options.map((opt) => ({
        text: opt,
      })),
      expiry: expiry ? new Date(expiry) : null,
      voters: [],
    });

    await poll.save();

    res.json({
      link: `http://localhost:5173/poll/${poll.pollId}`,
    });
  } catch (error) {
    console.log("Create Error:", error);
    res.status(500).json({ message: "Error creating poll" });
  }
});

/* =========================
   Get Poll API
========================= */
app.get("/poll/:id", async (req, res) => {
  try {
    const poll = await Poll.findOne({ pollId: req.params.id });

    if (!poll) {
      return res.status(404).json({
        message: "Poll not found",
      });
    }

    res.json(poll);
  } catch (error) {
    console.log("Fetch Error:", error);
    res.status(500).json({ message: "Error fetching poll" });
  }
});

/* =========================
   Socket.IO Real-Time Logic
========================= */
io.on("connection", (socket) => {
  console.log("User connected:", socket.id);

  socket.on("joinPoll", (pollId) => {
    socket.join(pollId);
  });

  socket.on("vote", async ({ pollId, optionIndex, voterId }) => {
    try {
      const poll = await Poll.findOne({ pollId });
      if (!poll) return;

      // 🔒 Expiry Check
      if (poll.expiry && new Date() > poll.expiry) {
        return;
      }

      // 🔒 Anti-Abuse: One vote per device
      if (poll.voters.includes(voterId)) {
        return;
      }

      // Validate option index
      if (optionIndex < 0 || optionIndex >= poll.options.length) {
        return;
      }

      poll.options[optionIndex].votes += 1;
      poll.voters.push(voterId);

      await poll.save();

      // Emit updated results to all users in that room
      io.to(pollId).emit("updateResults", poll.options);
    } catch (error) {
      console.log("Vote Error:", error);
    }
  });

  socket.on("disconnect", () => {
    console.log("User disconnected:", socket.id);
  });
});

/* =========================
   Start Server
========================= */
server.listen(5000, () => {
  console.log("Server running on port 5000");
});
