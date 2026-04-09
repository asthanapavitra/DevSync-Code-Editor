import { useEffect, useState } from "react";
import Editor from "@monaco-editor/react";
import { io } from "socket.io-client";
import Navbar from "./Navbar";

const socket = io("http://localhost:5000");

function EditorPage({ username, roomId }) {

  
  const [files, setFiles] = useState([
    {
      name: "src",
      type: "folder",
      children: [],
    },
  ]);

  const [activeFile, setActiveFile] = useState(null);

  const [users, setUsers] = useState([]);

  // 🔥 NEW: helper to find file recursively
  const findFile = (nodes, filename) => {
    for (let node of nodes) {
      if (node.type === "file" && node.name === filename) return node;
      if (node.type === "folder") {
        const found = findFile(node.children, filename);
        if (found) return found;
      }
    }
    return null;
  };

  const currentFile = findFile(files, activeFile);

  const shareLink = `${window.location.origin}?room=${roomId}`;

  const copyLink = () => {
    navigator.clipboard.writeText(shareLink);
    alert("Link copied!");
  };

  useEffect(() => {
    socket.emit("joinRoom", { roomId, username });

    const handleRoomUsers = (roomUsers) => {
      setUsers(roomUsers);
    };

    // 🔥 UPDATED: file sync
    const handleFilesUpdate = (newFiles) => {
      setFiles(newFiles);
    };

    const handleActiveFileUpdate = (file) => {
      setActiveFile(file);
    };

    socket.on("roomUsers", handleRoomUsers);
    socket.on("updateFiles", handleFilesUpdate);
    socket.on("updateActiveFile", handleActiveFileUpdate);

    return () => {
      socket.off("roomUsers", handleRoomUsers);
      socket.off("updateFiles", handleFilesUpdate);
      socket.off("updateActiveFile", handleActiveFileUpdate);
    };
  }, []);

  // 🔥 UPDATED: recursive file update
  const updateFileContent = (nodes, filename, value) => {
    return nodes.map((node) => {
      if (node.type === "file" && node.name === filename) {
        return { ...node, content: value };
      }
      if (node.type === "folder") {
        return {
          ...node,
          children: updateFileContent(node.children, filename, value),
        };
      }
      return node;
    });
  };

  const handleChange = (value) => {
    const updatedFiles = updateFileContent(files, activeFile, value);

    setFiles(updatedFiles);

    socket.emit("syncFiles", {
      roomId,
      files: updatedFiles,
    });
  };

  // 🔥 UPDATED: create file at root
  const createFile = () => {
    const name = prompt("Enter file name");
    if (!name) return;

    const newFile = {
      name,
      type: "file",
      content: "",
    };

    const updatedFiles = [...files, newFile];

    setFiles(updatedFiles);
    setActiveFile(name);

    socket.emit("syncFiles", { roomId, files: updatedFiles });
    socket.emit("syncActiveFile", { roomId, activeFile: name });
  };

  // 🔥 NEW: create folder
  const createFolder = () => {
    const name = prompt("Enter folder name");
    if (!name) return;

    const newFolder = {
      name,
      type: "folder",
      children: [],
    };

    const updatedFiles = [...files, newFolder];

    setFiles(updatedFiles);

    socket.emit("syncFiles", { roomId, files: updatedFiles });
  };

  // 🔥 NEW: recursive tree renderer
  const renderTree = (nodes) => {
    return nodes.map((node, index) => {
      if (node.type === "folder") {
        return (
          <div key={index} className="ml-2">
            <div className="font-bold">📁 {node.name}</div>
            <div className="ml-4">
              {renderTree(node.children)}
            </div>
          </div>
        );
      }

      return (
        <div
          key={index}
          onClick={() => {
            setActiveFile(node.name);

            socket.emit("syncActiveFile", {
              roomId,
              activeFile: node.name,
            });
          }}
          className={`cursor-pointer p-1 ${
            activeFile === node.name
              ? "bg-green-700"
              : "hover:bg-slate-700"
          }`}
        >
          📄 {node.name}
        </div>
      );
    });
  };

  // 🔥 SAME: language detection
  const getLanguage = (filename) => {
    if (!filename) return "javascript";
    if (filename.endsWith(".js")) return "javascript";
    if (filename.endsWith(".py")) return "python";
    if (filename.endsWith(".cpp")) return "cpp";
    if (filename.endsWith(".java")) return "java";
    return "javascript";
  };

  return (
    <div className="h-screen flex flex-col">
      
      <Navbar roomId={roomId} users={users} />

      <div className="flex flex-1">

        {/* 🔥 UPDATED SIDEBAR */}
        <div className="w-64 bg-slate-800 text-green-400 p-3 flex flex-col">

          {/* 🔥 NEW buttons */}
          <div className="flex justify-between mb-3">
            <button
              onClick={createFile}
              className="bg-green-500 px-2 py-1 text-black rounded"
            >
              + File
            </button>

            <button
              onClick={createFolder}
              className="bg-blue-500 px-2 py-1 text-black rounded"
            >
              + Folder
            </button>
          </div>

          {/* 🔥 UPDATED tree */}
          <div className="flex-1 overflow-y-auto">
            {renderTree(files)}
          </div>

          <button
            onClick={copyLink}
            className="mt-3 bg-green-500 px-3 py-1 rounded text-black"
          >
            Copy Invite
          </button>
        </div>

        {/* 🔥 UPDATED EDITOR */}
        <div className="flex-1">
          <Editor
            height="100%"
            language={getLanguage(activeFile)}
            value={currentFile?.content || ""}
            onChange={handleChange}
          />
        </div>

      </div>
    </div>
  );
}

export default EditorPage;
