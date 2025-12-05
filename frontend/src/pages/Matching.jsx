import { useEffect, useState } from "react";
import DashboardLayout from "../layouts/DashboardLayout.jsx";
import SkillSelector from "../components/SkillSelector.jsx";
import MatchCard from "../components/MatchCard.jsx";
import ChatPopup from "../components/ChatPopup.jsx";
import api from "../api/axios.js";

const Matching = () => {
  const [skills, setSkills] = useState([]);
  const [offerSkillId, setOfferSkillId] = useState("");
  const [wantSkillId, setWantSkillId] = useState("");
  const [loading, setLoading] = useState(false);
  const [matches, setMatches] = useState([]);
  const [chatPartner, setChatPartner] = useState(null);

  useEffect(() => {
    api.get("/skills").then(({ data }) => setSkills(data));
  }, []);

  const findMatch = async () => {
    setLoading(true);
    try {
      const { data } = await api.post("/matches", { offerSkillId, wantSkillId });
      setMatches([data, ...matches]);
    } catch (err) {
      alert(err.message || "No match yet, try another combo");
    } finally {
      setLoading(false);
    }
  };

  return (
    <DashboardLayout>
      <div className="glass rounded-xl p-6 space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-slate-500">Skill exchange</p>
            <h3 className="text-xl font-semibold">Find your best partner</h3>
          </div>
          {loading && <p className="text-sm text-brand-600 animate-pulse">Finding best skill partners…</p>}
        </div>
        <div className="grid md:grid-cols-2 gap-4">
          <SkillSelector label="I can teach" skills={skills} value={offerSkillId} onChange={setOfferSkillId} />
          <SkillSelector label="I want to learn" skills={skills} value={wantSkillId} onChange={setWantSkillId} />
        </div>
        <button
          onClick={findMatch}
          disabled={!offerSkillId || !wantSkillId || loading}
          className="px-5 py-3 rounded-lg bg-brand-600 text-white hover:bg-brand-700 disabled:opacity-60"
        >
          {loading ? "Searching..." : "Find Match"}
        </button>
      </div>

      <div className="space-y-3">
        {matches.map((match) => (
          <MatchCard key={match._id} match={match} onChat={setChatPartner} />
        ))}
      </div>

      <ChatPopup 
        open={!!chatPartner} 
        partner={chatPartner?.partner} 
        matchId={chatPartner?.matchId}
        onClose={() => setChatPartner(null)} 
      />
    </DashboardLayout>
  );
};

export default Matching;

