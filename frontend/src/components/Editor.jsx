import { useEffect, useState } from "react";
import Editor from "@monaco-editor/react";
import { io } from "socket.io-client";

const socket = io("http://localhost:5000");

function EditorPage({ username, roomId }) {
  const [code, setCode] = useState("");
  const [users, setUsers] = useState([]);

  const shareLink = `${window.location.origin}?room=${roomId}`;

  const copyLink = () => {
    navigator.clipboard.writeText(shareLink);
    alert("Link copied!");
  };

  useEffect(() => {
    socket.emit("joinRoom", { roomId, username });

    const handleCodeUpdate = (newCode) => {
      setCode(newCode);
    };

    const handleRoomUsers = (roomUsers) => {
      setUsers(roomUsers);
    };

    socket.on("codeUpdate", handleCodeUpdate);
    socket.on("roomUsers", handleRoomUsers);

    return () => {
      socket.off("codeUpdate", handleCodeUpdate);
      socket.off("roomUsers", handleRoomUsers);
    };
  }, []);

  const handleChange = (value) => {
    setCode(value);

    socket.emit("codeChange", {
      roomId,
      code: value,
    });
  };

  return (
    <div style={{ display: "flex", height: "100vh" }}>
      {/* Sidebar */}
      <div
        style={{
          width: "220px",
          background: "#111",
          color: "white",
          padding: "10px",
        }}
      >
        <h3>Room: {roomId}</h3>
        {/* <div>User: {username}</div> */}
        <h3>Users</h3>
        {users.map((user, i) => (
          <div key={i}>{user.username}</div>
        ))}

        <hr />

        <button onClick={copyLink}>Copy Invite Link</button>
      </div>

      {/* Editor */}
      <div style={{ flex: 1 }}>
        <Editor
          height="100%"
          defaultLanguage="javascript"
          value={code}
          onChange={handleChange}
        />
      </div>
    </div>
  );
}

export default EditorPage;
