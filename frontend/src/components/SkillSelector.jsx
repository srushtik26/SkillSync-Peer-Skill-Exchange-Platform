const SkillSelector = ({ skills, value, onChange, label }) => (
  <label className="flex flex-col gap-1 text-sm font-medium text-slate-600 dark:text-slate-300">
    {label}
    <select
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800"
    >
      <option value="">Select skill</option>
      {skills.map((s) => (
        <option key={s._id} value={s._id}>
          {s.name}
        </option>
      ))}
    </select>
  </label>
);

export default SkillSelector;

