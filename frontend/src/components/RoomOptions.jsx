import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";


function RoomOptions() {
  const {user}=useAuth();

  const [input, setInput] = useState("");
  const navigate = useNavigate();


  const handleCreateRoom = async () => {
    const res = await fetch(`${import.meta.env.VITE_SERVER_URI}/api/room/create`, {
      method: "POST",
    });

    const data = await res.json();
    navigate(`/room/${data.roomId}`);
  };

  const handleJoin = () => {
    if (!input) return;

    let room;

    if (input.includes("?room=")) {
      const url = new URL(input);
      room = url.searchParams.get("room");
    } else {
      room = input;
    }

    navigate(`/room/${room}`);
  };

  return (
    <div className="h-screen flex flex-col items-center justify-center bg-slate-900">
      <h2 className="text-green-400 text-2xl mb-6">Welcome {user.username}</h2>

      <button
        onClick={handleCreateRoom}
        className="bg-green-500 px-6 py-3 rounded mb-6 hover:bg-green-400"
      >
        🎮 Create Room
      </button>

      <input
        placeholder="Enter Room ID or Link"
        value={input}
        onChange={(e) => setInput(e.target.value)}
        className="p-2 bg-black border border-green-500 text-green-400 rounded"
      />

      <button
        onClick={handleJoin}
        className="mt-4 bg-blue-500 px-6 py-2 rounded hover:bg-blue-400"
      >
        Join Room
      </button>
    </div>
  );
}

export default RoomOptions;
