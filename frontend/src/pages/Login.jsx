import { useState } from "react";
import API from "../services/api";

const getApiErrorMessage = (err) => {
  const data = err?.response?.data;
  if (!data) return "Unable to reach server. Please try again.";
  if (typeof data === "string") return data;
  if (data.error) return data.error;

  if (typeof data === "object") {
    const firstKey = Object.keys(data)[0];
    const value = data[firstKey];
    if (Array.isArray(value) && value.length) return String(value[0]);
    if (value) return String(value);
  }
  return "Something went wrong";
};

export default function Login({ onLogin }) {
  const [mode,     setMode]     = useState("login");
  const [username, setUsername] = useState("");
  const [email,    setEmail]    = useState("");
  const [password, setPassword] = useState("");
  const [error,    setError]    = useState("");
  const [loading,  setLoading]  = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true); setError("");
    try {
      const url  = mode === "login" ? "/api/login/" : "/api/register/";
      const body = mode === "login"
        ? { username, password }
        : { username, email, password };
      const res  = await API.post(url, body);
      localStorage.setItem("access",   res.data.access);
      localStorage.setItem("refresh",  res.data.refresh);
      localStorage.setItem("username", username);
      onLogin();
    } catch (err) {
      setError(getApiErrorMessage(err));
    }
    setLoading(false);
  };

  const inp = {
    width:"100%", padding:"10px 14px", borderRadius:8,
    border:"0.5px solid #ddd", fontSize:14, marginBottom:12,
    outline:"none", background:"#fafafa", boxSizing:"border-box"
  };

  return (
    <div style={{ minHeight:"100vh", display:"flex", alignItems:"center",
                  justifyContent:"center", background:"#f5f5f5" }}>
      <div style={{ background:"white", borderRadius:16, padding:"32px 36px",
                    width:360, border:"0.5px solid #eee" }}>
        <h1 style={{ fontSize:22, fontWeight:500, marginBottom:6 }}>AI Content Generator</h1>
        <p style={{ fontSize:13, color:"#888", marginBottom:24 }}>
          {mode === "login" ? "Sign in to your account" : "Create a new account"}
        </p>
        <form onSubmit={handleSubmit}>
          <input style={inp} placeholder="Username"
            value={username} onChange={e => setUsername(e.target.value)} required />
          {mode === "register" && (
            <input style={inp} placeholder="Email" type="email"
              value={email} onChange={e => setEmail(e.target.value)} required />
          )}
          <input style={inp} placeholder="Password" type="password"
            value={password} onChange={e => setPassword(e.target.value)} required />
          {error && <p style={{ color:"#E24B4A", fontSize:13, marginBottom:10 }}>{error}</p>}
          <button type="submit" disabled={loading} style={{
            width:"100%", padding:11, borderRadius:8, border:"none",
            background:"#185FA5", color:"white", fontSize:14,
            fontWeight:500, cursor:"pointer"
          }}>
            {loading ? "Please wait..." : mode === "login" ? "Sign in" : "Register"}
          </button>
        </form>
        <p style={{ textAlign:"center", fontSize:13, marginTop:16, color:"#888" }}>
          {mode === "login" ? "No account? " : "Already have one? "}
          <span onClick={() => setMode(mode === "login" ? "register" : "login")}
            style={{ color:"#185FA5", cursor:"pointer", fontWeight:500 }}>
            {mode === "login" ? "Register" : "Sign in"}
          </span>
        </p>
      </div>
    </div>
  );
}
