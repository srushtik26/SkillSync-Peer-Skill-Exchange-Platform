import { useSocket } from "../context/SocketContext.jsx";

const MatchCard = ({ match, onChat }) => {
  const { onlineUsers } = useSocket();
  const partnerId = match.partner?._id || match.partner;
  const isOnline = onlineUsers.has(partnerId);

  return (
    <div className="glass rounded-xl p-4 flex items-center justify-between">
      <div className="flex items-center gap-3">
        <div className="relative">
          <img
            src={
              match.partner?.profilePicture 
                ? (match.partner.profilePicture.startsWith('http') 
                    ? match.partner.profilePicture 
                    : `${import.meta.env.VITE_API_URL?.replace('/api', '') || 'http://localhost:5000'}${match.partner.profilePicture}`)
                : `https://ui-avatars.com/api/?name=${encodeURIComponent(match.partner?.name || 'User')}&background=6366f1&color=fff`
            }
            alt={match.partner?.name}
            className="w-12 h-12 rounded-full object-cover"
            onError={(e) => {
              e.target.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(match.partner?.name || 'User')}&background=6366f1&color=fff`;
            }}
          />
          {isOnline && (
            <div className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 rounded-full border-2 border-white"></div>
          )}
        </div>
        <div>
          <p className="text-lg font-semibold flex items-center gap-2">
            {match.partner?.name}
            {match.partner?.verifiedSkills?.length > 0 && (
              <span className="text-xs bg-blue-500 text-white px-2 py-0.5 rounded-full">✓ Verified</span>
            )}
          </p>
          <p className="text-sm text-slate-500">
            Teaches: {match.skillWanted?.name} • Learns: {match.skillOffered?.name}
          </p>
          {match.partner?.averageRating > 0 && (
            <p className="text-xs text-yellow-500">
              ⭐ {match.partner.averageRating.toFixed(1)} ({match.partner.totalRatings} reviews)
            </p>
          )}
        </div>
      </div>
      <div className="flex gap-2">
        <button className="px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700">
          View Profile
        </button>
        <button
          onClick={() => onChat({ partner: match.partner, matchId: match._id })}
          className="px-3 py-2 rounded-lg bg-brand-600 text-white hover:bg-brand-700"
        >
          Start Chat
        </button>
      </div>
    </div>
  );
};

export default MatchCard;

