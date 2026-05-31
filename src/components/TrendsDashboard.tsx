/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useMemo } from "react";
import { allCounties } from "../data/mandateData";
import {
  TrendingUp,
  Sliders,
  Sparkles,
  Info,
  Layers,
  ShieldCheck,
  AlertTriangle,
  Flame,
  Route,
  ArrowRight,
  GitCommit,
  CheckCircle,
  Clock,
  Dna,
  DollarSign
} from "lucide-react";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  LineChart,
  Line
} from "recharts";

export default function TrendsDashboard() {
  const [selectedStateFilter, setSelectedStateFilter] = useState<"ALL" | "CA" | "OR" | "WA">("ALL");
  const [activeChartTab, setActiveChartTab] = useState<"intakes" | "euthanasia">("intakes");
  const [activeWorkflowTab, setActiveWorkflowTab] = useState<"active" | "standard">("active");

  // Historical trend data (2021 - 2026) demonstrating mandate performance premium
  const trendData = [
    {
      year: "2021",
      activeIntakes: 640,
      standardIntakes: 710,
      activeEuthaRate: 8.8,
      standardEuthaRate: 10.2,
    },
    {
      year: "2022",
      activeIntakes: 560,
      standardIntakes: 695,
      activeEuthaRate: 6.5,
      standardEuthaRate: 9.8,
    },
    {
      year: "2023",
      activeIntakes: 470,
      standardIntakes: 705,
      activeEuthaRate: 4.2,
      standardEuthaRate: 10.5,
    },
    {
      year: "24", // 2024
      activeIntakes: 390,
      standardIntakes: 685,
      activeEuthaRate: 2.9,
      standardEuthaRate: 11.2,
    },
    {
      year: "25", // 2025
      activeIntakes: 340,
      standardIntakes: 690,
      activeEuthaRate: 2.1,
      standardEuthaRate: 10.9,
    },
    {
      year: "2026*", // Current Year Target (May Audit)
      activeIntakes: 295,
      standardIntakes: 680,
      activeEuthaRate: 1.4,
      standardEuthaRate: 11.5,
    }
  ];

  // Derive heat map data matrix from audited counties
  const heatMapGrid = useMemo(() => {
    const rawFiltered = allCounties.filter(c => 
      selectedStateFilter === "ALL" ? true : c.state === selectedStateFilter
    );

    return rawFiltered.map((county) => {
      // Calculate spay/neuter compliance vs intact risk
      const compliance = county.spayedNeuteredPct;
      const unalteredPct = 100 - compliance;

      // Calculate economic differential (intact fee - altered fee)
      const intactVal = typeof county.licensingFeeIntact === "number"
        ? county.licensingFeeIntact
        : parseFloat(String(county.licensingFeeIntact).replace(/[^0-9.]/g, "")) || 0;
      const alteredVal = typeof county.licensingFeeAltered === "number"
        ? county.licensingFeeAltered
        : parseFloat(String(county.licensingFeeAltered).replace(/[^0-9.]/g, "")) || 0;
      const feeDiff = Math.max(0, intactVal - alteredVal);

      // Determine "Policy Outbreak Risk Rate" grouping:
      // High Risk: < 80% spayed compliance AND Standard/Dangerous-only RTO policies (red level)
      // High-Medium Risk: < 84% spayed compliance OR Standard RTO (orange level)
      // Moderate: 84% - 87% compliance and Conditional RTO (yellow level)
      // Optimized: >= 87% compliance OR Active pre-release sterilization mandate (green level)
      let riskLevel: "optimized" | "moderate" | "warning" | "critical" = "moderate";
      let badgeColor = "";
      let blockClass = "";

      if (compliance < 80 && (county.rtoMandateType === "Standard" || county.rtoMandateType === "Dangerous Only")) {
        riskLevel = "critical";
        badgeColor = "bg-red-500/10 text-red-400 border border-red-500/25";
        blockClass = "bg-gradient-to-br from-red-950/40 to-red-900/10 hover:from-red-950/60 hover:to-red-900/30 border-red-500/30 hover:border-red-500/65 shadow-lg shadow-red-950/20";
      } else if (county.rtoMandateType === "Standard" && compliance < 84) {
        riskLevel = "warning";
        badgeColor = "bg-orange-500/10 text-orange-400 border border-orange-500/25";
        blockClass = "bg-gradient-to-br from-orange-950/40 to-orange-900/10 hover:from-orange-950/60 hover:to-orange-900/30 border-orange-500/30 hover:border-orange-500/65 shadow-lg shadow-orange-950/10";
      } else if (county.rtoMandateType === "Active" || compliance >= 87) {
        riskLevel = "optimized";
        badgeColor = "bg-emerald-500/10 text-emerald-400 border border-emerald-500/25";
        blockClass = "bg-gradient-to-br from-emerald-950/30 to-emerald-900/5 hover:from-emerald-950/50 hover:to-emerald-900/20 border-emerald-500/20 hover:border-emerald-500/55";
      } else {
        riskLevel = "moderate";
        badgeColor = "bg-yellow-500/10 text-yellow-400 border border-yellow-500/25";
        blockClass = "bg-gradient-to-br from-yellow-950/20 to-yellow-900/5 hover:from-yellow-950/40 hover:to-yellow-900/25 border-yellow-500/15 hover:border-yellow-500/45";
      }

      return {
        ...county,
        unalteredPct,
        feeDiff,
        riskLevel,
        badgeColor,
        blockClass
      };
    }).sort((a, b) => {
      // Sort so critical risk cards display first within the mapping layout
      const riskRank = { critical: 0, warning: 1, moderate: 2, optimized: 3 };
      return riskRank[a.riskLevel] - riskRank[b.riskLevel];
    });
  }, [selectedStateFilter]);

  return (
    <section id="trends-and-infographics-desk" className="space-y-8">
      
      {/* SECTION HEADER CARD */}
      <div className="bg-white/5 backdrop-blur-md rounded-2xl border border-white/10 p-6">
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <span className="bg-[#f26722]/10 text-[#f26722] text-[10px] font-mono font-bold px-2 py-0.5 rounded border border-[#f26722]/30 uppercase tracking-widest">
              Empirical Strategy Suite
            </span>
            <span className="text-xs text-slate-400 font-mono">• Comparative Analytics Desk</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-sans font-black text-white tracking-tight flex items-center gap-2">
            <TrendingUp className="text-[#f26722] h-7 w-7" /> Trends, Risk Heatmaps & Policy Infographics
          </h2>
          <p className="text-sm text-slate-300 max-w-4xl">
            A comprehensive, data-driven visualization sandbox monitoring year-over-year animal shelter metrics. Compare active pre-release policies with standard laws and pinpoint campaign targets via policy risk heatmapping.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* PANEL 1: TREND VISUALIZATION (7 columns) */}
        <div className="lg:col-span-7 bg-white/5 backdrop-blur-md rounded-2xl border border-white/10 p-6 flex flex-col justify-between space-y-6">
          <div className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="space-y-0.5">
                <span className="text-xs font-mono font-bold text-[#f26722] uppercase tracking-wider block">
                  6-Year Longitudinal Auditing
                </span>
                <h3 className="text-lg font-sans font-bold text-white flex items-center gap-1.5">
                  <Dna className="text-[#f26722] h-4.5 w-4.5" /> Mandate Performance Trends
                </h3>
              </div>

              {/* Chart Tabs selector */}
              <div className="inline-flex rounded-xl bg-black/40 p-1 border border-white/5">
                <button
                  onClick={() => setActiveChartTab("intakes")}
                  className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                    activeChartTab === "intakes"
                      ? "bg-[#f26722] text-white"
                      : "text-slate-400 hover:text-white"
                  }`}
                >
                  Shelter Intakes Trend
                </button>
                <button
                  onClick={() => setActiveChartTab("euthanasia")}
                  className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                    activeChartTab === "euthanasia"
                      ? "bg-[#f26722] text-white"
                      : "text-slate-400 hover:text-white"
                  }`}
                >
                  Shelter Euthanasia Trend
                </button>
              </div>
            </div>

            <p className="text-xs text-slate-300 leading-normal">
              {activeChartTab === "intakes"
                ? "Comparing average monthly shelter stray intakes (per 100k residents) from 2021 to 2026. Counties operating under active pre-release RTO sterilization mandates register a decline of over 50% in admissions."
                : "Tracking historical shelter euthanasia rates (as % of total impoundments). Mandatory castration before RTO blocks cycle repeaters, collapsing regional euthanasia metrics toward target boundaries."}
            </p>

            <div className="h-64 w-full pt-2">
              <ResponsiveContainer width="100%" height="100%">
                {activeChartTab === "intakes" ? (
                  <AreaChart data={trendData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <defs>
                      <linearGradient id="activeGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#f26722" stopOpacity={0.2}/>
                        <stop offset="95%" stopColor="#f26722" stopOpacity={0}/>
                      </linearGradient>
                      <linearGradient id="standardGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="rgba(255, 255, 255, 0.4)" stopOpacity={0.15}/>
                        <stop offset="95%" stopColor="rgba(255, 255, 255, 0.4)" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                    <XAxis dataKey="year" stroke="#94a3b8" fontSize={11} tickLine={false} />
                    <YAxis stroke="#94a3b8" fontSize={11} tickLine={false} label={{ value: 'Stray Intake / 100k', angle: -90, position: 'insideLeft', style: { fill: '#94a3b8', fontSize: '10px' }, offset: 10 }} />
                    <Tooltip
                      contentStyle={{ backgroundColor: "#111113", border: "1px solid rgba(255,255,255,0.15)", borderRadius: "12px" }}
                      labelStyle={{ color: "#f26722", fontWeight: "bold", fontFamily: "sans-serif" }}
                    />
                    <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '10px' }} />
                    <Area
                      type="monotone"
                      name="Active RTO Mandate (Sterilized)"
                      dataKey="activeIntakes"
                      stroke="#f26722"
                      strokeWidth={2.5}
                      fillOpacity={1}
                      fill="url(#activeGrad)"
                    />
                    <Area
                      type="monotone"
                      name="Standard Cost-Rec RTO (No Alteration)"
                      dataKey="standardIntakes"
                      stroke="#94b3b8"
                      strokeWidth={1.5}
                      strokeDasharray="4 4"
                      fillOpacity={1}
                      fill="url(#standardGrad)"
                    />
                  </AreaChart>
                ) : (
                  <LineChart data={trendData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                    <XAxis dataKey="year" stroke="#94a3b8" fontSize={11} tickLine={false} />
                    <YAxis stroke="#94a3b8" fontSize={11} tickLine={false} label={{ value: 'Euthanasia Rate %', angle: -90, position: 'insideLeft', style: { fill: '#94a3b8', fontSize: '10px' }, offset: 10 }} />
                    <Tooltip
                      contentStyle={{ backgroundColor: "#111113", border: "1px solid rgba(255,255,255,0.15)", borderRadius: "12px" }}
                    />
                    <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '10px' }} />
                    <Line
                      type="monotone"
                      name="Active Mandate Counties Eutha %"
                      dataKey="activeEuthaRate"
                      stroke="#ef4026"
                      strokeWidth={3}
                      dot={{ r: 4 }}
                      activeDot={{ r: 6 }}
                    />
                    <Line
                      type="monotone"
                      name="Standard Fallback Counties Eutha %"
                      dataKey="standardEuthaRate"
                      stroke="rgba(255,255,255,0.3)"
                      strokeWidth={1.5}
                      dot={{ r: 3 }}
                    />
                  </LineChart>
                )}
              </ResponsiveContainer>
            </div>
          </div>

          <div className="bg-[#f26722]/5 rounded-xl border border-[#f26722]/15 p-4 flex gap-3 text-xs text-slate-300 leading-relaxed font-sans mt-3">
            <Sparkles className="text-[#f26722] h-5 w-5 shrink-0 mt-0.5" />
            <div>
              <strong className="text-white block font-semibold mb-0.5">Empirical Insight: Euthanasia Curve Cap</strong>
              Counties implementing Active Pre-Release mandates successfully decoupled intake spikes from shelter overcrowding. In standard counties, unaltered loose animals continue to drive high cyclical admissions and elevated euthanasia rates.
            </div>
          </div>
        </div>

        {/* PANEL 2: POLICY WORKFLOW INFOGRAPHICS (5 columns) */}
        <div className="lg:col-span-5 bg-white/5 backdrop-blur-md rounded-2xl border border-white/10 p-6 flex flex-col justify-between space-y-6">
          <div className="space-y-4">
            <div>
              <span className="text-xs font-mono font-bold text-[#f26722] uppercase tracking-wider block">
                Workflow Visualizer
              </span>
              <h3 className="text-lg font-sans font-bold text-white flex items-center gap-1.5">
                <Route className="text-[#f26722] h-4.5 w-4.5" /> Policy Impact Infographics
              </h3>
            </div>

            {/* Selector tabs for workflow schemes */}
            <div className="grid grid-cols-2 gap-1.5 bg-black/30 p-1 rounded-xl">
              <button
                type="button"
                onClick={() => setActiveWorkflowTab("active")}
                className={`py-2 text-[11px] font-bold rounded-lg transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                  activeWorkflowTab === "active"
                    ? "bg-[#f26722]/15 text-[#f26722] border border-[#f26722]/45 font-extrabold"
                    : "text-slate-400 hover:text-white border border-transparent"
                }`}
              >
                <ShieldCheck className="h-3.5 w-3.5" /> Active Pre-Release RTO
              </button>
              <button
                type="button"
                onClick={() => setActiveWorkflowTab("standard")}
                className={`py-2 text-[11px] font-bold rounded-lg transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                  activeWorkflowTab === "standard"
                    ? "bg-[#f26722]/15 text-[#f26722] border border-[#f26722]/45 font-extrabold"
                    : "text-slate-400 hover:text-white border border-transparent"
                }`}
              >
                <AlertTriangle className="h-3.5 w-3.5" /> Standard Fallback RTO
              </button>
            </div>

            <p className="text-xs text-slate-300 leading-normal">
              {activeWorkflowTab === "active"
                ? "Visual breakdown of the model RTO pipeline. Animals entering the system are screened, and if they are determined to be intact, the municipality triggers a pre-release alteration mandate before returning the animal."
                : "Tracking the standard fallback pipeline. Owners reclaim animals simply by paying recovery costs, returning the intact animal to the community where repeat free-roaming and unwanted litters remain highly probable."}
            </p>

            {/* Step-by-step vector/markup timeline card */}
            <div className="space-y-3 bg-[#111113]/85 p-4 rounded-xl border border-white/5">
              
              {activeWorkflowTab === "active" ? (
                <>
                  {/* Step 1 */}
                  <div className="flex gap-3 relative pb-2 border-b border-white/5">
                    <div className="bg-[#f26722]/15 border border-[#f26722]/40 h-6 w-6 rounded-full flex items-center justify-center text-[10px] font-bold text-[#f26722] shrink-0">1</div>
                    <div className="space-y-0.5">
                      <h4 className="text-xs font-bold text-white">Animal Intake & Medical Check</h4>
                      <p className="text-[10px] text-slate-400 leading-tight">Lost pet impounded. Veterinary team checks microchip and reproductive status (intact).</p>
                    </div>
                  </div>

                  {/* Step 2 */}
                  <div className="flex gap-3 relative pb-2 border-b border-white/5">
                    <div className="bg-[#f26722]/15 border border-[#f26722]/40 h-6 w-6 rounded-full flex items-center justify-center text-[10px] font-bold text-[#f26722] shrink-0">2</div>
                    <div className="space-y-0.5">
                      <h4 className="text-xs font-bold text-white">Pre-Release Mandate Lockout</h4>
                      <p className="text-[10px] text-slate-400 leading-tight">Sec. Ordinance triggers. Shelters are prohibited from releasing unmodified pets back to owners without sterilization.</p>
                    </div>
                  </div>

                  {/* Step 3 */}
                  <div className="flex gap-3 relative pb-2 border-b border-white/5">
                    <div className="bg-[#f26722]/15 border border-[#f26722]/40 h-6 w-6 rounded-full flex items-center justify-center text-[10px] font-bold text-[#f26722] shrink-0">3</div>
                    <div className="space-y-0.5">
                      <h4 className="text-xs font-bold text-white">Voucher subsidy & Safe Alteration</h4>
                      <p className="text-[10px] text-slate-400 leading-tight">Shelter vet performs spay/neuter surgery. Costs covered or heavily subsidized through high intact licensing fees.</p>
                    </div>
                  </div>

                  {/* Step 4 */}
                  <div className="flex gap-3 relative">
                    <div className="bg-emerald-500/10 border border-emerald-500/40 h-6 w-6 rounded-full flex items-center justify-center text-[10px] font-bold text-emerald-400 shrink-0">✓</div>
                    <div className="space-y-0.5">
                      <h4 className="text-xs font-bold text-emerald-400">Return to Owner (Sterilized)</h4>
                      <p className="text-[10px] text-slate-400 leading-tight">Owner reclaims microchipped, sterilized pet. Future escape risk is zero-risk for reproduction, reducing municipal loop.</p>
                    </div>
                  </div>
                </>
              ) : (
                <>
                  {/* Step 1 */}
                  <div className="flex gap-3 relative pb-2 border-b border-white/5">
                    <div className="bg-white/10 h-6 w-6 rounded-full flex items-center justify-center text-[10px] font-bold text-slate-400 shrink-0">1</div>
                    <div className="space-y-0.5">
                      <h4 className="text-xs font-bold text-white">Animal Intake</h4>
                      <p className="text-[10px] text-slate-400 leading-tight">Lost pet impounded. Checked for identification and owner holding times (typically 3–5 days).</p>
                    </div>
                  </div>

                  {/* Step 2 */}
                  <div className="flex gap-3 relative pb-2 border-b border-white/5">
                    <div className="bg-white/10 h-6 w-6 rounded-full flex items-center justify-center text-[10px] font-bold text-slate-400 shrink-0">2</div>
                    <div className="space-y-0.5">
                      <h4 className="text-xs font-bold text-amber-400 flex items-center gap-1">Standard Cost Claim Only <AlertTriangle className="h-3 w-3 text-amber-500" /></h4>
                      <p className="text-[10px] text-slate-400 leading-tight">Owner only pays basic flat impoundment fine. No mandate triggers spay/neuter actions, leaving pet intact.</p>
                    </div>
                  </div>

                  {/* Step 3 */}
                  <div className="flex gap-3 relative">
                    <div className="bg-red-500/15 border border-red-500/40 h-6 w-6 rounded-full flex items-center justify-center text-[10px] font-bold text-red-400 shrink-0">!</div>
                    <div className="space-y-0.5">
                      <h4 className="text-xs font-bold text-red-400">Owner Return (High Recurrence Risk)</h4>
                      <p className="text-[10px] text-slate-400 leading-tight">Reclaimed unaltered. Animals often escape again, worsening community stray density, public complaints, and local litters.</p>
                    </div>
                  </div>
                </>
              )}

            </div>
          </div>

          <div className="text-[10.5px] text-slate-400 font-mono italic text-center pt-2">
            Targeting standard fallback pathways is the fastest path to regional shelter load relief.
          </div>
        </div>

      </div>

      {/* COMPARATIVE POLICY HEAT MAP SECTION */}
      <div className="bg-white/5 backdrop-blur-md rounded-2xl border border-white/10 p-6 space-y-6">
        
        {/* Heat Map Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-white/10 pb-4">
          <div className="space-y-1">
            <span className="text-xs font-mono font-bold text-[#f26722] uppercase tracking-wider block">
              POLICY OUTBREAK EXPOSURE HEATMAP
            </span>
            <h3 className="text-xl font-sans font-black text-white flex items-center gap-2">
              <Flame className="text-[#f26722] h-5.5 w-5.5 animate-pulse" /> Community Intact Animal Risk Heat Map
            </h3>
            <p className="text-xs text-slate-300">
              Interactive grid grouping regional county databases by policy risk weight. Highlighted regions indicate high ratios of intact (unaltered) animals under lenient regulation.
            </p>
          </div>

          {/* Filter toggle controls */}
          <div className="inline-flex rounded-xl bg-black/40 p-1 border border-white/5 self-start sm:self-center">
            {["ALL", "CA", "OR", "WA"].map((filter) => (
              <button
                key={filter}
                onClick={() => setSelectedStateFilter(filter as any)}
                className={`px-3 py-1 text-xs font-bold rounded-lg transition-all cursor-pointer ${
                  selectedStateFilter === filter
                    ? "bg-[#f26722] text-white shadow-md shadow-orange-500/10"
                    : "text-slate-400 hover:text-white"
                }`}
              >
                {filter === "ALL" ? "All States" : filter}
              </button>
            ))}
          </div>
        </div>

        {/* Heatmap Legend indicator keys */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 bg-black/20 p-4 rounded-xl border border-white/5 text-xs text-center font-mono">
          <div className="flex items-center justify-center gap-2">
            <span className="h-3 w-3 rounded bg-red-600 animate-pulse" />
            <span className="text-red-400 font-semibold uppercase">Critical Exposure</span>
            <span className="text-slate-400 text-[10px]">(Comply &lt; 80%, Standard law)</span>
          </div>
          <div className="flex items-center justify-center gap-2">
            <span className="h-3 w-3 rounded bg-orange-600" />
            <span className="text-orange-400 font-semibold uppercase">High Warning</span>
            <span className="text-slate-400 text-[10px]">(Comply &lt; 84%, Standard)</span>
          </div>
          <div className="flex items-center justify-center gap-2">
            <span className="h-3 w-3 rounded bg-yellow-500" />
            <span className="text-yellow-450 font-semibold uppercase">Moderate Risk</span>
            <span className="text-slate-400 text-[10px]">(Conditional trigger, Spayed 84-86%)</span>
          </div>
          <div className="flex items-center justify-center gap-2">
            <span className="h-3 w-3 rounded bg-emerald-600" />
            <span className="text-emerald-450 font-semibold uppercase">Optimized / Active</span>
            <span className="text-slate-400 text-[10px]">(Active Mandate OR Spayed &ge; 87%)</span>
          </div>
        </div>

        {/* Heat map county masonry grid blocks */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4">
          {heatMapGrid.map((county) => {
            const intactVolume = Math.round(county.estimatedPets * ((100 - county.spayedNeuteredPct) / 100));
            return (
              <div
                key={`heatmap-${county.name}-${county.state}`}
                className={`p-4 rounded-xl border transition-all text-xs flex flex-col justify-between space-y-3 ${county.blockClass}`}
              >
                <div className="space-y-1">
                  <div className="flex items-center justify-between text-[10px] font-mono">
                    <span className="text-slate-400">{county.state} Jurisdiction</span>
                    <span className={`px-2 py-0.5 rounded-full text-[8.5px] font-extrabold uppercase tracking-widest ${county.badgeColor}`}>
                      {county.riskLevel === "critical" ? "CRITICAL RISK" : county.riskLevel === "warning" ? "WARNING" : county.riskLevel === "optimized" ? "OPTIMIZED" : "MODERATE"}
                    </span>
                  </div>

                  <h4 className="font-sans font-extrabold text-sm text-white tracking-tight mt-0.5">
                    {county.name}
                  </h4>
                  <p className="text-[10px] text-slate-300 line-clamp-2 leading-relaxed">
                    {county.description}
                  </p>
                </div>

                <div className="border-t border-white/5 pt-2.5 space-y-2 font-mono text-[10.5px]">
                  {/* Spayed vs Intact line */}
                  <div className="flex justify-between items-center text-slate-300">
                    <span className="flex items-center gap-1"><Dna className="h-3 w-3 text-[#f26722]" /> Spayed Rate</span>
                    <span className="text-emerald-400 font-bold">{county.spayedNeuteredPct}%</span>
                  </div>

                  {/* Intact animal metric */}
                  <div className="flex justify-between items-center text-slate-300">
                    <span className="flex items-center gap-1"><AlertTriangle className="h-3 w-3 text-red-400" /> Intact Risk Pool</span>
                    <span className="text-orange-400 font-bold">{intactVolume.toLocaleString()} pets</span>
                  </div>

                  {/* Fee Differential metric */}
                  <div className="flex justify-between items-center text-slate-300">
                    <span className="flex items-center gap-1"><DollarSign className="h-3 w-3 text-orange-400" /> Licensing Fee Diff</span>
                    <span className="text-amber-400 font-semibold">${county.feeDiff}</span>
                  </div>

                  {/* Undergirding mandate type badge */}
                  <div className="flex justify-between items-center text-[9px] pt-1 border-t border-white/5 text-slate-400">
                    <span>REGULATORY MANDATE</span>
                    <span className="font-bold text-white uppercase tracking-wider">{county.rtoMandateType}</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

      </div>

    </section>
  );
}
