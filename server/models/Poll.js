const mongoose = require("mongoose");

const PollSchema = new mongoose.Schema({
  pollId: {
    type: String,
    required: true,
    unique: true,
  },

  question: {
    type: String,
    required: true,
  },

  options: [
    {
      text: {
        type: String,
        required: true,
      },
      votes: {
        type: Number,
        default: 0,
      },
    },
  ],

  voters: [
    {
      type: String,
    },
  ],

  expiry: {
    type: Date,
    default: null,
  },

  createdAt: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.model("Poll", PollSchema);
