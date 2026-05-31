/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useMemo } from "react";
import { CountyData } from "../types";
import { allCounties } from "../data/mandateData";
import {
  Search,
  Filter,
  CheckCircle,
  FileText,
  AlertTriangle,
  Heart,
  DollarSign,
  ChevronRight,
  Shield,
  Stethoscope,
  TrendingDown,
  Percent,
  Download
} from "lucide-react";
import {
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer
} from "recharts";

interface CountyBrowserProps {
  selectedState: "CA" | "OR" | "WA";
}

export default function CountyBrowser({ selectedState }: CountyBrowserProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [activeMandateFilter, setActiveMandateFilter] = useState<string>("All");
  const [selectedCountyName, setSelectedCountyName] = useState<string>("");

  // Get counties for the selected state and RTO policy parameters
  const filteredCounties = useMemo(() => {
    return allCounties.filter((county) => {
      if (county.state !== selectedState) return false;
      const matchesSearch = county.name
        .toLowerCase()
        .includes(searchTerm.toLowerCase());
      if (activeMandateFilter === "All") return matchesSearch;
      if (activeMandateFilter === "Active") {
        return matchesSearch && county.rtoMandateType === "Active";
      }
      if (activeMandateFilter === "Conditional") {
        return matchesSearch && county.rtoMandateType === "Conditional";
      }
      if (activeMandateFilter === "Dangerous Only") {
        return matchesSearch && county.rtoMandateType === "Dangerous Only";
      }
      if (activeMandateFilter === "Standard") {
        return matchesSearch && county.rtoMandateType === "Standard";
      }
      return matchesSearch;
    });
  }, [selectedState, searchTerm, activeMandateFilter]);

  // Handle default county selection when state or filter changes
  const selectedCounty = useMemo(() => {
    if (filteredCounties.length === 0) return null;
    const found = filteredCounties.find((c) => c.name === selectedCountyName);
    return found || filteredCounties[0];
  }, [filteredCounties, selectedCountyName]);

  // Dynamic calculations for selected county
  const renderCountyChartsData = useMemo(() => {
    if (!selectedCounty) return [];
    return [
      { name: "Spayed/Neutered", value: selectedCounty.spayedNeuteredPct, color: "#f26722" },
      { name: "Intact", value: 100 - selectedCounty.spayedNeuteredPct, color: "rgba(255, 255, 255, 0.15)" },
    ];
  }, [selectedCounty]);

  const statsBreakdownData = useMemo(() => {
    if (!selectedCounty) return [];
    return [
      {
        name: "Intact Licensing",
        fee: typeof selectedCounty.licensingFeeIntact === "number"
          ? selectedCounty.licensingFeeIntact
          : parseFloat(String(selectedCounty.licensingFeeIntact).replace(/[^0-9.]/g, "")) || 60,
        color: "rgba(255, 255, 255, 0.2)"
      },
      {
        name: "Altered Licensing",
        fee: typeof selectedCounty.licensingFeeAltered === "number"
          ? selectedCounty.licensingFeeAltered
          : parseFloat(String(selectedCounty.licensingFeeAltered).replace(/[^0-9.]/g, "")) || 20,
        color: "#f26722"
      }
    ];
  }, [selectedCounty]);

  const handleDownloadCSV = () => {
    const headers = [
      "County Name",
      "State",
      "RTO Mandate Type",
      "Code Section",
      "Human Population",
      "Estimated Pet Population",
      "Spayed/Neutered %",
      "Estimated Spayed/Neutered Pets",
      "Estimated Intact Pets",
      "Trigger Threshold",
      "Licensing Fee Intact",
      "Licensing Fee Altered",
      "Lookback Period",
      "Repeat Penalty",
      "Exemptions",
      "Statutory Description",
      "Statutory Explanation"
    ];

    const csvRows = [headers.join(",")];

    filteredCounties.forEach((county) => {
      const spayedNeuteredPct = county.spayedNeuteredPct;
      const estimatedPets = county.estimatedPets;
      const spayedNeuteredPets = Math.round(estimatedPets * (spayedNeuteredPct / 100));
      const unalteredPets = estimatedPets - spayedNeuteredPets;

      const row = [
        county.name,
        county.state,
        county.rtoMandateType,
        county.codeSection,
        county.population,
        estimatedPets,
        `${spayedNeuteredPct}%`,
        spayedNeuteredPets,
        unalteredPets,
        county.triggerThreshold,
        county.licensingFeeIntact,
        county.licensingFeeAltered,
        county.lookbackPeriod,
        county.repeatPenalty,
        county.mandateExemptions.join("; "),
        county.description,
        county.explanation
      ];

      csvRows.push(row.map(val => {
        if (val === null || val === undefined) return '""';
        let str = String(val);
        str = str.replace(/"/g, '""');
        return `"${str}"`;
      }).join(","));
    });

    const csvContent = "\ufeff" + csvRows.join("\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    const stateName = selectedState === "CA" ? "California" : selectedState === "OR" ? "Oregon" : "Washington";
    const filterName = activeMandateFilter === "All" ? "All_Policies" : activeMandateFilter.replace(/\s+/g, "_");
    link.download = `${stateName}_County_Mandates_${filterName}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <section id="county-explorer" className="space-y-6">
      <div className="bg-white/5 backdrop-blur-md rounded-2xl border border-white/10 p-6">
        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
          <div className="space-y-2">
            <h2 className="text-2xl font-sans font-semibold text-white tracking-tight flex items-center gap-2">
              <Search className="text-[#f26722] h-6 w-6" /> County Statutes & Mandate Auditing
            </h2>
            <p className="text-sm text-slate-300">
              Interactive spay/neuter analysis mapped by county-level municipal statutes in {selectedState === "CA" ? "California" : selectedState === "OR" ? "Oregon" : "Washington"}
            </p>
          </div>
          <button
            onClick={handleDownloadCSV}
            title="Download currently filtered county data in CSV format"
            className="bg-[#f26722]/15 hover:bg-[#f26722]/30 text-white border border-[#f26722]/30 hover:border-[#f26722]/50 text-xs font-semibold px-4 py-2 rounded-xl transition-all flex items-center gap-2 cursor-pointer self-start sm:self-center shrink-0"
          >
            <Download className="h-4 w-4 text-[#f26722]" /> Download CSV
          </button>
        </div>

        {/* Search & Tabs control grid */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 mt-6">
          <div className="md:col-span-4 relative">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
            <input
              type="text"
              placeholder="Search counties..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              id="county-search-input"
              className="w-full pl-9 pr-4 py-2 bg-white/5 rounded-lg border border-white/10 outline-none text-sm text-white focus:border-[#f26722] focus:ring-1 focus:ring-[#f26722] transition-all placeholder:text-slate-500"
            />
          </div>

          <div className="md:col-span-8 flex flex-wrap gap-2">
            {[
              { label: "All Policies", value: "All" },
              { label: "Pre-Release RTO Mandate 🧡", value: "Active" },
              { label: "Conditional/Triggers", value: "Conditional" },
              { label: "Dangerous Only", value: "Dangerous Only" },
              { label: "Standard Cost-Recovery", value: "Standard" }
            ].map((tab) => (
              <button
                key={tab.value}
                onClick={() => setActiveMandateFilter(tab.value)}
                id={`mandate-filter-${tab.value}`}
                className={`px-3 py-2 rounded-lg text-xs font-semibold tracking-wide transition-all cursor-pointer ${
                  activeMandateFilter === tab.value
                    ? "bg-[#f26722] text-white shadow-lg shadow-orange-500/20"
                    : "bg-white/5 text-slate-300 hover:text-white border border-white/10 hover:bg-white/10"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Main Grid View */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: Counties Scroll List (glass style) */}
        <div className="lg:col-span-5 bg-white/5 backdrop-blur-md rounded-2xl border border-white/10 p-4 space-y-3 max-h-[640px] overflow-y-auto">
          <div className="flex items-center justify-between px-2 text-xs font-mono font-bold text-slate-400 uppercase">
            <span>Counties found ({filteredCounties.length})</span>
            <span>RTO Status</span>
          </div>

          {filteredCounties.length === 0 ? (
            <div className="text-center py-12 text-sm text-slate-400 bg-white/5 rounded-xl border border-dashed border-white/10">
              No counties match your active filters or query.
            </div>
          ) : (
            <div className="space-y-2">
              {filteredCounties.map((county) => {
                const isSelected = selectedCounty?.name === county.name;
                return (
                  <button
                    key={county.name}
                    onClick={() => {
                      setSelectedCountyName(county.name);
                    }}
                    id={`county-card-${county.name.replace(/\s+/g, "-")}`}
                    className={`w-full text-left p-3.5 rounded-xl border transition-all flex items-center justify-between cursor-pointer ${
                      isSelected
                        ? "bg-[#f26722]/20 border-[#f26722] text-white scale-[1.01]"
                        : "bg-white/5 hover:bg-[#1c1c1e] hover:bg-opacity-50 border-white/5 text-slate-300 hover:border-white/15"
                    }`}
                  >
                    <div className="space-y-1">
                      <p className={`font-sans font-bold text-sm ${isSelected ? "text-white" : "text-slate-200"}`}>
                        {county.name}
                      </p>
                      <div className="flex items-center gap-2 text-xs text-slate-400">
                        <span className="font-mono">Pop: {(county.population / 1000).toFixed(0)}k</span>
                        <span>•</span>
                        <span className="font-mono text-emerald-400 font-bold">{county.spayedNeuteredPct}% Altered</span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                          county.rtoMandateType === "Active"
                            ? "bg-rose-500/10 text-rose-300 border border-rose-500/20"
                            : county.rtoMandateType === "Conditional"
                            ? "bg-orange-500/10 text-orange-300 border border-orange-500/20"
                            : county.rtoMandateType === "Dangerous Only"
                            ? "bg-amber-500/10 text-amber-300 border border-amber-500/20"
                            : "bg-white/10 text-slate-300 border border-white/10"
                        }`}
                      >
                        {county.rtoMandateType === "Active" ? "Pre-Release RTO" : county.rtoMandateType}
                      </span>
                      <ChevronRight className={`h-4 w-4 transition-transform ${isSelected ? "text-[#f26722] translate-x-0.5" : "text-slate-500"}`} />
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Right Column: In-depth Statutory Analysis Drawer & Charts (glass style) */}
        {selectedCounty ? (
          <div className="lg:col-span-7 bg-white/5 backdrop-blur-md rounded-2xl border border-white/10 p-6 space-y-6">
            
            {/* County Header & Highlight banner for sterilisation Requirement 8 */}
            <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4 border-b border-white/10 pb-5">
              <div>
                <h3 className="text-2xl font-sans font-bold text-white tracking-tight">
                  {selectedCounty.name} Audit Summary
                </h3>
                <p className="text-xs font-mono text-slate-400 mt-1">
                  MUNICIPAL JURISDICTION CODE: {selectedCounty.codeSection}
                </p>
              </div>

              {selectedCounty.highlightSterilisationFocus && (
                <div className="bg-[#f26722]/10 text-[#f26722] rounded-xl px-3 py-2 border border-[#f26722]/30 text-xs font-semibold flex items-center gap-1.5 self-start sm:self-center">
                  <AlertTriangle className="h-4 w-4 animate-pulse text-[#f26722]" />
                  <span>Mandatory Pre-Release Sterilization</span>
                </div>
              )}
            </div>

            {/* Requirement 8: Explicit statutory description highlighting return-to-owner criteria */}
            <div className="bg-gradient-to-br from-white/5 to-transparent rounded-xl border border-white/10 p-4 space-y-3 relative overflow-hidden">
              <div className="absolute top-0 right-0 w-32 h-32 bg-[#f26722]/5 rounded-full blur-2xl -mr-12 -mt-12" />
              <div className="flex items-center gap-2">
                <FileText className="text-[#f26722] h-5 w-5 shrink-0" />
                <h4 className="text-sm font-sans font-bold text-slate-100">
                  Unaltered Return-to-Owner (RTO) Statutory Audit
                </h4>
              </div>

              <div className="text-xs text-slate-300 space-y-2 leading-relaxed pl-1">
                <p className="font-mono bg-[#f26722]/10 p-2.5 rounded-lg border border-[#f26722]/20 text-slate-200 leading-normal">
                  &ldquo;{selectedCounty.description}&rdquo;
                </p>
                <p className="text-slate-300 leading-normal italic bg-white/5 p-2.5 rounded-lg border border-white/10 pl-4 border-l-4 border-l-[#f26722]">
                  <strong className="text-[#f26722] font-sans not-italic block mb-1 text-xs uppercase font-bold tracking-wide">Mandate Explanation:</strong>
                  {selectedCounty.explanation}
                </p>
              </div>

              {/* Requirement 8 Highlight Card if it enforces sterilization prior to return */}
              {selectedCounty.highlightSterilisationFocus ? (
                <div className="bg-[#f26722]/15 border border-[#f26722]/20 border-l-4 border-l-[#f26722] rounded-r-xl p-3 text-xs text-[#f26722]">
                  <p className="font-bold flex items-center gap-1.5">
                    <Heart className="h-4 w-4 shrink-0" fill="currentColor" /> Active Spay/Neuter Lockout Triggered:
                  </p>
                  <p className="mt-1 text-slate-200 leading-relaxed font-sans">
                    This county enforces strict sterilization demands as a prerequisite of owner reunification under <span className="font-mono font-bold text-white">{selectedCounty.codeSection}</span>. Owners reclaiming intact animals face compulsory altar surgeries in-house or via private vets prior to animal release.
                  </p>
                </div>
              ) : (
                <div className="bg-white/5 border border-white/10 border-l-4 border-l-slate-400 rounded-r-xl p-3 text-xs text-slate-300">
                  <p className="font-semibold flex items-center gap-1.5 text-slate-200">
                    <Shield className="h-4 w-4 shrink-0 text-slate-400" /> Fallback Redemption Frame:
                  </p>
                  <p className="mt-1 text-slate-300 leading-relaxed">
                    This county relies on standard state default frameworks. Sterilization is not universally compulsory for first-time return-to-owner reclaims, though standard licensing differentials and late citation fines apply.
                  </p>
                </div>
              )}
            </div>

            {/* Requirement 5: Interactive county-level graphs & indicators */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              
              {/* Compliance & Risk Donut Graph */}
              <div className="bg-white/5 rounded-xl p-4 border border-white/10 flex flex-col justify-between hover:bg-white/10 transition-colors">
                <div>
                  <h4 className="text-xs font-mono font-bold text-slate-200 uppercase flex items-center gap-1">
                    <Percent className="text-[#f26722] h-4 w-4" /> Spay/Neuter Status Ring
                  </h4>
                  <p className="text-[10px] text-slate-400 mt-0.5 font-medium">Estimated local companion animal compliance</p>
                </div>

                <div className="h-[150px] relative flex items-center justify-center mt-3">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={renderCountyChartsData}
                        innerRadius={45}
                        outerRadius={60}
                        paddingAngle={3}
                        dataKey="value"
                      >
                        {renderCountyChartsData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip formatter={(value) => `${value}%`} />
                    </PieChart>
                  </ResponsiveContainer>
                  <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                    <span className="text-xl font-mono font-extrabold text-[#f26722]">
                      {selectedCounty.spayedNeuteredPct}%
                    </span>
                    <span className="text-[9px] text-slate-400 font-bold uppercase tracking-wider">Altered</span>
                  </div>
                </div>

                <div className="border-t border-white/10 pt-2 text-center text-[10px] text-slate-400">
                  <span>Estimated intact risk pool: <strong className="text-rose-400">{100 - selectedCounty.spayedNeuteredPct}%</strong></span>
                </div>
              </div>

              {/* Economic Premium Fee Differential Graph */}
              <div className="bg-white/5 rounded-xl p-4 border border-white/10 flex flex-col justify-between hover:bg-white/10 transition-colors">
                <div>
                  <h4 className="text-xs font-mono font-bold text-slate-200 uppercase flex items-center gap-1.5">
                    <DollarSign className="text-[#f26722] h-4 w-4" /> Licensing Differential Premium
                  </h4>
                  <p className="text-[10px] text-slate-400 mt-0.5 font-medium">Intact vs. Altered municipal fee comparison</p>
                </div>

                <div className="h-[140px] w-full mt-3">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      layout="vertical"
                      data={statsBreakdownData}
                      margin={{ top: 10, right: 10, left: 10, bottom: 5 }}
                    >
                      <XAxis type="number" hide />
                      <YAxis dataKey="name" type="category" tick={{ fontSize: 9, fill: "#94A3B8" }} width={80} />
                      <Tooltip formatter={(val) => `$${val}.00`} />
                      <Bar dataKey="fee" radius={[0, 4, 4, 0]} barSize={14}>
                        {statsBreakdownData.map((entry, index) => (
                           <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>

                <div className="border-t border-white/10 pt-2 text-center text-[10px] text-slate-400 bg-[#f26722]/5 p-1.5 rounded border border-[#f26722]/10">
                  <span>Economic Policy Premium: <strong className="text-[#f26722]">
                    ${(statsBreakdownData[0].fee - statsBreakdownData[1].fee).toFixed(0)}.00 Delta
                  </strong></span>
                </div>
              </div>

            </div>

            {/* Municipal Parameters & Escape Valves Grid (Requirement 6 & 8) */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 border-t border-white/10 pt-5">
              
              <div className="bg-white/5 p-3.5 rounded-xl border border-white/5 hover:border-white/10 transition-all space-y-1">
                <span className="text-[10px] font-mono text-slate-400 uppercase font-black tracking-wide">Trigger Event</span>
                <p className="text-xs text-white font-bold">{selectedCounty.triggerThreshold}</p>
              </div>

              <div className="bg-white/5 p-3.5 rounded-xl border border-white/5 hover:border-white/10 transition-all space-y-1">
                <span className="text-[10px] font-mono text-slate-400 uppercase font-black tracking-wide">Lookback Threshold</span>
                <p className="text-xs text-white font-bold">{selectedCounty.lookbackPeriod}</p>
              </div>

              <div className="bg-white/5 p-3.5 rounded-xl border border-white/5 hover:border-white/10 transition-all space-y-1">
                <span className="text-[10px] font-mono text-slate-400 uppercase font-black tracking-wide">Repeat Infractions</span>
                <p className="text-xs text-white font-bold">{selectedCounty.repeatPenalty}</p>
              </div>

            </div>

            {/* Local Escape Valves (Requirement 8) */}
            <div className="bg-[#f26722]/5 px-4 py-3 rounded-xl border border-[#f26722]/15 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div className="flex items-center gap-2">
                <Stethoscope className="text-[#f26722] h-5 w-5 shrink-0" />
                <div>
                  <h4 className="text-xs font-sans font-bold text-slate-200">
                    Municipal Escape Valves & Exemptions
                  </h4>
                  <p className="text-[10px] text-slate-400 font-medium">Legal exclusions built to prevent permanent family separations</p>
                </div>
              </div>

              <div className="flex flex-wrap gap-1.5 sm:max-w-[60%]">
                {selectedCounty.mandateExemptions.map((ex, index) => (
                  <span
                    key={index}
                    className="bg-white/10 border border-white/15 text-[10px] px-2 py-0.5 rounded-md font-bold text-slate-200 font-sans"
                  >
                    {ex}
                  </span>
                ))}
              </div>
            </div>

          </div>
        ) : (
          <div className="lg:col-span-7 bg-white/5 backdrop-blur-md rounded-2xl border border-white/10 p-12 text-center text-slate-400 flex flex-col items-center justify-center space-y-3">
            <Filter className="h-10 w-10 text-slate-500" />
            <p className="font-sans">No county selected. Click on a county to inspect its statutory mandates.</p>
          </div>
        )}
      </div>
    </section>
  );
}
