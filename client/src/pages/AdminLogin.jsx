import {request,saveDemoSession} from "../lib/api.js";
import { useState } from "react";
import { useNavigate } from "react-router-dom";

function AdminLogin() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy,setBusy]=useState(false);
  const navigate = useNavigate();

  const handleSubmit = (e) => {
    e.preventDefault();
    if(busy)return;
    setError("");setBusy(true);
    request("/admin/login",{method:"POST",body:{username,password}})
      .then(data=>{saveDemoSession(data);navigate("/admin");})
      .catch(e=>setError(e.status===429?e.message:"Invalid username or password, or login is unavailable."))
      .finally(()=>setBusy(false));
  };

  return (
    <div className="admin-login-page">
      <h1>Admin Login</h1>
      <form onSubmit={handleSubmit} className="admin-form">
        <input
          type="text"
          placeholder="Username"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          required
        />
        <input
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />
        <button type="submit" disabled={busy}>{busy?"Signing in…":"Log In"}</button>
      </form>
      {error && <p className="admin-error">{error}</p>}
    </div>
  );
}

export default AdminLogin;