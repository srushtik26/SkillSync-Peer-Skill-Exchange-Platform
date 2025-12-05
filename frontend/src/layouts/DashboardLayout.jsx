import { Link } from "react-router-dom";

const DashboardLayout = ({ children }) => {
  return (
    <div className="max-w-6xl mx-auto px-4 py-6 grid md:grid-cols-[240px,1fr] gap-6">
      <aside className="glass rounded-xl p-4 h-fit">
        <nav className="space-y-2 text-sm">
          <Link className="block px-3 py-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800" to="/dashboard">
            Overview
          </Link>
          <Link className="block px-3 py-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800" to="/matching">
            Matching
          </Link>
          <Link className="block px-3 py-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800" to="/profile">
            Edit Profile
          </Link>
        </nav>
      </aside>
      <section className="space-y-4">{children}</section>
    </div>
  );
};

export default DashboardLayout;

