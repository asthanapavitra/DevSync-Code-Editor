import { useState, useEffect } from "react";
import EditorPage from "./components/Editor";
import JoinRoom from "./components/JoinRoom";


function App() {
  const [username, setUsername] = useState("");
  const [roomId, setRoomId] = useState("");
  const [joined, setJoined] = useState(false);

  // Auto detect room from URL
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const roomFromUrl = params.get("room");

    if (roomFromUrl) {
      setRoomId(roomFromUrl);
    }
  }, []);

  if (!joined) {
    return (
      <JoinRoom
        username={username}
        setUsername={setUsername}
        roomId={roomId}
        setRoomId={setRoomId}
        setJoined={setJoined}
      />
    );
  }

  return <EditorPage username={username} roomId={roomId} />;
}

export default App;