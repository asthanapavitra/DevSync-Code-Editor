import { useState } from "react";
import { useAuth } from "../context/AuthContext";
function Auth({ setStep }) {
  const [isSignup, setIsSignup] = useState(false);

  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const { login } = useAuth();
  const handleSubmit = async () => {
    const url = isSignup
      ? "http://localhost:5000/api/auth/signup"
      : "http://localhost:5000/api/auth/login";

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
      
      login(
        data.user,
        data.token
      );
    
    } else {
      alert(data.message || "Error");
    }
  };

  return (
    <div style={{ padding: "50px" }}>
      <h2>{isSignup ? "Sign Up" : "Login"}</h2>

      {isSignup && (
        <>
          <input
            placeholder="Username"
            onChange={(e) => setUsername(e.target.value)}
          />
          <br />
          <br />
        </>
      )}

      <input placeholder="Email" onChange={(e) => setEmail(e.target.value)} />
      <br />
      <br />

      <input
        type="password"
        placeholder="Password"
        onChange={(e) => setPassword(e.target.value)}
      />
      <br />
      <br />

      <button onClick={handleSubmit}>{isSignup ? "Sign Up" : "Login"}</button>

      <br />
      <br />

      <p onClick={() => setIsSignup(!isSignup)} style={{ cursor: "pointer" }}>
        {isSignup ? "Already have an account? Login" : "New user? Sign Up"}
      </p>
    </div>
  );
}

export default Auth;
