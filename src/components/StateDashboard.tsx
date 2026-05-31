/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from "react";
import { StateData } from "../types";
import { statesData } from "../data/mandateData";
import {
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  ResponsiveContainer
} from "recharts";
import { Scale, Milestone, ShieldAlert, Award, Layers } from "lucide-react";

interface StateDashboardProps {
  selectedState: "CA" | "OR" | "WA";
  onStateChange: (stateKey: "CA" | "OR" | "WA") => void;
}

export default function StateDashboard({
  selectedState,
  onStateChange,
}: StateDashboardProps) {
  const data: StateData = statesData[selectedState];

  // Prepare data for the Spay/Neuter status chart
  const petStatusData = [
    { name: "Altered (Spayed/Neutered)", value: data.spayedNeuteredPets, color: "#f26722" },
    { name: "Unaltered (Intact)", value: data.unalteredPets, color: "rgba(255, 255, 255, 0.15)" }
  ];

  // Prepare data for policy types distribution
  const policyDistributionData = [
    { name: "Mandatory Pre-Release RTO", count: data.countiesMandateDistribution.active, fill: "#f26722" },
    { name: "Conditional/Repeat Triggers", count: data.countiesMandateDistribution.conditional, fill: "#F97316" },
    { name: "Dangerous Animals Only", count: data.countiesMandateDistribution.dangerousOnly, fill: "#F59E0B" },
    { name: "Standard (No Forced RTO Alter)", count: data.countiesMandateDistribution.standard, fill: "rgba(255, 255, 255, 0.2)" }
  ];

  // Utility to format big numbers
  const formatNum = (num: number) => new Intl.NumberFormat().format(num);

  return (
    <section id="state-overview" className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-sans font-semibold text-white tracking-tight flex items-center gap-2">
            <Layers className="text-[#f26722] h-6 w-6" /> State-Level Statutory Baselines
          </h2>
          <p className="text-sm text-slate-300">
            Compare macro-demographics and state default fallback mandates
          </p>
        </div>

        {/* State Toggle Buttons */}
        <div className="inline-flex rounded-xl bg-white/5 p-1 border border-white/10 backdrop-blur-md">
          {(["CA", "OR", "WA"] as const).map((key) => (
            <button
              key={key}
              onClick={() => onStateChange(key)}
              id={`state-tab-${key}`}
              className={`px-4 py-1.5 rounded-lg text-sm font-semibold transition-all ${
                selectedState === key
                  ? "bg-[#f26722] text-white shadow-lg shadow-orange-500/20"
                  : "text-slate-300 hover:text-white hover:bg-white/5"
              }`}
            >
              {statesData[key].name}
            </button>
          ))}
        </div>
      </div>

      {/* Main glass grid of State Data */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Core Stats Panel (Card 1) */}
        <div className="bg-white/5 backdrop-blur-md rounded-2xl border border-white/10 p-6 flex flex-col justify-between transition-all hover:bg-white/10">
          <div className="space-y-4">
            <div>
              <span className="text-xs font-mono font-bold text-[#f26722] uppercase tracking-wider">
                Jurisdiction Metrics
              </span>
              <h3 className="text-xl font-sans font-bold text-white">
                {data.name} Demographic Profile
              </h3>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="bg-white/5 rounded-xl p-3 border border-white/5 hover:border-white/10 transition-colors">
                <p className="text-xs text-slate-400 font-medium font-sans">Human Population</p>
                <p className="text-lg font-sans font-bold text-white font-mono mt-1">
                  {formatNum(data.population)}
                </p>
              </div>
              <div className="bg-white/5 rounded-xl p-3 border border-white/5 hover:border-white/10 transition-colors">
                <p className="text-xs text-slate-400 font-medium font-sans">Estimated Companion Pets</p>
                <p className="text-lg font-sans font-bold text-[#f26722] font-mono mt-1">
                  {formatNum(data.estimatedPets)}
                </p>
              </div>
              <div className="bg-[#f26722]/5 rounded-xl p-3 border border-[#f26722]/10 hover:border-[#f26722]/20 transition-colors">
                <p className="text-xs text-[#f26722] font-medium font-sans">Sterilized (Approx)</p>
                <p className="text-lg font-sans font-bold text-[#f26722] font-mono mt-1">
                  {formatNum(data.spayedNeuteredPets)}
                </p>
                <span className="text-[10px] text-slate-400">({data.spayedNeuteredPct}% compliance)</span>
              </div>
              <div className="bg-white/5 rounded-xl p-3 border border-white/5 hover:border-white/10 transition-colors">
                <p className="text-xs text-slate-400 font-medium font-sans">Unaltered (Intact)</p>
                <p className="text-lg font-sans font-semibold text-rose-400 font-mono mt-1">
                  {formatNum(data.unalteredPets)}
                </p>
                <span className="text-[10px] text-slate-400">({100 - data.spayedNeuteredPct}% risk pool)</span>
              </div>
            </div>

            {/* Custom mini horizontal bar graph as styled visual rhythm */}
            <div className="pt-2">
              <div className="flex justify-between text-xs font-mono text-slate-300 mb-1">
                <span>Sterilization Level</span>
                <span className="font-semibold text-[#f26722]">{data.spayedNeuteredPct}%</span>
              </div>
              <div className="w-full bg-white/10 rounded-full h-3 overflow-hidden border border-white/5">
                <div
                  className="bg-gradient-to-r from-orange-400 to-[#f26722] h-full transition-all duration-700"
                  style={{ width: `${data.spayedNeuteredPct}%` }}
                />
              </div>
            </div>
          </div>

          <div className="border-t border-white/10 pt-4 mt-6 flex items-center gap-2 text-xs text-slate-300 bg-[#f26722]/5 p-2.5 rounded-lg border border-[#f26722]/10">
            <Scale className="text-[#f26722] h-4 w-4 shrink-0" />
            <span>State permits stricter county ordinances by Default.</span>
          </div>
        </div>

        {/* Regulatory Frame Panel (Card 2) */}
        <div className="bg-white/5 backdrop-blur-md rounded-2xl border border-white/10 p-6 space-y-4 hover:bg-white/10 transition-all">
          <div>
            <span className="text-xs font-mono font-bold text-[#f26722] uppercase tracking-wider">
              Statutory Framework
            </span>
            <h3 className="text-xl font-sans font-bold text-white flex items-center gap-1.5">
              <Milestone className="text-[#f26722] h-5 w-5" /> Governing Authority
            </h3>
          </div>

          <div className="space-y-3 text-sm text-slate-200 leading-relaxed">
            <div className="bg-[#f26722]/10 rounded-xl p-3 border border-[#f26722]/20">
              <p className="text-xs font-mono font-bold text-[#f26722] mb-1">REGULATING GENERAL CODE</p>
              <p className="font-sans font-semibold text-[#f26722] text-xs">{data.defaultRule}</p>
            </div>

            <div>
              <h4 className="text-xs font-mono font-bold text-slate-300 uppercase flex items-center gap-1">
                <ShieldAlert className="text-[#f26722] h-3.5 w-3.5" /> State Fallback Rules
              </h4>
              <p className="text-xs text-slate-300 mt-1 pl-4 border-l border-[#f26722]">
                {data.fallbackCode}
              </p>
            </div>

            <div className="bg-white/5 p-3 rounded-lg border border-white/5">
              <h4 className="text-xs font-mono font-bold text-slate-300 uppercase">Policy Landscape Narrative</h4>
              <p className="text-xs text-slate-300 mt-1 leading-normal opacity-90">
                {data.lawDetails}
              </p>
            </div>
          </div>
        </div>

        {/* Interactive Charts Panel (Card 3) */}
        <div className="bg-white/5 backdrop-blur-md rounded-2xl border border-white/10 p-6 space-y-4 hover:bg-white/10 transition-all">
          <div>
            <span className="text-xs font-mono font-bold text-[#f26722] uppercase tracking-wider">
              Local Policy Audit
            </span>
            <h3 className="text-xl font-sans font-bold text-white flex items-center gap-1.5">
              <Award className="text-[#f26722] h-5 w-5" /> RTO Policy Segmentation
            </h3>
          </div>

          <div className="h-[200px] w-full mt-2">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={policyDistributionData}
                margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
              >
                <XAxis
                  dataKey="name"
                  tick={{ fontSize: 9, fill: "#94A3B8" }}
                  interval={0}
                  tickFormatter={(val) => {
                    if (val.includes("RTO")) return "Pre-Release";
                    if (val.includes("Triggers")) return "Repeat Trigger";
                    if (val.includes("Animals")) return "Dangerous Only";
                    return "No Force";
                  }}
                />
                <YAxis tick={{ fontSize: 10, fill: "#94A3B8" }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "rgba(22, 22, 24, 0.95)",
                    border: "1px solid rgba(255, 255, 255, 0.15)",
                    borderRadius: "12px",
                    color: "#fff",
                    fontSize: "11px"
                  }}
                  itemStyle={{ color: "#fff" }}
                />
                <Bar dataKey="count" radius={[4, 4, 0, 0]}>
                  {policyDistributionData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.fill} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="grid grid-cols-2 gap-x-2 gap-y-1 mt-4 text-[10px] text-slate-400 font-sans border-t border-white/10 pt-3">
            <div className="flex items-center gap-1">
              <span className="w-2.5 h-2.5 bg-[#f26722] inline-block rounded-sm shrink-0" />
              <span>Pre-Release RTO (Sterilization Focused)</span>
            </div>
            <div className="flex items-center gap-1">
              <span className="w-2.5 h-2.5 bg-[#F97316] inline-block rounded-sm shrink-0" />
              <span>Repeat Triggers</span>
            </div>
            <div className="flex items-center gap-1">
              <span className="w-2.5 h-2.5 bg-[#F59E0B] inline-block rounded-sm shrink-0" />
              <span>Dangerous Dogs Only</span>
            </div>
            <div className="flex items-center gap-1">
              <span className="w-2.5 h-2.5 rgba(255, 255, 255, 0.2) inline-block rounded-sm shrink-0" style={{ backgroundColor: "rgba(255, 255, 255, 0.2)" }} />
              <span>No Forced RTO Alteration</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
