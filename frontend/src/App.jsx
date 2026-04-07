import { Routes, Route, Navigate } from "react-router-dom";
import { useAuth } from "./context/AuthContext";

import Auth from "./components/Auth";
import RoomOptions from "./components/RoomOptions";
import EditorPage from "./components/Editor";
import EditorPageWrapper from "./components/EditorPageWrapper";

function App() {
  const { user } = useAuth();

  return (
    <Routes>
      {/* Auth */}
      <Route
        path="/auth"
        element={!user ? <Auth /> : <Navigate to="/lobby" />}
      />

      {/* Lobby */}
      <Route
        path="/lobby"
        element={user ? <RoomOptions username={user.username} /> : <Navigate to="/auth" />}
      />

      {/* Editor */}
      <Route
        path="/room/:roomId"
        element={user ? <EditorPageWrapper /> : <Navigate to="/auth" />}
      />

      {/* Default */}
      <Route path="*" element={<Navigate to="/auth" />} />
    </Routes>
  );
}

export default App;