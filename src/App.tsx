/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from "react";
import NetworkBackground from "./components/NetworkBackground";
import Header from "./components/Header";
import StateDashboard from "./components/StateDashboard";
import CountyBrowser from "./components/CountyBrowser";
import CountyComparison from "./components/CountyComparison";
import TargetAuditScope from "./components/TargetAuditScope";
import TrendsDashboard from "./components/TrendsDashboard";
import PolicyFocus from "./components/PolicyFocus";
import RealTimeReport from "./components/RealTimeReport";
import { Sparkles, Heart } from "lucide-react";

export default function App() {
  const [selectedState, setSelectedState] = useState<"CA" | "OR" | "WA">("CA");

  return (
    <div className="relative min-h-screen text-slate-100 font-sans pb-16 antialiased">
      {/* 1. Constellation Network Canvas Backdrop (Requirement 2) */}
      <NetworkBackground />

      {/* Main Container */}
      <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 space-y-8 relative z-10">
        
        {/* 2. Best Friends Campaign Branding Header (Requirement 1 & Credits) */}
        <Header />

        {/* 3. State Dashboard metrics &Fallback codes (Requirement 3) */}
        <StateDashboard
          selectedState={selectedState}
          onStateChange={setSelectedState}
        />

        {/* 4. Interactive County Search Browser & Graphs (Requirement 4 & 5 & 6) */}
        <CountyBrowser selectedState={selectedState} />

        {/* Comparison View: Side-by-Side Advocacy Insights Comparison */}
        <CountyComparison selectedState={selectedState} />

        {/* Dynamic target tracking scoping desk */}
        <TargetAuditScope />

        {/* 4.5 Trends, Heatmaps & Policy Infographics Desk */}
        <TrendsDashboard />

        {/* 5. Return-to-Owner Sterilization Mandate Focus Suite (Requirement 8) */}
        <PolicyFocus />

        {/* 6. Real-time Shelter Statistics Intake and Adoption (Requirement 7) */}
        <RealTimeReport />

        {/* Footer Credit lines */}
        <footer className="bg-white/5 backdrop-blur-md rounded-2xl border border-white/10 p-6 text-center space-y-2">
          <div className="flex items-center justify-center gap-1.5 text-xs text-slate-400 font-mono">
            <span>© 2026 Best Friends Animal Society</span>
            <span>•</span>
            <span>Policy & Advocacy Division</span>
          </div>
          <p className="text-[10px] text-slate-400 font-sans leading-relaxed max-w-2xl mx-auto opacity-70">
            This database is designed solely for empirical analysis and advocacy targeting. All stat quotes represent actual county-level animal control enactments audited in May-June 2026. Data-driven frameworks protect companion pets and model long-term shelter intake reductions.
          </p>
        </footer>

      </div>
    </div>
  );
}
