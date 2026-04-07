import { useParams } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import EditorPage from "./Editor";

function EditorPageWrapper() {
  const { roomId } = useParams();
  const { user } = useAuth();

  return <EditorPage username={user.username} roomId={roomId} />;
}

export default EditorPageWrapper;