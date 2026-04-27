import { Link } from "react-router-dom";
import { Home, AlertTriangle } from "lucide-react";
export default function Error404() {
  return (
    <div className="h-full flex items-center justify-center px-4">
      <div className="text-center">
        <div className="w-16 h-16 bg-surface-elevated rounded-2xl flex items-center justify-center mx-auto mb-6">
          <AlertTriangle size={28} className="text-amber-400" />
        </div>
        <h1 className="text-6xl font-bold text-white mb-3">404</h1>
        <p className="text-slate-400 text-lg mb-8">This page doesn't exist.</p>
        <Link to="/dashboard" className="btn-primary"><Home size={16} /> Go to Dashboard</Link>
      </div>
    </div>
  );
}
