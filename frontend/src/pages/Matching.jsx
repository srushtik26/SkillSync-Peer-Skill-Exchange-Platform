import { useEffect, useState } from "react";
import DashboardLayout from "../layouts/DashboardLayout.jsx";
import SkillSelector from "../components/SkillSelector.jsx";
import MatchCard from "../components/MatchCard.jsx";
import ChatPopup from "../components/ChatPopup.jsx";
import api from "../api/axios.js";
import { useAuth } from "../context/AuthContext.jsx";

const Matching = () => {
  const { user } = useAuth();
  const [skills, setSkills] = useState([]);
  const [offerSkillId, setOfferSkillId] = useState("");
  const [wantSkillId, setWantSkillId] = useState("");
  const [loading, setLoading] = useState(false);
  const [matches, setMatches] = useState([]);
  const [existingMatches, setExistingMatches] = useState([]);
  const [chatPartner, setChatPartner] = useState(null);
  const [message, setMessage] = useState("");

  useEffect(() => {
    api.get("/skills").then(({ data }) => setSkills(data));
    // Load existing matches to prevent duplicates
    api.get("/matches").then(({ data }) => setExistingMatches(data));
  }, []);

  const findMatch = async () => {
    // Validate skills are selected
    if (!offerSkillId || !wantSkillId) {
      setMessage("⚠️ Please select both skills");
      setTimeout(() => setMessage(""), 3000);
      return;
    }

    // Validate skills are different
    if (offerSkillId === wantSkillId) {
      setMessage("⚠️ You cannot offer and want the same skill");
      setTimeout(() => setMessage(""), 3000);
      return;
    }

    // Check if we already have a match with this skill combination
    const existingMatch = existingMatches.find(m => {
      const partnerId = m.partner?._id || m.partner;
      const skillOfferedId = m.skillOffered?._id || m.skillOffered;
      const skillWantedId = m.skillWanted?._id || m.skillWanted;
      
      return skillOfferedId === offerSkillId && skillWantedId === wantSkillId;
    });

    if (existingMatch) {
      setMessage("ℹ️ You already have a match with these skills. Check your matches list!");
      setTimeout(() => setMessage(""), 4000);
      return;
    }

    setLoading(true);
    setMessage("");
    
    try {
      const { data } = await api.post("/matches", { offerSkillId, wantSkillId });
      
      // Check if this match already exists in our displayed list
      const matchExists = matches.some(m => {
        const matchPartnerId = m.partner?._id || m.partner;
        const dataPartnerId = data.partner?._id || data.partner;
        const matchSkillOffered = m.skillOffered?._id || m.skillOffered;
        const matchSkillWanted = m.skillWanted?._id || m.skillWanted;
        const dataSkillOffered = data.skillOffered?._id || data.skillOffered;
        const dataSkillWanted = data.skillWanted?._id || data.skillWanted;
        
        return m._id === data._id || 
          (matchPartnerId === dataPartnerId && 
           matchSkillOffered === dataSkillOffered &&
           matchSkillWanted === dataSkillWanted);
      });
      
      if (data.alreadyExists) {
        setMessage("ℹ️ You're already matched with this partner for these skills!");
        setTimeout(() => setMessage(""), 4000);
        // Still add it to the list if not already there
        if (!matchExists) {
          setMatches([data, ...matches]);
        }
      } else if (!matchExists) {
        setMatches([data, ...matches]);
        setExistingMatches([...existingMatches, data]);
        setMessage("✅ New match found!");
        setTimeout(() => setMessage(""), 3000);
      } else {
        setMessage("ℹ️ Match already displayed");
        setTimeout(() => setMessage(""), 3000);
      }
    } catch (err) {
      const errorMsg = err.response?.data?.message || err.message || "No match yet, try another combo";
      setMessage(`❌ ${errorMsg}`);
      setTimeout(() => setMessage(""), 5000);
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
          <SkillSelector 
            label="I can teach" 
            skills={skills.filter(s => s._id !== wantSkillId)} 
            value={offerSkillId} 
            onChange={setOfferSkillId} 
          />
          <SkillSelector 
            label="I want to learn" 
            skills={skills.filter(s => s._id !== offerSkillId)} 
            value={wantSkillId} 
            onChange={setWantSkillId} 
          />
        </div>
        <button
          onClick={findMatch}
          disabled={!offerSkillId || !wantSkillId || loading || offerSkillId === wantSkillId}
          className="px-5 py-3 rounded-lg bg-brand-600 text-white hover:bg-brand-700 disabled:opacity-60"
        >
          {loading ? "Searching..." : "Find Match"}
        </button>
        {offerSkillId === wantSkillId && (
          <p className="text-sm text-red-500">⚠️ Please select different skills</p>
        )}
        {message && (
          <p className={`text-sm ${
            message.startsWith("✅") ? "text-emerald-600" : 
            message.startsWith("ℹ️") ? "text-blue-600" : 
            "text-red-600"
          }`}>
            {message}
          </p>
        )}
      </div>

      <div className="space-y-3">
        {matches.length === 0 ? (
          <div className="glass rounded-xl p-6 text-center text-slate-500">
            <p>No matches yet. Use the form above to find skill exchange partners!</p>
          </div>
        ) : (
          matches.map((match) => (
            <MatchCard key={match._id} match={match} onChat={setChatPartner} />
          ))
        )}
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

