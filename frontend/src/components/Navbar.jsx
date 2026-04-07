import React from "react";

const colors = [
  "bg-red-500",
  "bg-blue-500",
  "bg-green-500",
  "bg-yellow-500",
  "bg-purple-500",
  "bg-pink-500",
];

function Navbar({ roomId, users }) {
  return (
    <div className="flex items-center justify-between px-6 py-3 bg-slate-900 border-b border-green-500 shadow-lg">

      {/* Left: Logo */}
      <div className="text-green-400 text-xl font-bold tracking-wider">
        ⚡ DevSync
      </div>

      {/* Center: Room ID */}
      <div className="text-green-300 font-mono">
        Room: <span className="text-white">{roomId}</span>
      </div>

      {/* Right: Users */}
      <div className="flex items-center gap-2">
        {users.map((user, i) => (
          <div
            key={i}
            className={`w-8 h-8 flex items-center justify-center rounded-md text-white font-bold ${
              colors[i % colors.length]
            }`}
            title={user.username}
          >
            {user.username[0].toUpperCase()}
          </div>
        ))}
      </div>
    </div>
  );
}

export default Navbar;