const MatchCard = ({ match, onChat }) => (
  <div className="glass rounded-xl p-4 flex items-center justify-between">
    <div>
      <p className="text-lg font-semibold">{match.partner?.name}</p>
      <p className="text-sm text-slate-500">
        Teaches: {match.skillWanted?.name} • Learns: {match.skillOffered?.name}
      </p>
    </div>
    <div className="flex gap-2">
      <button className="px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700">
        View Profile
      </button>
      <button
        onClick={() => onChat(match.partner)}
        className="px-3 py-2 rounded-lg bg-brand-600 text-white hover:bg-brand-700"
      >
        Start Chat
      </button>
    </div>
  </div>
);

export default MatchCard;

