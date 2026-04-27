import { Zap } from "lucide-react";
export default function PageLoader() {
  return (
    <div className="min-h-screen bg-surface flex items-center justify-center">
      <div className="flex flex-col items-center gap-3">
        <div className="w-10 h-10 bg-brand-600 rounded-xl flex items-center justify-center animate-pulse">
          <Zap size={20} className="text-white" />
        </div>
        <p className="text-slate-500 text-sm">Loading...</p>
      </div>
    </div>
  );
}
