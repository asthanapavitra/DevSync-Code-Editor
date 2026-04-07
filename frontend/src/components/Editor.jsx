import { useEffect, useState } from "react";
import Editor from "@monaco-editor/react";
import { io } from "socket.io-client";
import Navbar from "./Navbar";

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
    <div className="h-screen flex flex-col">

    {/* 🔥 NAVBAR */}
    <Navbar roomId={roomId} users={users} />

    {/* MAIN AREA */}
    <div className="flex flex-1">

      {/* Sidebar (we improve later) */}
      <div className="w-56 bg-slate-800 text-green-400 p-3">
        <h3 className="mb-2">📁 Files</h3>
        <p className="text-sm text-gray-400">Coming soon...</p>

        <button
          onClick={copyLink}
          className="mt-4 bg-green-500 px-3 py-1 rounded hover:bg-green-400 text-black"
        >
          Copy Invite
        </button>
      </div>

      {/* Editor */}
      <div className="flex-1">
        <Editor
          height="100%"
          defaultLanguage="javascript"
          value={code}
          onChange={handleChange}
        />
      </div>

    </div>
  </div>
  );
}

export default EditorPage;
