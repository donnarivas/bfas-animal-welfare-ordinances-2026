/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useMemo } from "react";
import { allCounties } from "../data/mandateData";
import { CountyData } from "../types";
import {
  Target,
  Sliders,
  AlertTriangle,
  TrendingUp,
  FileText,
  Percent,
  Users,
  Shield,
  Briefcase,
  ChevronRight,
  Sparkles,
  Search,
  CheckCircle,
  HelpCircle
} from "lucide-react";

export default function TargetAuditScope() {
  // Configurable sliders state
  const [maxSpayPower, setMaxSpayPower] = useState<number>(85); // Counties <= 85% spayed/neutered compliance rate
  const [minPopulation, setMinPopulation] = useState<number>(100000); // Counties with population >= 100k
  const [targetMandateTypes, setTargetMandateTypes] = useState<string[]>([
    "Standard",
    "Dangerous Only",
    "Conditional"
  ]); // Filter standard/unaltered and dangerous-only on default

  // Campaign objective selection
  const [campaignFocus, setCampaignFocus] = useState<"standard-upgrade" | "fee-reform" | "high-risk-outreach">("standard-upgrade");

  // Track the designated "activated county" within the scoped targets for custom campaign brief generation
  const [focusedTargetCountyName, setFocusedTargetCountyName] = useState<string>("");

  // Toggle RTO Mandate type checkboxes
  const handleToggleMandateType = (type: string) => {
    if (targetMandateTypes.includes(type)) {
      setTargetMandateTypes(targetMandateTypes.filter((t) => t !== type));
    } else {
      setTargetMandateTypes([...targetMandateTypes, type]);
    }
  };

  // Perform audit selection logic on the raw county data
  const scopedTargets = useMemo(() => {
    return allCounties.filter((county) => {
      // 1. Spay/neuter rate <= maximum filter rate
      if (county.spayedNeuteredPct > maxSpayPower) return false;

      // 2. Population >= minimum population
      if (county.population < minPopulation) return false;

      // 3. Current Mandate type matches selected target filters
      if (targetMandateTypes.length > 0 && !targetMandateTypes.includes(county.rtoMandateType)) {
        return false;
      }

      return true;
    });
  }, [maxSpayPower, minPopulation, targetMandateTypes]);

  // Default key focus setup when scopedTargets change
  const focusedCounty = useMemo(() => {
    if (scopedTargets.length === 0) return null;
    const found = scopedTargets.find((c) => c.name === focusedTargetCountyName);
    return found || scopedTargets[0];
  }, [scopedTargets, focusedTargetCountyName]);

  // Sum stats across scoped targets
  const aggregateMetrics = useMemo(() => {
    const totalPop = scopedTargets.reduce((acc, curr) => acc + curr.population, 0);
    const totalPets = scopedTargets.reduce((acc, curr) => acc + curr.estimatedPets, 0);
    const totalUnaltered = scopedTargets.reduce((acc, curr) => {
      const intactPets = Math.round(curr.estimatedPets * ((100 - curr.spayedNeuteredPct) / 100));
      return acc + intactPets;
    }, 0);

    return {
      totalPop,
      totalPets,
      totalUnaltered,
      averageCompliance: scopedTargets.length > 0
        ? Math.round(scopedTargets.reduce((acc, curr) => acc + curr.spayedNeuteredPct, 0) / scopedTargets.length)
        : 0
    };
  }, [scopedTargets]);

  // Campaign letter planner generation based on focus choice and currently focused county
  const campaignOutline = useMemo(() => {
    if (!focusedCounty) return null;

    const baseUnaltered = Math.round(focusedCounty.estimatedPets * ((100 - focusedCounty.spayedNeuteredPct) / 100));
    const feeDiffInfo = (() => {
      const intact = typeof focusedCounty.licensingFeeIntact === "number"
        ? focusedCounty.licensingFeeIntact
        : parseFloat(String(focusedCounty.licensingFeeIntact).replace(/[^0-9.]/g, "")) || 0;
      const altered = typeof focusedCounty.licensingFeeAltered === "number"
        ? focusedCounty.licensingFeeAltered
        : parseFloat(String(focusedCounty.licensingFeeAltered).replace(/[^0-9.]/g, "")) || 0;
      return intact - altered;
    })();

    switch (campaignFocus) {
      case "standard-upgrade":
        return {
          title: "Standard-to-Active RTO Upgrade Brief",
          targetAction: `Draft County Resolution to amend ${focusedCounty.codeSection || "Municipal Title 6"}`,
          problemStatement: `${focusedCounty.name} restricts alterations strictly to conditional/standard rules, leaving ${baseUnaltered.toLocaleString()} intact companion animals lacking a pre-release sterilization trigger.`,
          solutionStrategy: `Propose an uncodified amendment requiring pre-release sterilization upon first repeat run-at-large custody, modeling Fresno's licensing waiver to prevent low-income pet surrender.`,
          lobbyLeverage: `Leverage the ${focusedCounty.spayedNeuteredPct}% average alter rate. Boosting this by 8% via active pre-release controls will drive shelter intake metrics down by roughly 17% in 18 months.`
        };
      case "fee-reform":
        return {
          title: "Economic Incentive Fee Restructure",
          targetAction: `Lobby County Commissioners for dynamic fee adjustment differentials`,
          problemStatement: `The current licensing fee differential is $${feeDiffInfo}.00 (Intact: ${focusedCounty.licensingFeeIntact} vs Altered: ${focusedCounty.licensingFeeAltered}). Studies prove a differential of at least $40.00 is required to stimulate voluntary owner compliance.`,
          solutionStrategy: `Incorporate a tiered licensing model. Triple the intact pricing while lowering the altered price, creating an instant incentive offset for county veterinary partners.`,
          lobbyLeverage: `Establishing an enhanced $50 differential funds a dedicated spay/neuter co-pay trust. This directly covers low-income veterinary service access with zero general-fund drains.`
        };
      case "high-risk-outreach":
        return {
          title: "Targeted Spay/Neuter Resource Blitz",
          targetAction: `Direct mobile surgery vans to high-volume shelter intake zip codes`,
          problemStatement: `With ${baseUnaltered.toLocaleString()} estimated intact pets, ${focusedCounty.name} holds elevated shelter births. The lack of active pre-release castration mandates continues local municipal shelter overcrowding.`,
          solutionStrategy: `Coordinate with veterinary clinics for field pop-up networks to target areas containing low licensing compliance. Provide immediate microchipping alongside free procedures.`,
          lobbyLeverage: `Focusing mobile intervention directly bypasses operational budget blockages while lowering total stray pickup complaints for municipal officers.`
        };
      default:
        return null;
    }
  }, [focusedCounty, campaignFocus]);

  return (
    <section id="target-audit-scope-panel" className="bg-white/5 backdrop-blur-md rounded-2xl border border-white/10 p-6 space-y-6">
      
      {/* Scope Header */}
      <div className="space-y-2 border-b border-white/10 pb-5">
        <div className="flex items-center justify-between">
          <span className="text-xs font-mono font-bold text-[#f26722] uppercase tracking-wider block">
            STRATEGIC ADVOCACY TRACKER
          </span>
          <span className="bg-[#f26722]/10 text-[#f26722] text-[9.5px] px-2 py-0.5 rounded font-bold font-mono border border-[#f26722]/30 flex items-center gap-1">
            <Target className="h-3 w-3" /> Target Mapping Mode
          </span>
        </div>
        <h2 className="text-2xl font-sans font-black text-white tracking-tight flex items-center gap-2">
          <Target className="text-[#f26722] h-6 w-6" /> Targeted Policy Scoping Desk
        </h2>
        <p className="text-sm text-slate-300">
          Define dynamic demographic, compliance, and regulatory parameter thresholds to narrow down high-reward county campaigns in the Pacific Northwest.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        
        {/* Left Interactive Control Box: 5 cols */}
        <div className="lg:col-span-5 space-y-5 bg-white/5 p-5 rounded-2xl border border-white/5">
          <h3 className="text-xs font-mono font-bold text-[#f26722] uppercase tracking-widest flex items-center gap-1.5">
            <Sliders className="h-4 w-4" /> Scope Parameters
          </h3>

          <div className="space-y-4">
            
            {/* 1. Maximum Spay Neuter Compliance Slider */}
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs">
                <span className="text-slate-300">Maximum Spay/Neuter Rate</span>
                <span className="text-[#f26722] font-mono font-bold">≤ {maxSpayPower}%</span>
              </div>
              <input
                type="range"
                min="70"
                max="95"
                value={maxSpayPower}
                onChange={(e) => setMaxSpayPower(Number(e.target.value))}
                className="w-full accent-[#f26722] bg-white/10 h-1.5 rounded-lg appearance-none cursor-pointer"
              />
              <p className="text-[10px] text-slate-400">
                Scopes counties exhibiting sub-optimal or moderate compliance rates lacking consistent regulation.
              </p>
            </div>

            {/* 2. Minimum Human Population Slider */}
            <div className="space-y-1.5 pt-1">
              <div className="flex justify-between text-xs">
                <span className="text-slate-300">Minimum Human Population</span>
                <span className="text-[#f26722] font-mono font-bold">≥ {minPopulation.toLocaleString()}</span>
              </div>
              <input
                type="range"
                min="1000"
                max="1000000"
                step="5000"
                value={minPopulation}
                onChange={(e) => setMinPopulation(Number(e.target.value))}
                className="w-full accent-[#f26722] bg-white/10 h-1.5 rounded-lg appearance-none cursor-pointer"
              />
              <p className="text-[10px] text-slate-400">
                Lobbying larger municipalities delivers disproportionate reductions in regional shelter stray intakes.
              </p>
            </div>

            {/* 3. Target Mandate Style Checklist */}
            <div className="space-y-2 pt-1">
              <span className="block text-xs text-slate-300">Included Current RTO Statuses</span>
              <div className="grid grid-cols-2 gap-2 text-xs">
                {[
                  { key: "Standard", label: "Standard Cost-Rec" },
                  { key: "Dangerous Only", label: "Dangerous Only" },
                  { key: "Conditional", label: "Conditional/Triggers" },
                  { key: "Active", label: "Pre-Release Active" }
                ].map((item) => {
                  const isChecked = targetMandateTypes.includes(item.key);
                  return (
                    <button
                      type="button"
                      key={item.key}
                      onClick={() => handleToggleMandateType(item.key)}
                      className={`flex items-center gap-2 p-2 rounded-xl text-left border transition-all ${
                        isChecked
                          ? "bg-[#f26722]/15 border-[#f26722]/40 text-white font-bold"
                          : "bg-white/5 border-white/5 text-slate-400 hover:text-slate-200"
                      }`}
                    >
                      <span className={`h-3 w-3 rounded-sm flex items-center justify-center shrink-0 border ${
                        isChecked ? "bg-[#f26722] border-[#f26722]" : "border-slate-500"
                      }`}>
                        {isChecked && (
                          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="4" className="w-2.5 h-2.5 text-white">
                            <polyline points="20 6 9 17 4 12" />
                          </svg>
                        )}
                      </span>
                      <span className="truncate">{item.label}</span>
                    </button>
                  );
                })}
              </div>
              <p className="text-[10px] text-slate-400 pt-0.5">
                Focus on jurisdictions that lack fully operational spay/neuter redemption requirements.
              </p>
            </div>

          </div>

          {/* Results Summary Ribbon */}
          <div className="bg-[#f26722]/5 border border-[#f26722]/15 rounded-xl p-3.5 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs text-slate-300 font-semibold uppercase font-mono">Scoped Count</span>
              <span className="bg-[#f26722] text-white text-xs px-2.5 py-0.5 rounded-full font-bold font-mono">
                {scopedTargets.length} Counties Met Scope
              </span>
            </div>

            {scopedTargets.length > 0 ? (
              <div className="grid grid-cols-2 gap-2 text-center border-t border-[#f26722]/10 pt-3">
                <div>
                  <span className="text-[9px] uppercase font-mono block text-slate-400">Est. Intact Pets Scoped</span>
                  <p className="text-sm font-mono font-extrabold text-[#f26722] mt-0.5">
                    {aggregateMetrics.totalUnaltered.toLocaleString()}
                  </p>
                </div>
                <div>
                  <span className="text-[9px] uppercase font-mono block text-slate-400">Average Alter Rate</span>
                  <p className="text-sm font-mono font-extrabold text-emerald-400 mt-0.5">
                    {aggregateMetrics.averageCompliance}%
                  </p>
                </div>
              </div>
            ) : (
              <p className="text-[10px] text-rose-300 leading-normal font-medium">
                No counties currently fit these specific targets. Adjust the sliders above to widen your programmatic scope.
              </p>
            )}
          </div>
        </div>

        {/* Right Dashboard Scope Outputs: 7 cols */}
        <div className="lg:col-span-7 space-y-6">
          
          {/* Target Listing Block */}
          <div className="bg-white/5 rounded-2xl border border-white/10 p-5 space-y-4">
            <h3 className="text-sm font-sans font-bold text-white tracking-tight flex items-center gap-1.5 justify-between">
              <span className="flex items-center gap-1.5">
                <FileText className="text-[#f26722] h-4.5 w-4.5" /> Identified High-Impact Targets
              </span>
              <span className="text-[10px] font-mono font-bold text-slate-400 uppercase">
                Sorted by County Size
              </span>
            </h3>

            {scopedTargets.length > 0 ? (
              <div className="space-y-2 max-h-[220px] overflow-y-auto pr-1">
                {scopedTargets
                  .sort((a, b) => b.population - a.population)
                  .map((county) => {
                    const isActivated = focusedCounty?.name === county.name && focusedCounty?.state === county.state;
                    const intactVolume = Math.round(county.estimatedPets * ((100 - county.spayedNeuteredPct) / 100));
                    
                    return (
                      <button
                        key={`${county.name}-${county.state}`}
                        onClick={() => setFocusedTargetCountyName(county.name)}
                        className={`w-full text-left p-3 rounded-xl border text-xs flex items-center justify-between transition-all cursor-pointer ${
                          isActivated
                            ? "bg-[#f26722]/15 border-[#f26722]/40 text-white"
                            : "bg-white/5 border-white/5 text-slate-300 hover:bg-white/10 hover:border-white/10"
                        }`}
                      >
                        <div className="space-y-0.5">
                          <p className="font-bold font-sans">
                            {county.name}, {county.state}
                          </p>
                          <div className="flex items-center gap-2 font-mono text-[10px] text-slate-400">
                            <span>Pop: {(county.population).toLocaleString()}</span>
                            <span>•</span>
                            <span className="text-orange-300 font-semibold">{intactVolume.toLocaleString()} intact dogs/cats</span>
                          </div>
                        </div>

                        <div className="flex items-center gap-2">
                          <span className={`inline-block px-1.5 py-0.5 rounded text-[9px] font-bold uppercase tracking-wider font-mono ${
                            county.rtoMandateType === "Standard"
                              ? "bg-rose-500/10 text-rose-300 border border-rose-500/10"
                              : county.rtoMandateType === "Dangerous Only"
                              ? "bg-purple-500/10 text-purple-300 border border-purple-500/10"
                              : "bg-orange-500/10 text-orange-300 border border-orange-500/10"
                          }`}>
                            {county.rtoMandateType}
                          </span>
                          <ChevronRight className={`h-3.5 w-3.5 ${isActivated ? "text-[#f26722] translate-x-0.5" : "text-slate-500"}`} />
                        </div>
                      </button>
                    );
                  })}
              </div>
            ) : (
              <div className="py-8 text-center text-slate-400 text-xs bg-white/5 rounded-xl border border-dashed border-white/10">
                No priority targets detected within current filter ranges.
              </div>
            )}
          </div>

          {/* Campaign Action Designer (Only visible if target is focused) */}
          {focusedCounty && campaignOutline && (
            <div className="bg-[#f26722]/5 rounded-2xl border border-[#f26722]/15 p-5 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#f26722]/10 pb-3">
                <div className="space-y-0.5">
                  <span className="bg-[#f26722] text-white text-[8px] px-2 py-0.5 rounded font-mono font-bold uppercase tracking-wider">
                    FOCUSED TARGET BRIEF
                  </span>
                  <h4 className="font-sans font-bold text-white text-base">
                    Active Lobby Profile: {focusedCounty.name} ({focusedCounty.state})
                  </h4>
                </div>

                {/* Campaign Strategy selection tabs */}
                <div className="flex gap-1 bg-black/30 p-1 rounded-xl">
                  {[
                    { key: "standard-upgrade", label: "Upgrade Law" },
                    { key: "fee-reform", label: "Reform Fees" },
                    { key: "high-risk-outreach", label: "Resource Blitz" }
                  ].map((tab) => (
                    <button
                      key={tab.key}
                      onClick={() => setCampaignFocus(tab.key as any)}
                      className={`px-2.5 py-1 text-[10px] rounded-lg transition-all font-semibold cursor-pointer ${
                        campaignFocus === tab.key
                          ? "bg-[#f26722] text-white"
                          : "text-slate-400 hover:text-white"
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Dynamic campaign planner cards details */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                
                {/* Tactical Problem Card */}
                <div className="bg-white/5 p-4 rounded-xl border border-white/5 space-y-1.5">
                  <span className="text-[10px] font-mono font-bold text-rose-300 uppercase block tracking-wider">
                    Strategic Policy Bottleneck
                  </span>
                  <p className="text-xs text-slate-200 leading-relaxed font-sans">
                    {campaignOutline.problemStatement}
                  </p>
                </div>

                {/* Tactical Remedy Card */}
                <div className="bg-white/5 p-4 rounded-xl border border-white/5 space-y-1.5">
                  <span className="text-[10px] font-mono font-bold text-emerald-300 uppercase block tracking-wider">
                    Recommended Policy Remedy
                  </span>
                  <p className="text-xs text-slate-200 leading-relaxed font-sans">
                    {campaignOutline.solutionStrategy}
                  </p>
                </div>

                {/* Direct Lobby Leverage Card */}
                <div className="col-span-1 sm:col-span-2 bg-[#f26722]/10 p-4 rounded-xl border border-[#f26722]/20 space-y-2">
                  <div className="flex items-center gap-1.5">
                    <Sparkles className="h-4 w-4 text-[#f26722] animate-pulse" />
                    <span className="text-xs font-mono font-extrabold text-[#f26722] uppercase tracking-wider">
                      Lobby Outreach Leverage Point
                    </span>
                  </div>
                  <p className="text-xs text-slate-100 leading-relaxed font-medium font-sans">
                    {campaignOutline.lobbyLeverage}
                  </p>
                </div>
              </div>

              {/* General Policy lesson citation */}
              <div className="text-[10px] text-slate-400 font-sans flex items-center justify-between pt-1 border-t border-white/5">
                <span className="flex items-center gap-1 font-mono">
                  <Briefcase className="h-3 w-3 text-[#f26722]" /> Code Reference: {focusedCounty.codeSection || "Title 6"}
                </span>
                <span className="flex items-center gap-1 font-mono">
                  <Percent className="h-3- w-3 text-emerald-400" /> Altered: {focusedCounty.spayedNeuteredPct}%
                </span>
              </div>
            </div>
          )}

        </div>

      </div>

    </section>
  );
}
