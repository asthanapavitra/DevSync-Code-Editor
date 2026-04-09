import React from "react";

function JoinRoom({ username, setUsername, roomId, setRoomId, setJoined }) {

  const handleJoin = () => {
    if (!username || !roomId) return;
    setJoined(true);
  };

  const handleCreateRoom = async () => {
    const res = await fetch(`${import.meta.env.VITE_SERVER_URI}/api/room/create`, {
      method: "POST",
    });

    const data = await res.json();

    setRoomId(data.roomId);
    setJoined(true);
  };

  return (
    <div style={{ padding: "50px" }}>
      <h2>Join or Create Room</h2>

      <input
        placeholder="Username"
        value={username}
        onChange={(e) => setUsername(e.target.value)}
      />
      <br /><br />

      <input
        placeholder="Room ID"
        value={roomId}
        onChange={(e) => setRoomId(e.target.value)}
      />
      <br /><br />

      <button onClick={handleJoin}>Join Room</button>

      <br /><br />

      <button onClick={handleCreateRoom}>Create Room</button>
    </div>
  );
}

export default JoinRoom;