import { useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import "./CreatePoll.css";

function CreatePoll() {
  const [question, setQuestion] = useState("");
  const [options, setOptions] = useState(["", ""]);
  const [expiry, setExpiry] = useState("");
  const navigate = useNavigate();

  const addOption = () => {
    setOptions([...options, ""]);
  };

  const removeOption = (index) => {
    if (options.length <= 2) {
      alert("At least 2 options required");
      return;
    }

    const newOptions = options.filter((_, i) => i !== index);
    setOptions(newOptions);
  };

  const handleOptionChange = (index, value) => {
    const newOptions = [...options];
    newOptions[index] = value;
    setOptions(newOptions);
  };

  const createPoll = async () => {
    if (!question || options.some((opt) => !opt.trim())) {
      alert("Please fill all fields");
      return;
    }

    try {
      const res = await axios.post("http://localhost:5000/create", {
        question,
        options,
        expiry,
      });

      const pollId = res.data.link.split("/").pop();
      navigate(`/poll/${pollId}`);
    } catch (error) {
      console.error(error);
      alert("Error creating poll");
    }
  };

  return (
    <div className="page">
      <div className="header">
        <h1>✨ Poll Rooms</h1>
        <p>Create a live poll and share it instantly</p>
      </div>

      <div className="card">
        <h2>Create a Poll</h2>

        <label>Your Question</label>
        <input
          className="input"
          placeholder="What should we have for lunch?"
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
        />

        <label>Options</label>

        {options.map((opt, index) => (
          <div className="option-row" key={index}>
            <div className="dot"></div>

            <input
              className="input"
              placeholder={`Option ${index + 1}`}
              value={opt}
              onChange={(e) => handleOptionChange(index, e.target.value)}
            />

            {/* ❌ Remove Button */}
            {options.length > 2 && (
              <button
                className="remove-btn"
                onClick={() => removeOption(index)}
              >
                ✕
              </button>
            )}
          </div>
        ))}

        <button className="add-btn" onClick={addOption}>
          + Add Option
        </button>

        <label>Expires At (optional)</label>
        <input
          type="datetime-local"
          className="input"
          value={expiry}
          onChange={(e) => setExpiry(e.target.value)}
        />

        <button className="create-btn" onClick={createPoll}>
          Create Poll →
        </button>
      </div>
    </div>
  );
}

export default CreatePoll;
