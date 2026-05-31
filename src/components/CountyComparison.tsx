/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useMemo, useEffect } from "react";
import { allCounties } from "../data/mandateData";
import { CountyData } from "../types";
import {
  Scale,
  ArrowLeftRight,
  ShieldAlert,
  ShieldCheck,
  DollarSign,
  Clock,
  Briefcase,
  Layers,
  Heart,
  Percent,
  TrendingDown
} from "lucide-react";

interface CountyComparisonProps {
  selectedState?: "CA" | "OR" | "WA";
}

export default function CountyComparison({ selectedState = "CA" }: CountyComparisonProps) {
  // Sort counties alphabetically for clean dropdown lists
  const sortedCounties = useMemo(() => {
    return [...allCounties].sort((a, b) => {
      const stateDiff = a.state.localeCompare(b.state);
      if (stateDiff !== 0) return stateDiff;
      return a.name.localeCompare(b.name);
    });
  }, []);

  // Initialize selected counties of interest
  const [countyAName, setCountyAName] = useState<string>("");
  const [countyBName, setCountyBName] = useState<string>("");

  // Default selection when state changes
  useEffect(() => {
    const listForState = sortedCounties.filter(c => c.state === selectedState);
    if (listForState.length >= 2) {
      // Find one active/conditional and one standard if possible to show a good comparison
      const modelCounty = listForState.find(c => c.rtoMandateType === "Active" || c.rtoMandateType === "Conditional") || listForState[0];
      const comparisonCounty = listForState.find(c => c.name !== modelCounty.name && c.rtoMandateType === "Standard") || listForState[1];
      
      setCountyAName(modelCounty.name + ` (${modelCounty.state})`);
      setCountyBName(comparisonCounty.name + ` (${comparisonCounty.state})`);
    } else if (sortedCounties.length >= 2) {
      setCountyAName(sortedCounties[0].name + ` (${sortedCounties[0].state})`);
      setCountyBName(sortedCounties[1].name + ` (${sortedCounties[1].state})`);
    }
  }, [selectedState, sortedCounties]);

  // Find the county objects
  const countyA = useMemo(() => {
    return sortedCounties.find(
      (c) => `${c.name} (${c.state})` === countyAName
    );
  }, [countyAName, sortedCounties]);

  const countyB = useMemo(() => {
    return sortedCounties.find(
      (c) => `${c.name} (${c.state})` === countyBName
    );
  }, [countyBName, sortedCounties]);

  // Calculations for Altered vs Intact differentials
  const getLicensingMetrics = (county?: CountyData) => {
    if (!county) return { intact: 0, altered: 0, delta: 0 };
    const intactVal = typeof county.licensingFeeIntact === "number"
      ? county.licensingFeeIntact
      : parseFloat(String(county.licensingFeeIntact).replace(/[^0-9.]/g, "")) || 0;
    const alteredVal = typeof county.licensingFeeAltered === "number"
      ? county.licensingFeeAltered
      : parseFloat(String(county.licensingFeeAltered).replace(/[^0-9.]/g, "")) || 0;
    return {
      intact: intactVal,
      altered: alteredVal,
      delta: Math.max(0, intactVal - alteredVal),
    };
  };

  const metricsA = useMemo(() => getLicensingMetrics(countyA), [countyA]);
  const metricsB = useMemo(() => getLicensingMetrics(countyB), [countyB]);

  // Advocacy recommendations generator based on the mandate type comparison
  const getAdvocacyOutlook = (county?: CountyData) => {
    if (!county) return "";
    switch (county.rtoMandateType) {
      case "Active":
        return "Model Policy: The pre-release sterilization mandate serves as a strong blueprint. Focus advocacy on maintaining low-income sliding-scale spay/neuter copay vouchers to ensure high compliance without creating barriers.";
      case "Conditional":
        return "Opportunity Area: Current rules only activate sterilization on repeat impounds. Lobby for the Fresno/Solano standard: trigger pre-release sterilization immediately on the first impoundment if the pet is found unlicensed.";
      case "Dangerous Only":
        return "High Leverage Target: Broaden the sterilization requirements beyond 'dangerous dog' declarations to include standard run-at-large repeat citations. Introduce a refundable compliance deposit model.";
      default:
        return "Emergency Priority: Currently relies on default state fallback models with no sterilization authorization. Best Friends target: introduce repeat impoundment trigger clauses and establish a spay/neuter local trust fund.";
    }
  };

  return (
    <section id="county-comparison-section" className="space-y-6">
      <div className="bg-white/5 backdrop-blur-md rounded-2xl border border-white/10 p-6">
        
        {/* Header Section */}
        <div className="space-y-2 pb-5 border-b border-white/10">
          <span className="text-xs font-mono font-bold text-[#f26722] uppercase tracking-wider block">
            ADVOCACY ANALYSIS SUITE
          </span>
          <h2 className="text-2xl font-sans font-bold text-white tracking-tight flex items-center gap-2">
            <Scale className="text-[#f26722] h-6 w-6" /> County Side-by-Side Comparison Desk
          </h2>
          <p className="text-sm text-slate-300">
            Compare legal frameworks, licensing fee structures, and return-to-owner triggers to pinpoint policy leverage points and design target campaigns.
          </p>
        </div>

        {/* Dropdowns Selector Row */}
        <div className="grid grid-cols-1 md:grid-cols-11 gap-4 items-center my-6">
          <div className="md:col-span-5 space-y-1.5">
            <label htmlFor="county-a-select" className="block text-xs font-mono text-slate-400 font-bold uppercase tracking-wider">
              Primary County (A)
            </label>
            <select
              id="county-a-select"
              value={countyAName}
              onChange={(e) => setCountyAName(e.target.value)}
              className="w-full bg-[#1c1c1e]/90 text-white border border-white/10 rounded-xl p-3 text-sm focus:border-[#f26722] focus:ring-1 focus:ring-[#f26722] transition-colors cursor-pointer"
            >
              {sortedCounties.map((c) => {
                const optVal = `${c.name} (${c.state})`;
                return (
                  <option key={`a-${optVal}`} value={optVal}>
                    {c.state} — {c.name} ({c.rtoMandateType})
                  </option>
                );
              })}
            </select>
          </div>

          <div className="md:col-span-1 flex justify-center text-slate-500 pt-5 md:pt-0">
            <ArrowLeftRight className="h-5 w-5 text-[#f26722]" />
          </div>

          <div className="md:col-span-5 space-y-1.5">
            <label htmlFor="county-b-select" className="block text-xs font-mono text-slate-400 font-bold uppercase tracking-wider">
              Comparison County (B)
            </label>
            <select
              id="county-b-select"
              value={countyBName}
              onChange={(e) => setCountyBName(e.target.value)}
              className="w-full bg-[#1c1c1e]/90 text-white border border-white/10 rounded-xl p-3 text-sm focus:border-[#f26722] focus:ring-1 focus:ring-[#f26722] transition-colors cursor-pointer"
            >
              {sortedCounties.map((c) => {
                const optVal = `${c.name} (${c.state})`;
                return (
                  <option key={`b-${optVal}`} value={optVal}>
                    {c.state} — {c.name} ({c.rtoMandateType})
                  </option>
                );
              })}
            </select>
          </div>
        </div>

        {/* Side-by-Side Analysis Render */}
        {countyA && countyB ? (
          <div className="overflow-x-auto rounded-xl border border-white/10">
            <table className="w-full border-collapse text-left text-sm text-slate-200">
              <thead>
                <tr className="bg-white/5 border-b border-white/10 text-xs font-mono uppercase tracking-wider text-slate-400">
                  <th className="p-4 w-1/4">Comparison Parameter</th>
                  <th className="p-4 w-3/8 text-left text-white font-bold bg-[#f26722]/10 border-r border-white/5">
                    County A: {countyA.name} ({countyA.state})
                  </th>
                  <th className="p-4 w-3/8 text-left text-white font-bold">
                    County B: {countyB.name} ({countyB.state})
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                
                {/* 1. RTO policy type */}
                <tr>
                  <td className="p-4 font-semibold text-slate-300 flex items-center gap-2">
                    <Layers className="h-4 w-4 text-[#f26722]" /> RTO Mandate Style
                  </td>
                  <td className="p-4 bg-[#f26722]/5 border-r border-white/5">
                    <span
                      className={`inline-block px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                        countyA.rtoMandateType === "Active"
                          ? "bg-rose-500/10 text-rose-300 border border-rose-500/20"
                          : countyA.rtoMandateType === "Conditional"
                          ? "bg-orange-500/10 text-orange-300 border border-orange-500/20"
                          : countyA.rtoMandateType === "Dangerous Only"
                          ? "bg-amber-500/10 text-amber-300 border border-amber-500/20"
                          : "bg-white/10 text-slate-300 border border-white/10"
                      }`}
                    >
                      {countyA.rtoMandateType === "Active" ? "Pre-Release Sterilization" : countyA.rtoMandateType}
                    </span>
                  </td>
                  <td className="p-4">
                    <span
                      className={`inline-block px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                        countyB.rtoMandateType === "Active"
                          ? "bg-rose-500/10 text-rose-300 border border-rose-500/20"
                          : countyB.rtoMandateType === "Conditional"
                          ? "bg-orange-500/10 text-orange-300 border border-orange-500/20"
                          : countyB.rtoMandateType === "Dangerous Only"
                          ? "bg-amber-500/10 text-amber-300 border border-amber-500/20"
                          : "bg-white/10 text-slate-300 border border-white/10"
                      }`}
                    >
                      {countyB.rtoMandateType === "Active" ? "Pre-Release Sterilization" : countyB.rtoMandateType}
                    </span>
                  </td>
                </tr>

                {/* 2. Mandatory Sterilization Flag */}
                <tr>
                  <td className="p-4 font-semibold text-slate-300 flex items-center gap-2">
                    <ShieldCheck className="h-4 w-4 text-[#f26722]" /> Forced Pre-Release Alteration?
                  </td>
                  <td className="p-4 bg-[#f26722]/5 border-r border-white/5 font-sans">
                    {countyA.highlightSterilisationFocus ? (
                      <span className="flex items-center gap-1.5 text-xs text-rose-300 font-bold">
                        <ShieldAlert className="h-4 w-4 text-rose-400" /> Yes (Active Lockout Enforced)
                      </span>
                    ) : (
                      <span className="text-slate-400 text-xs">No (Optional / Voluntarily Alter)</span>
                    )}
                  </td>
                  <td className="p-4 font-sans">
                    {countyB.highlightSterilisationFocus ? (
                      <span className="flex items-center gap-1.5 text-xs text-rose-300 font-bold">
                        <ShieldAlert className="h-4 w-4 text-rose-400" /> Yes (Active Lockout Enforced)
                      </span>
                    ) : (
                      <span className="text-slate-400 text-xs">No (Optional / Voluntarily Alter)</span>
                    )}
                  </td>
                </tr>

                {/* 3. Code Section */}
                <tr>
                  <td className="p-4 font-semibold text-slate-300 flex items-center gap-2">
                    <Briefcase className="h-4 w-4 text-[#f26722]" /> Code Section Ref.
                  </td>
                  <td className="p-4 font-mono text-xs bg-[#f26722]/5 border-r border-white/5 text-slate-300">
                    {countyA.codeSection}
                  </td>
                  <td className="p-4 font-mono text-xs text-slate-300">
                    {countyB.codeSection}
                  </td>
                </tr>

                {/* 4. Trigger event */}
                <tr>
                  <td className="p-4 font-semibold text-slate-300 flex items-center gap-2">
                    <Layers className="h-4 w-4 text-[#f26722]" /> Mandate Trigger
                  </td>
                  <td className="p-4 bg-[#f26722]/5 border-r border-white/5 text-xs">
                    {countyA.triggerThreshold}
                  </td>
                  <td className="p-4 text-xs">
                    {countyB.triggerThreshold}
                  </td>
                </tr>

                {/* 5. Intact vs Altered Fees */}
                <tr>
                  <td className="p-4 font-semibold text-slate-300 flex items-center gap-2">
                    <DollarSign className="h-4 w-4 text-[#f26722]" /> Licensing Fees (Intact / Altered)
                  </td>
                  <td className="p-4 bg-[#f26722]/5 border-r border-white/5 text-xs font-mono">
                    <span className="text-rose-300 font-bold">{countyA.licensingFeeIntact}</span>
                    <span className="text-slate-400 mx-1">/</span>
                    <span className="text-emerald-300 font-bold">{countyA.licensingFeeAltered}</span>
                  </td>
                  <td className="p-4 text-xs font-mono">
                    <span className="text-rose-300 font-bold">{countyB.licensingFeeIntact}</span>
                    <span className="text-slate-400 mx-1">/</span>
                    <span className="text-emerald-300 font-bold">{countyB.licensingFeeAltered}</span>
                  </td>
                </tr>

                {/* 6. Fee Policy Differential Delta */}
                <tr>
                  <td className="p-4 font-semibold text-slate-300 flex items-center gap-2">
                    <DollarSign className="h-4 w-4 text-[#f26722]" /> Economic Penalty Delta
                  </td>
                  <td className="p-4 bg-[#f26722]/5 border-r border-white/5 font-mono text-xs text-orange-300 font-bold">
                    ${metricsA.delta}.00 savings if altered
                  </td>
                  <td className="p-4 font-mono text-xs text-orange-300 font-bold">
                    ${metricsB.delta}.00 savings if altered
                  </td>
                </tr>

                {/* 7. Lookback period */}
                <tr>
                  <td className="p-4 font-semibold text-slate-300 flex items-center gap-2">
                    <Clock className="h-4 w-4 text-[#f26722]" /> Lookback Period
                  </td>
                  <td className="p-4 bg-[#f26722]/5 border-r border-white/5 text-xs font-mono text-slate-300">
                    {countyA.lookbackPeriod}
                  </td>
                  <td className="p-4 text-xs font-mono text-slate-300">
                    {countyB.lookbackPeriod}
                  </td>
                </tr>

                {/* 8. Repeat infraction rules */}
                <tr>
                  <td className="p-4 font-semibold text-slate-300 flex items-center gap-2">
                    <Clock className="h-4 w-4 text-[#f26722]" /> Repeat Infraction Clause
                  </td>
                  <td className="p-4 bg-[#f26722]/5 border-r border-white/5 text-xs">
                    {countyA.repeatPenalty}
                  </td>
                  <td className="p-4 text-xs">
                    {countyB.repeatPenalty}
                  </td>
                </tr>

                {/* 9. Exemptions list */}
                <tr>
                  <td className="p-4 font-semibold text-slate-300 flex items-center gap-2">
                    <Heart className="h-4 w-4 text-[#f26722]" /> Exemption Escape Valves
                  </td>
                  <td className="p-4 bg-[#f26722]/5 border-r border-white/5">
                    <div className="flex flex-wrap gap-1">
                      {countyA.mandateExemptions.map((ex, index) => (
                        <span key={`ex-a-${index}`} className="bg-white/10 text-[10px] px-2 py-0.5 rounded text-slate-300 border border-white/5">
                          {ex}
                        </span>
                      ))}
                    </div>
                  </td>
                  <td className="p-4">
                    <div className="flex flex-wrap gap-1">
                      {countyB.mandateExemptions.map((ex, index) => (
                        <span key={`ex-b-${index}`} className="bg-white/10 text-[10px] px-2 py-0.5 rounded text-slate-300 border border-white/5">
                          {ex}
                        </span>
                      ))}
                    </div>
                  </td>
                </tr>

                {/* 10. Demographics: Human Pop & Est. Companion Pets */}
                <tr>
                  <td className="p-4 font-semibold text-slate-300 flex items-center gap-2">
                    <TrendingDown className="h-4 w-4 text-[#f26722]" /> Population & Companion Pets
                  </td>
                  <td className="p-4 bg-[#f26722]/5 border-r border-white/5 text-xs">
                    <div className="space-y-1">
                      <p className="font-mono text-slate-300">Human: <strong className="text-white">{(countyA.population).toLocaleString()}</strong></p>
                      <p className="font-mono text-slate-400">Est. Pets: <strong className="text-slate-200">{(countyA.estimatedPets).toLocaleString()}</strong></p>
                    </div>
                  </td>
                  <td className="p-4 text-xs">
                    <div className="space-y-1">
                      <p className="font-mono text-slate-300">Human: <strong className="text-white">{(countyB.population).toLocaleString()}</strong></p>
                      <p className="font-mono text-slate-400">Est. Pets: <strong className="text-slate-200">{(countyB.estimatedPets).toLocaleString()}</strong></p>
                    </div>
                  </td>
                </tr>

                {/* 11. Spay / Neuter Estimated Compliance */}
                <tr>
                  <td className="p-4 font-semibold text-slate-300 flex items-center gap-2">
                    <Percent className="h-4 w-4 text-[#f26722]" /> compliance (Altered Rate / Intact Risk)
                  </td>
                  <td className="p-4 bg-[#f26722]/5 border-r border-white/5">
                    <div className="space-y-1.5">
                      <div className="flex justify-between text-xs font-mono">
                        <span className="text-emerald-400 font-bold">{countyA.spayedNeuteredPct}% Altered</span>
                        <span className="text-rose-400">{100 - countyA.spayedNeuteredPct}% Intact</span>
                      </div>
                      <div className="w-full bg-white/10 rounded-full h-1.5 overflow-hidden">
                        <div className="bg-emerald-400 h-full rounded-full animate-pulse" style={{ width: `${countyA.spayedNeuteredPct}%` }} />
                      </div>
                    </div>
                  </td>
                  <td className="p-4">
                    <div className="space-y-1.5">
                      <div className="flex justify-between text-xs font-mono">
                        <span className="text-emerald-400 font-bold">{countyB.spayedNeuteredPct}% Altered</span>
                        <span className="text-rose-400">{100 - countyB.spayedNeuteredPct}% Intact</span>
                      </div>
                      <div className="w-full bg-white/10 rounded-full h-1.5 overflow-hidden">
                        <div className="bg-emerald-400 h-full rounded-full animate-pulse" style={{ width: `${countyB.spayedNeuteredPct}%` }} />
                      </div>
                    </div>
                  </td>
                </tr>

                {/* 12. Policy Advocacy Targeting Insight */}
                <tr className="bg-white/5 font-sans">
                  <td className="p-4 font-bold text-slate-200 flex items-center gap-2">
                    <Heart className="h-4 w-4 text-[#f26722]" fill="currentColor" /> Advocacy Strategy Outlook
                  </td>
                  <td className="p-4 bg-[#f26722]/10 border-r border-white/5 text-xs text-slate-300 leading-relaxed font-sans font-medium">
                    {getAdvocacyOutlook(countyA)}
                  </td>
                  <td className="p-4 bg-white/5 text-xs text-slate-300 leading-relaxed font-sans font-medium">
                    {getAdvocacyOutlook(countyB)}
                  </td>
                </tr>

              </tbody>
            </table>
          </div>
        ) : (
          <div className="p-12 text-center text-slate-400 bg-white/5 rounded-xl border border-dashed border-white/10">
            Please pick two counties in the selection boxes above to compute their mandate parameters.
          </div>
        )}

      </div>
    </section>
  );
}
