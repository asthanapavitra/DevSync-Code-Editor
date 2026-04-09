import { useState } from "react";
import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";
function Auth() {
  const navigate = useNavigate();
  const [isSignup, setIsSignup] = useState(false);

  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const { login } = useAuth();
  const handleSubmit = async () => {
    const url = isSignup
      ? `${import.meta.env.VITE_SERVER_URI}/api/auth/signup`
      : `${import.meta.env.VITE_SERVER_URI}/api/auth/login`;

    const body = isSignup ? { username, email, password } : { email, password };

    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });

    const data = await res.json();

    if (res.ok) {
      if (!isSignup) {
        localStorage.setItem("token", data.token);
      }

      login(data.user, data.token);
      navigate("/lobby");
    } else {
      alert(data.message || "Error");
    }
  };

  return (
    <div className="h-screen flex items-center justify-center bg-slate-900">
      <div className="bg-slate-800 p-8 rounded-2xl shadow-lg w-80 border border-green-500">
        <h2 className="text-2xl font-bold text-green-400 mb-6 text-center">
          {isSignup ? "Create Player" : "Enter the Arena"}
        </h2>

        {isSignup && (
          <input
            className="w-full p-2 mb-3 bg-black text-green-400 border border-green-500 rounded"
            placeholder="Username"
            onChange={(e) => setUsername(e.target.value)}
          />
        )}

        <input
          className="w-full p-2 mb-3 bg-black text-green-400 border border-green-500 rounded"
          placeholder="Email"
          onChange={(e) => setEmail(e.target.value)}
        />

        <input
          type="password"
          className="w-full p-2 mb-4 bg-black text-green-400 border border-green-500 rounded"
          placeholder="Password"
          onChange={(e) => setPassword(e.target.value)}
        />

        <button
          onClick={handleSubmit}
          className="w-full bg-green-500 hover:bg-green-400 text-black py-2 rounded font-bold transition"
        >
          {isSignup ? "Sign Up" : "Login"}
        </button>

        <p
          className="mt-4 text-center text-green-300 cursor-pointer"
          onClick={() => setIsSignup(!isSignup)}
        >
          {isSignup ? "Already a player? Login" : "New player? Sign up"}
        </p>
      </div>
    </div>
  );
}

export default Auth;
