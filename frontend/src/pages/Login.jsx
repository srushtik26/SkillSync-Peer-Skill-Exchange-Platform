import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

const Login = () => {
  const { login, loading } = useAuth();
  const [email, setEmail] = useState("demo@skillsync.dev");
  const [password, setPassword] = useState("skillsync");
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    const result = await login(email, password);
    if (!result.success) {
      setError(result.message);
    } else {
      navigate("/dashboard");
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-12 grid md:grid-cols-2 gap-10 items-center">
      <div>
        <h2 className="text-3xl font-bold mb-3">Welcome back</h2>
        <p className="text-slate-600 dark:text-slate-300">
          Log in to access your matches and keep exchanging skills.
        </p>
      </div>
      <form onSubmit={handleSubmit} className="glass rounded-xl p-6 space-y-4">
        {error && <p className="text-red-500 text-sm">{error}</p>}
        <label className="flex flex-col gap-1 text-sm">
          Email
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800"
            required
          />
        </label>
        <label className="flex flex-col gap-1 text-sm">
          Password
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800"
            required
          />
        </label>
        <button
          type="submit"
          disabled={loading}
          className="w-full px-4 py-3 rounded-lg bg-brand-600 text-white hover:bg-brand-700 disabled:opacity-60"
        >
          {loading ? "Signing in..." : "Login"}
        </button>
        <p className="text-sm text-slate-500">
          No account?{" "}
          <Link className="text-brand-600" to="/register">
            Register
          </Link>
        </p>
      </form>
    </div>
  );
};

export default Login;

