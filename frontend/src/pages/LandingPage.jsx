import { Link } from "react-router-dom";
import GradientBlob from "../components/GradientBlob.jsx";

const samplePairs = [
  { teach: "Python", learn: "Guitar" },
  { teach: "Spanish", learn: "React" },
  { teach: "Public Speaking", learn: "Data Viz" },
];

const LandingPage = () => {
  return (
    <div className="relative overflow-hidden">
      <GradientBlob />
      <div className="max-w-6xl mx-auto px-4 py-14 md:py-20">
        <div className="grid md:grid-cols-2 gap-10 items-center">
          <div className="space-y-6">
            <p className="inline-flex px-3 py-1 rounded-full bg-brand-100 text-brand-700 text-sm">
              New: SkillSync peer exchange beta
            </p>
            <h1 className="text-4xl md:text-5xl font-bold leading-tight">
              Swap skills with peers. Learn faster together.
            </h1>
            <p className="text-lg text-slate-600 dark:text-slate-300">
              Choose what you can teach and what you want to learn. We match you with the best partners and kickstart the conversation instantly.
            </p>
            <div className="flex flex-wrap gap-3">
              <Link
                to="/register"
                className="px-5 py-3 rounded-xl bg-brand-600 text-white hover:bg-brand-700"
              >
                Get started
              </Link>
              <Link
                to="/login"
                className="px-5 py-3 rounded-xl border border-slate-200 dark:border-slate-700"
              >
                Login
              </Link>
              <Link
                to="/dashboard"
                className="px-5 py-3 rounded-xl bg-slate-900 text-white dark:bg-white dark:text-slate-900"
              >
                Try demo account
              </Link>
            </div>
            <div className="grid grid-cols-3 gap-4 pt-4">
              {samplePairs.map((pair) => (
                <div key={pair.teach} className="glass rounded-xl p-3">
                  <p className="text-sm text-slate-500">Teaches</p>
                  <p className="font-semibold">{pair.teach}</p>
                  <p className="text-sm text-slate-500 mt-1">Wants</p>
                  <p className="font-semibold">{pair.learn}</p>
                </div>
              ))}
            </div>
          </div>
          <div className="glass rounded-2xl p-6 shadow-xl space-y-4">
            <p className="text-sm text-brand-600 font-semibold">Instant matches</p>
            <div className="space-y-3">
              {samplePairs.map((pair, idx) => (
                <div key={idx} className="p-4 rounded-xl border border-slate-100 dark:border-slate-800">
                  <p className="font-semibold">{pair.teach} ↔ {pair.learn}</p>
                  <p className="text-sm text-slate-500">Balanced exchange with shared goals.</p>
                </div>
              ))}
            </div>
            <p className="text-sm text-slate-500">
              No credit cards. Just pick skills, get matched, and chat.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LandingPage;

