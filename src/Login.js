// src/Login.js
// import React, { useState } from "react";
// import { useNavigate, Link } from "react-router-dom";
// import "./Login.css";

// function Login() {
//   const [email, setEmail] = useState("");
//   const [password, setPassword] = useState("");
//   const [error, setError] = useState("");
//   const navigate = useNavigate();


//   const handleLogin = async (e) => {
//   e.preventDefault();

//   if (!email || !password) {
//     setError("Please fill in both fields.");
//     return;
//   }

//   try {
//     const response = await fetch("https://autotask-backend.onrender.com/login", {
//       method: "POST",
//       headers: { "Content-Type": "application/json" },
//       body: JSON.stringify({ email, password })
//     });

//     const data = await response.json();

//     if (response.ok) {
//       localStorage.setItem("token", data.token);
//       localStorage.setItem("user", JSON.stringify(data.user));
//       localStorage.setItem("loggedIn", "true");
//       navigate("/protected");
//     } else {
//       setError(data.message || "Invalid credentials");
//     }
//   } catch (err) {
//     setError("Server error. Please try again later.");
//   }
// };


//   return (
//     <div className="login-container">
//       <h2>Login to AutoTask</h2>
//       <form onSubmit={handleLogin} className="login-form">
//         <input
//           type="email"
//           placeholder="Email"
//           value={email}
//           onChange={(e) => setEmail(e.target.value)}
//         />
//         <input
//           type="password"
//           placeholder="Password"
//           value={password}
//           onChange={(e) => setPassword(e.target.value)}
//         />
//         {error && <p className="error">{error}</p>}
//         <button type="submit">Log In</button>
//         <Link to="/" className="back-home">← Back to Home</Link>
//       </form>
//     </div>
//   );
// }

// export default Login;

import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import "./Login.css";

function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();

    if (!email || !password) {
      setError("Please fill in both fields.");
      return;
    }

    setLoading(true); // Start loading

    try {
      const response = await fetch("https://autotask-backend.onrender.com/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password })
      });

      const data = await response.json();

      if (response.ok) {
         const userWithEmail = {
        ...data.user,
        email: email
        };  
        localStorage.setItem("token", data.token);
        localStorage.setItem("user", JSON.stringify(userWithEmail));
        localStorage.setItem("loggedIn", "true");
        navigate("/protected");
      } else {
        setError(data.message || "Invalid credentials");
      }
    } catch (err) {
      setError("Server error. Please try again later.");
    } finally {
      setLoading(false); // Stop loading
    }
  };

  return (
    <div className="login-container">
      {loading && (
        <div className="loading-overlay">
          <div className="spinner"></div>
          <p>Logging in...</p>
        </div>
      )}

      <h2>Login to AutoTask</h2>
      <form onSubmit={handleLogin} className="login-form">
        <input
          type="email"
          placeholder="Email"
          value={email}
          disabled={loading}
          onChange={(e) => setEmail(e.target.value)}
        />
        <input
          type="password"
          placeholder="Password"
          value={password}
          disabled={loading}
          onChange={(e) => setPassword(e.target.value)}
        />
        {error && <p className="error">{error}</p>}
        <button type="submit" disabled={loading}>
          {loading ? "Logging in..." : "Log In"}
        </button>
        <Link to="/" className="back-home">← Back to Home</Link>
      </form>
    </div>
  );
}

export default Login;
