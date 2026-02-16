import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import axios from "axios";
import { io } from "socket.io-client";
import "./PollRoom.css";

const socket = io("http://localhost:5000");

function PollRoom() {
  const { id } = useParams();

  const [poll, setPoll] = useState(null);
  const [alreadyVoted, setAlreadyVoted] = useState(false);
  const [expiryDate, setExpiryDate] = useState(null);
  const [timeLeft, setTimeLeft] = useState(null);
  const [isExpired, setIsExpired] = useState(false);

  /* =========================
     Fetch Poll
  ========================= */
  useEffect(() => {
    axios.get(`http://localhost:5000/poll/${id}`).then((res) => {
      setPoll(res.data);

      const voterId = localStorage.getItem("voterId");
      if (voterId && res.data.voters.includes(voterId)) {
        setAlreadyVoted(true);
      }

      if (res.data.expiry) {
        setExpiryDate(new Date(res.data.expiry));
      }
    });

    socket.emit("joinPoll", id);

    socket.on("updateResults", (options) => {
      setPoll((prev) => ({ ...prev, options }));
    });

    return () => {
      socket.off("updateResults");
    };
  }, [id]);

  /* =========================
     Countdown Timer Effect
  ========================= */
  useEffect(() => {
    if (!expiryDate) return;

    const interval = setInterval(() => {
      const now = new Date();
      const diff = expiryDate - now;

      if (diff <= 0) {
        clearInterval(interval);
        setIsExpired(true);
        setTimeLeft({ value: "00:00:00", remaining: 0 });
        return;
      }

      const hours = Math.floor(diff / (1000 * 60 * 60));
      const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
      const seconds = Math.floor((diff % (1000 * 60)) / 1000);

      const formatted =
        `${String(hours).padStart(2, "0")}:` +
        `${String(minutes).padStart(2, "0")}:` +
        `${String(seconds).padStart(2, "0")}`;

      setTimeLeft({
        value: formatted,
        remaining: diff,
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [expiryDate]);

  /* =========================
     Vote Function
  ========================= */
  const vote = (index) => {
    if (alreadyVoted || isExpired) return;

    let voterId = localStorage.getItem("voterId");

    if (!voterId) {
      voterId = crypto.randomUUID();
      localStorage.setItem("voterId", voterId);
    }

    socket.emit("vote", {
      pollId: id,
      optionIndex: index,
      voterId,
    });

    setAlreadyVoted(true);
  };

  const sharePoll = () => {
    navigator.clipboard.writeText(window.location.href);
    alert("Link copied!");
  };

  if (!poll) return <p>Loading...</p>;

  const totalVotes = poll.options.reduce((sum, opt) => sum + opt.votes, 0);

  return (
    <div className="page">
      <div className="header">
        <h1>✨ Poll Rooms</h1>
      </div>

      <div className="card">
        <h2>{poll.question}</h2>
        <p className="vote-count">{totalVotes} votes</p>

        {/* Countdown Display */}
        {expiryDate && !isExpired && timeLeft && (
          <p
            className={`countdown ${
              timeLeft.remaining < 60000
                ? "danger"
                : timeLeft.remaining < 300000
                  ? "warning"
                  : "normal"
            }`}
          >
            ⏳ Ends in: {timeLeft.value}
          </p>
        )}

        {isExpired && <p className="expired">🔒 Poll Closed</p>}

        {alreadyVoted && !isExpired && (
          <p className="already-voted">You voted ✅</p>
        )}

        {poll.options.map((opt, index) => {
          const percentage =
            totalVotes === 0 ? 0 : Math.round((opt.votes / totalVotes) * 100);

          return (
            <div
              key={index}
              className={`option-container ${
                alreadyVoted || isExpired ? "disabled" : ""
              }`}
              onClick={() => vote(index)}
            >
              <div className="option-text">
                {opt.text}
                <span>{percentage}%</span>
              </div>

              <div className="progress-bar">
                <div
                  className="progress-fill"
                  style={{ width: `${percentage}%` }}
                ></div>
              </div>
            </div>
          );
        })}

        <button className="share-btn" onClick={sharePoll}>
          🔗 Share Poll
        </button>
      </div>
    </div>
  );
}

export default PollRoom;
