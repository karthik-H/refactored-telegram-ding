import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";

export default function AuthPage() {
  const handleLogin = () => {
    window.location.href = "/api/login";
  };

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-white">
      {/* Left Panel - Branding */}
      <div className="w-full md:w-1/2 bg-secondary/30 p-8 md:p-12 flex flex-col justify-between relative overflow-hidden">
        <div className="relative z-10">
            <h1 className="text-3xl font-bold font-display text-primary flex items-center gap-2 mb-2">
                <span className="w-10 h-10 rounded-xl bg-primary text-white flex items-center justify-center">🌿</span>
                AICQD
            </h1>
            <p className="text-slate-600 font-medium">Breathe Free.</p>
        </div>

        <div className="relative z-10 my-12 md:my-0">
            <h2 className="text-4xl md:text-6xl font-display font-bold text-slate-900 leading-tight mb-6">
                Quit Vaping <br/>
                <span className="text-primary">For Good.</span>
            </h2>
            <p className="text-lg text-slate-600 max-w-md">
                Your AI-powered companion for a healthier life. Track puffs, get personalized coaching, and join a supportive community.
            </p>
        </div>

        {/* Decorative Circles */}
        <div className="absolute -top-20 -right-20 w-96 h-96 bg-primary/10 rounded-full blur-3xl" />
        <div className="absolute bottom-0 left-0 w-full h-1/2 bg-gradient-to-t from-white to-transparent" />
      </div>

      {/* Right Panel - Login Action */}
      <div className="w-full md:w-1/2 p-8 md:p-12 flex flex-col items-center justify-center">
        <div className="w-full max-w-sm space-y-8">
            <div className="text-center">
                <h3 className="text-2xl font-bold text-slate-900">Welcome Back</h3>
                <p className="text-slate-500 mt-2">Sign in to continue your journey</p>
            </div>

            <button
                onClick={handleLogin}
                className="w-full py-4 px-6 bg-slate-900 hover:bg-slate-800 text-white rounded-xl font-semibold shadow-xl shadow-slate-200 transition-all flex items-center justify-center gap-3 group"
            >
                Continue with Replit
                <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </button>

            <div className="grid grid-cols-2 gap-4 text-center text-sm text-slate-500 pt-8 border-t border-slate-100">
                <div>
                    <strong className="block text-slate-900 text-lg mb-1">10k+</strong>
                    Users
                </div>
                <div>
                    <strong className="block text-slate-900 text-lg mb-1">500k</strong>
                    Puffs Avoided
                </div>
            </div>
        </div>
      </div>
    </div>
  );
}
