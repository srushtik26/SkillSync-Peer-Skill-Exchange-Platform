import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import ThemeToggle from "./ThemeToggle.jsx";
import NotificationBell from "./NotificationBell.jsx";

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  return (
    <header className="sticky top-0 z-50 bg-white/80 dark:bg-slate-900/80 backdrop-blur border-b border-slate-200 dark:border-slate-800">
      <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between">
        <Link to="/" className="text-xl font-bold text-brand-600 flex items-center gap-2">
          <span>⚡</span> SkillSync
        </Link>
        <nav className="flex items-center gap-3">
          <ThemeToggle />
          {user ? (
            <>
              <Link
                to="/dashboard"
                className={`px-3 py-2 rounded-lg hover:bg-brand-50 dark:hover:bg-slate-800 ${
                  location.pathname === "/dashboard" ? "text-brand-600" : ""
                }`}
              >
                Dashboard
              </Link>
              <Link
                to="/matching"
                className={`px-3 py-2 rounded-lg hover:bg-brand-50 dark:hover:bg-slate-800 ${
                  location.pathname === "/matching" ? "text-brand-600" : ""
                }`}
              >
                Find Matches
              </Link>
              <NotificationBell />
              <button
                onClick={handleLogout}
                className="px-3 py-2 rounded-lg bg-slate-900 text-white dark:bg-white dark:text-slate-900"
              >
                Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="px-3 py-2 hover:text-brand-600">
                Login
              </Link>
              <Link
                to="/register"
                className="px-3 py-2 rounded-lg bg-brand-600 text-white hover:bg-brand-700"
              >
                Get Started
              </Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
};

export default Navbar;

