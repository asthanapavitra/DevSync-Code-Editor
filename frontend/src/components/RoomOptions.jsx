import React, { useState } from "react";

function RoomOptions({ username,  setRoomId, setStep }) {
  const [input, setInput] = useState("");

  const handleCreateRoom = async () => {
    const res = await fetch("http://localhost:5000/api/room/create", {
      method: "POST",
    });

    const data = await res.json();

    setRoomId(data.roomId);
    setStep("editor");
  };

  const handleJoin = () => {
    if (!input) return;

    // if link pasted
    if (input.includes("?room=")) {
      const url = new URL(input);
      const room = url.searchParams.get("room");
      setRoomId(room);
    } else {
      setRoomId(input);
    }

    setStep("editor");
  };

  return (
    <div style={{ padding: "50px" }}>
      <h2>Welcome, {username}</h2>

      <button onClick={handleCreateRoom}>Create Room</button>

      <hr />

      <h3>Join Room</h3>

      <input
        placeholder="Enter Room ID or Paste Link"
        value={input}
        onChange={(e) => setInput(e.target.value)}
      />

      <br /><br />

      <button onClick={handleJoin}>Join Room</button>
    </div>
  );
}

export default RoomOptions;