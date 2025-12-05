import { useEffect, useState } from "react";
import DashboardLayout from "../layouts/DashboardLayout.jsx";
import api from "../api/axios.js";
import { useAuth } from "../context/AuthContext.jsx";

const ProfileEdit = () => {
  const { user, refreshProfile } = useAuth();
  const [skills, setSkills] = useState([]);
  const [form, setForm] = useState({
    name: "",
    bio: "",
    city: "",
    availability: "",
    skillsOffered: [],
    skillsWant: [],
  });
  const [file, setFile] = useState(null);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    api.get("/skills").then(({ data }) => setSkills(data));
    if (user) {
      setForm({
        name: user.name || "",
        bio: user.bio || "",
        city: user.city || "",
        availability: user.availability || "",
        skillsOffered: user.skillsOffered?.map((s) => s._id) || [],
        skillsWant: user.skillsWant?.map((s) => s._id) || [],
      });
    }
  }, [user]);

  const toggleSkill = (field, id) => {
    setForm((prev) => {
      const exists = prev[field].includes(id);
      return { ...prev, [field]: exists ? prev[field].filter((s) => s !== id) : [...prev[field], id] };
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setMessage("");
    
    try {
      const data = new FormData();
      
      // Add form fields
      Object.entries(form).forEach(([key, value]) => {
        if (Array.isArray(value)) {
          value.forEach((v) => data.append(key, v));
        } else if (value !== undefined && value !== null && value !== "") {
          data.append(key, value);
        }
      });
      
      // Add profile picture if selected
      if (file) {
        data.append("profilePicture", file);
      }
      
      const response = await api.put("/users/me", data, { 
        headers: { 
          "Content-Type": "multipart/form-data" 
        } 
      });
      
      await refreshProfile();
      setFile(null); // Clear file after successful upload
      setMessage("✅ Profile updated successfully!");
      
      // Clear success message after 3 seconds
      setTimeout(() => setMessage(""), 3000);
    } catch (err) {
      console.error("Profile update error:", err);
      setMessage(err.response?.data?.message || err.message || "❌ Failed to update profile");
    } finally {
      setSaving(false);
    }
  };

  return (
    <DashboardLayout>
      <form onSubmit={handleSubmit} className="glass rounded-xl p-6 space-y-4">
        <div className="flex items-center gap-3">
          <div className="w-16 h-16 rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden">
            {user?.profilePicture ? (
              <img 
                src={user.profilePicture.startsWith('http') ? user.profilePicture : `${import.meta.env.VITE_API_URL?.replace('/api', '') || 'http://localhost:5000'}${user.profilePicture}`} 
                alt="profile" 
                className="w-full h-full object-cover" 
                onError={(e) => {
                  e.target.style.display = 'none';
                  e.target.nextSibling.style.display = 'flex';
                }}
              />
            ) : null}
            {(!user?.profilePicture || file) && (
              <div className="w-full h-full flex items-center justify-center text-xl font-bold">
                {file ? (
                  <img 
                    src={URL.createObjectURL(file)} 
                    alt="preview" 
                    className="w-full h-full object-cover"
                  />
                ) : (
                  user?.name?.[0]?.toUpperCase()
                )}
              </div>
            )}
          </div>
          <label className="text-sm font-medium cursor-pointer px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800">
            {file ? "Change photo" : "Upload photo"}
            <input 
              type="file" 
              accept="image/*"
              className="hidden" 
              onChange={(e) => {
                const selectedFile = e.target.files[0];
                if (selectedFile) {
                  if (selectedFile.size > 5 * 1024 * 1024) {
                    alert("File size must be less than 5MB");
                    return;
                  }
                  setFile(selectedFile);
                }
              }} 
            />
          </label>
          {file && (
            <button
              type="button"
              onClick={() => setFile(null)}
              className="text-xs text-red-500 hover:text-red-700"
            >
              Remove
            </button>
          )}
        </div>
        <div className="grid md:grid-cols-2 gap-4">
          <label className="flex flex-col gap-1 text-sm">
            Name
            <input
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800"
            />
          </label>
          <label className="flex flex-col gap-1 text-sm">
            City
            <input
              value={form.city}
              onChange={(e) => setForm({ ...form, city: e.target.value })}
              className="px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800"
            />
          </label>
        </div>
        <label className="flex flex-col gap-1 text-sm">
          Availability
          <input
            value={form.availability}
            onChange={(e) => setForm({ ...form, availability: e.target.value })}
            placeholder="Weeknights, weekends..."
            className="px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800"
          />
        </label>
        <label className="flex flex-col gap-1 text-sm">
          Bio
          <textarea
            value={form.bio}
            onChange={(e) => setForm({ ...form, bio: e.target.value })}
            rows={3}
            className="px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800"
          />
        </label>
        <div className="grid md:grid-cols-2 gap-4">
          <div>
            <p className="text-sm font-semibold mb-2">Skills you can teach</p>
            <div className="flex flex-wrap gap-2">
              {skills.map((s) => (
                <button
                  key={s._id}
                  type="button"
                  onClick={() => toggleSkill("skillsOffered", s._id)}
                  className={`px-3 py-1 rounded-full border ${
                    form.skillsOffered.includes(s._id)
                      ? "bg-brand-600 text-white border-brand-600"
                      : "border-slate-200 dark:border-slate-700"
                  }`}
                >
                  {s.name}
                </button>
              ))}
            </div>
          </div>
          <div>
            <p className="text-sm font-semibold mb-2">Skills you want to learn</p>
            <div className="flex flex-wrap gap-2">
              {skills.map((s) => (
                <button
                  key={s._id}
                  type="button"
                  onClick={() => toggleSkill("skillsWant", s._id)}
                  className={`px-3 py-1 rounded-full border ${
                    form.skillsWant.includes(s._id)
                      ? "bg-emerald-600 text-white border-emerald-600"
                      : "border-slate-200 dark:border-slate-700"
                  }`}
                >
                  {s.name}
                </button>
              ))}
            </div>
          </div>
        </div>
        <button
          type="submit"
          disabled={saving}
          className="px-5 py-3 rounded-lg bg-brand-600 text-white hover:bg-brand-700 disabled:opacity-60"
        >
          {saving ? "Saving..." : "Save profile"}
        </button>
        {message && (
          <p className={`text-sm ${message.startsWith("✅") ? "text-emerald-600" : "text-red-600"}`}>
            {message}
          </p>
        )}
      </form>
    </DashboardLayout>
  );
};

export default ProfileEdit;

