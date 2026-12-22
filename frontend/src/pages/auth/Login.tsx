import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Users } from "lucide-react";
import API from "../../services/api";

function Login() {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    setError("");
    setLoading(true);

    try {
      const response = await API.post("/api/login", {
        email,
        password,
      });

      if (!response.data.access_token) {
        throw new Error("Access token was not received");
      }

      localStorage.setItem(
        "hrmToken",
        response.data.access_token
      );

      localStorage.setItem(
        "hrmUser",
        JSON.stringify(response.data.user)
      );

      navigate("/", { replace: true });
    } catch (err: any) {
      setError(
        err.response?.data?.error ||
        err.message ||
        "Login failed. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-container">
      <div className="login-card">
        <div className="login-icon">
          <Users size={40} />
        </div>

        <h1>HRM Portal</h1>
        <p>Sign in to your account</p>

        <form onSubmit={handleLogin}>
          <div className="form-group">
            <label>Email</label>

            <input
              type="email"
              placeholder="Enter your email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label>Password</label>

            <input
              type="password"
              placeholder="Enter your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          {error && (
            <p className="error-message">
              {error}
            </p>
          )}

          <button type="submit" disabled={loading}>
            {loading ? "Signing in..." : "Login"}
          </button>
        </form>
      </div>
    </div>
  );
}

export default Login;