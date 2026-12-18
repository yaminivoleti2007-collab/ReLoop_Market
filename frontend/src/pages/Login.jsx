
import { useState } from "react";
import { ShieldCheck, Leaf, LogIn } from "lucide-react";
import api from "../api";

function Login({ onLogin }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [selectedRole, setSelectedRole] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");

    if (!email.trim() || !password || !selectedRole) {
      setError("Please enter all details and select your role.");
      return;
    }

    setLoading(true);

    try {
      const response = await api.post("/auth/login", {
        email: email.trim(),
        password
      });

      const data = response.data;

      const actualRole = (data.role || "").toUpperCase();
      const expectedRole = selectedRole.toUpperCase();

      if (actualRole !== expectedRole) {
        setError(
          `This account belongs to ${actualRole || "an unknown role"}. Please select the correct role.`
        );
        return;
      }

      if (!data.token || !data.userId || !actualRole) {
        setError("Invalid login response from server.");
        return;
      }

      localStorage.setItem("token", data.token);
      localStorage.setItem("userId", data.userId);
      localStorage.setItem("userName", data.name || "");
      localStorage.setItem("userRole", actualRole);

      if (onLogin) {
        onLogin();
      } else {
        window.location.reload();
      }

    } catch (err) {
      setError(
        err.response?.data?.message ||
        (typeof err.response?.data === "string"
          ? err.response.data
          : "Invalid email or password. Please try again.")
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-container">
      <div className="auth-card">

        <div style={{
          textAlign: "center",
          marginBottom: "20px"
        }}>
          <div style={{
            color: "#23834d",
            marginBottom: "10px"
          }}>
            <Leaf size={42} />
          </div>

          <h2>Welcome Back!</h2>
          <p>Login to your ReLoop Market account.</p>
        </div>

        <form onSubmit={handleSubmit}>

          <label>Email Address</label>
          <input
            type="email"
            value={email}
            onChange={e => setEmail(e.target.value)}
            placeholder="Enter your email"
            required
          />

          <label>Password</label>
          <input
            type="password"
            value={password}
            onChange={e => setPassword(e.target.value)}
            placeholder="Enter your password"
            required
          />

          <label>Login As</label>

          <select
            value={selectedRole}
            onChange={e => setSelectedRole(e.target.value)}
            required
          >
            <option value="" disabled>Select your role</option>
            <option value="SUPPLIER">Supplier</option>
            <option value="BUYER">Buyer</option>
            <option value="NETWORK_VERIFIER">
              Network Verifier
            </option>
          </select>

          {error && (
            <div style={{
              background: "#fff0ef",
              color: "#b42318",
              padding: "11px",
              borderRadius: "8px",
              marginTop: "12px",
              fontSize: "13px"
            }}>
              {error}
            </div>
          )}

          <button type="submit" disabled={loading}>
            <LogIn size={17} style={{ marginRight: "7px" }} />
            {loading ? "Logging in..." : "Login"}
          </button>

        </form>

        <p className="auth-link">
          Don't have an account?{" "}
          <a href="/register">Register here</a>
        </p>

        <p style={{
          fontSize: "12px",
          color: "#777",
          textAlign: "center",
          marginTop: "12px"
        }}>
          Network Verifier accounts are created by an administrator.
        </p>

      </div>
    </div>
  );
}

export default Login;
