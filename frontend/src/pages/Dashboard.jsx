import { useEffect, useState } from "react";
import DashboardLayout from "../layouts/DashboardLayout.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import api from "../api/axios.js";

const Dashboard = () => {
  const { user, refreshProfile } = useAuth();
  const [matches, setMatches] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      await refreshProfile();
      const { data } = await api.get("/matches");
      setMatches(data);
      setLoading(false);
    };
    load();
  }, []);

  return (
    <DashboardLayout>
      <div className="glass rounded-xl p-5">
        <div className="flex items-center gap-3">
          <div className="w-14 h-14 rounded-full bg-gradient-to-br from-brand-500 to-indigo-700 text-white flex items-center justify-center text-xl font-bold overflow-hidden">
            {user?.profilePicture ? (
              <img 
                src={user.profilePicture.startsWith('http') ? user.profilePicture : `${import.meta.env.VITE_API_URL?.replace('/api', '') || 'http://localhost:5000'}${user.profilePicture}`} 
                alt={user?.name}
                className="w-full h-full object-cover"
                onError={(e) => {
                  e.target.style.display = 'none';
                  e.target.parentElement.innerHTML = user?.name?.[0]?.toUpperCase();
                }}
              />
            ) : (
              user?.name?.[0]?.toUpperCase()
            )}
          </div>
          <div>
            <p className="text-sm text-slate-500">Welcome back</p>
            <p className="text-xl font-semibold">{user?.name}</p>
          </div>
        </div>
        <p className="mt-3 text-slate-600 dark:text-slate-300">{user?.bio || "Share your story to stand out."}</p>
        <div className="mt-4 grid md:grid-cols-2 gap-3">
          <div className="p-4 rounded-lg bg-slate-100 dark:bg-slate-800">
            <p className="text-sm text-slate-500 mb-1">You can teach</p>
            <div className="flex flex-wrap gap-2">
              {user?.skillsOffered?.map((s) => (
                <span key={s._id} className="px-3 py-1 rounded-full bg-white dark:bg-slate-700 text-sm">
                  {s.name}
                </span>
              )) || <span className="text-sm">Add skills in your profile</span>}
            </div>
          </div>
          <div className="p-4 rounded-lg bg-slate-100 dark:bg-slate-800">
            <p className="text-sm text-slate-500 mb-1">You want to learn</p>
            <div className="flex flex-wrap gap-2">
              {user?.skillsWant?.map((s) => (
                <span key={s._id} className="px-3 py-1 rounded-full bg-white dark:bg-slate-700 text-sm">
                  {s.name}
                </span>
              )) || <span className="text-sm">Add interests in your profile</span>}
            </div>
          </div>
        </div>
      </div>

      <div className="glass rounded-xl p-5">
        <div className="flex items-center justify-between mb-3">
          <p className="font-semibold">Recent matches</p>
          {loading && <span className="text-sm text-slate-500">Loading…</span>}
        </div>
        <div className="space-y-3">
          {matches.length === 0 && <p className="text-sm text-slate-500">No matches yet. Find one now!</p>}
          {matches.slice(0, 3).map((m) => (
            <div key={m._id} className="flex items-center justify-between border border-slate-100 dark:border-slate-800 rounded-lg p-3">
              <div>
                <p className="font-semibold">{m.partner?.name || m.requester?.name}</p>
                <p className="text-sm text-slate-500">
                  You teach {m.skillOffered?.name} • You learn {m.skillWanted?.name}
                </p>
              </div>
              <span className="px-3 py-1 rounded-full text-xs bg-emerald-100 text-emerald-700">Connected</span>
            </div>
          ))}
        </div>
      </div>
    </DashboardLayout>
  );
};

export default Dashboard;

