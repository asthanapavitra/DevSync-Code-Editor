import { useEffect, useState } from "react";
import Editor from "@monaco-editor/react";
import { io } from "socket.io-client";
import Navbar from "./Navbar";

const socket = io(`${import.meta.env.VITE_SERVER_URI}`);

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

  const [expandedFolders, setExpandedFolders] = useState({});

  const toggleFolder = (path) => {
    setExpandedFolders(prev => ({
      ...prev,
      [path]: !prev[path],
    }));
  };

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

    socket.on("roomUsers", setUsers);
    socket.on("updateFiles", setFiles);
    socket.on("updateActiveFile", setActiveFile);

    socket.on("initState", (state) => {
      if (state.files) setFiles(state.files);
      if (state.activeFile) setActiveFile(state.activeFile);
    });

    return () => {
      socket.off("roomUsers");
      socket.off("updateFiles");
      socket.off("updateActiveFile");
      socket.off("initState");
    };
  }, []);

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
    socket.emit("syncFiles", { roomId, files: updatedFiles });
  };

  // 🔥 UPDATED: add file inside folder
  const addFileToFolder = (nodes, folderName, fileName) => {
    return nodes.map(node => {
      if (node.type === "folder" && node.name === folderName) {
        return {
          ...node,
          children: [
            ...node.children,
            { name: fileName, type: "file", content: "" }
          ]
        };
      }

      if (node.type === "folder") {
        return {
          ...node,
          children: addFileToFolder(node.children, folderName, fileName)
        };
      }

      return node;
    });
  };

  // 🔥 NEW: add folder inside folder
  const addFolderToFolder = (nodes, folderName, newFolderName) => {
    return nodes.map(node => {
      if (node.type === "folder" && node.name === folderName) {
        return {
          ...node,
          children: [
            ...node.children,
            {
              name: newFolderName,
              type: "folder",
              children: [],
            },
          ],
        };
      }

      if (node.type === "folder") {
        return {
          ...node,
          children: addFolderToFolder(node.children, folderName, newFolderName)
        };
      }

      return node;
    });
  };

  // 🔥 UPDATED: render tree with full controls
  const renderTree = (nodes, path = "") => {
    return nodes.map((node) => {
      const currentPath = path + "/" + node.name;

      if (node.type === "folder") {
        const isOpen = expandedFolders[currentPath];

        return (
          <div key={currentPath} className="ml-2">

            <div
              className="flex justify-between cursor-pointer font-bold"
              onClick={() => toggleFolder(currentPath)}
            >
              <span>📁 {node.name}</span>
              <span>{isOpen ? "▼" : "▶"}</span>
            </div>

            {isOpen && (
              <div className="ml-4">

                {renderTree(node.children, currentPath)}

                {/* 🔥 UPDATED: BOTH options */}
                <div className="flex gap-2 mt-1">

                  <button
                    className="text-xs text-blue-400"
                    onClick={() => {
                      const fileName = prompt("File name?");
                      if (!fileName) return;

                      const updated = addFileToFolder(files, node.name, fileName);

                      setFiles(updated);
                      socket.emit("syncFiles", { roomId, files: updated });
                    }}
                  >
                    + File
                  </button>

                  <button
                    className="text-xs text-purple-400"
                    onClick={() => {
                      const folderName = prompt("Folder name?");
                      if (!folderName) return;

                      const updated = addFolderToFolder(files, node.name, folderName);

                      setFiles(updated);
                      socket.emit("syncFiles", { roomId, files: updated });
                    }}
                  >
                    + Folder
                  </button>

                </div>

              </div>
            )}
          </div>
        );
      }

      return (
        <div
          key={currentPath}
          onClick={() => {
            setActiveFile(node.name);
            socket.emit("syncActiveFile", { roomId, activeFile: node.name });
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

        <div className="w-64 bg-slate-800 text-green-400 p-3 flex flex-col">

          {/* 🔥 NEW: global buttons */}
          <div className="flex gap-2 mb-2">
            <button
              onClick={() => {
                const name = prompt("File name?");
                if (!name) return;

                const updated = [...files, { name, type: "file", content: "" }];
                setFiles(updated);
                socket.emit("syncFiles", { roomId, files: updated });
              }}
              className="text-xs text-green-400"
            >
              + File
            </button>

            <button
              onClick={() => {
                const name = prompt("Folder name?");
                if (!name) return;

                const updated = [...files, { name, type: "folder", children: [] }];
                setFiles(updated);
                socket.emit("syncFiles", { roomId, files: updated });
              }}
              className="text-xs text-blue-400"
            >
              + Folder
            </button>
          </div>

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