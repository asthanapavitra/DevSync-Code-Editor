import { useState, useEffect } from "react";
import RoomOptions from "./components/RoomOptions";
import EditorPage from "./components/Editor";
import Auth from "./components/Auth";
import { useAuth } from "./context/AuthContext";
function App() {
  const [roomId, setRoomId] = useState("");
  const [step, setStep] = useState("login"); 
  // login → options → editor
 const { user } = useAuth();
console.log(user)
  // check URL for room
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const roomFromUrl = params.get("room");

    if (roomFromUrl) {
      setRoomId(roomFromUrl);
      setStep("options"); // go to options first
    }
  }, []);

  if (!user) {
    return <Auth />;
  }

  if (step === "editor") {
     return <EditorPage username={user.username} roomId={roomId} />;
  
  }
  return (
      <RoomOptions
        username={user.username}
        roomId={roomId}
        setRoomId={setRoomId}
        setStep={setStep}
      />
    );
 
}

export default App;