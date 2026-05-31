/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { ShieldCheck, Heart, AlertOctagon, HelpCircle, Users, Scale, FileText } from "lucide-react";

export default function PolicyFocus() {
  return (
    <section id="policy-deepdive" className="bg-white/5 backdrop-blur-md rounded-2xl border border-white/10 p-6 space-y-6">
      <div className="space-y-2 border-b border-white/10 pb-5">
        <span className="text-xs font-mono font-bold text-[#f26722] uppercase tracking-wider block">
          Advocacy Focus Brief
        </span>
        <h2 className="text-2xl font-sans font-bold text-white tracking-tight flex items-center gap-2">
          <ShieldCheck className="text-[#f26722] h-6 w-6" /> Owner Redemption Sterilization Mandates
        </h2>
        <p className="text-sm text-slate-300">
          Analyze legal frameworks requiring surgical alteration before return-to-owner (RTO) release
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
        
        {/* Policy Mechanics Breakdown (md:col-span-7) */}
        <div className="md:col-span-7 space-y-5">
          <div className="space-y-3 text-sm text-slate-300 leading-relaxed">
            <h3 className="text-sm font-sans font-bold text-[#f26722] uppercase tracking-widest">
              CORE LEGAL MECHANISMS
            </h3>
            <p>
              In traditional animal control models, shelters function on a pure cost-recovery system. When a lost pet is impounded, the owner pays standard recapture fines, licensing fees, and daily board fees to reclaim their pet intact.
            </p>
            <p>
              By contrast, an <strong className="text-white font-bold">Unaltered RTO Mandate (Active Mandate)</strong> legally requires spaying or neutering as a mandatory precursor condition of return. This means the shelter is legally forbidden from releasing the animal intact, regardless of whether recapture fines are settled.
            </p>
          </div>

          {/* Detailed Policy Comparison Points */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            
            <div className="bg-white/5 backdrop-blur-sm p-4 rounded-xl border border-white/10 space-y-2 hover:bg-white/10 transition-all">
              <span className="bg-rose-500/10 text-rose-300 border border-rose-500/20 text-[10px] px-2 py-0.5 rounded font-mono font-bold uppercase tracking-wider">
                Unlicensed Triggers
              </span>
              <p className="text-xs text-slate-300 leading-relaxed">
                The mandate activates on the very first offense if the impounded animal lacks a valid municipal license register (e.g., <strong className="text-white font-medium">Fresno County, Solano County</strong>). Licensing status serves as the regulatory filter.
              </p>
            </div>

            <div className="bg-white/5 backdrop-blur-sm p-4 rounded-xl border border-white/10 space-y-2 hover:bg-white/10 transition-all">
              <span className="bg-orange-500/10 text-orange-300 border border-orange-500/20 text-[10px] px-2 py-0.5 rounded font-mono font-bold uppercase tracking-wider">
                Repeat Impoundment Triggers
              </span>
              <p className="text-xs text-slate-300 leading-relaxed">
                The mandate remains dormant on the first reclaim but activates instantly upon a second impound within a set lookback period (e.g., <strong className="text-white font-medium font-sans">Multnomah County, Washington County, Pierce County</strong>).
              </p>
            </div>

            <div className="bg-white/5 backdrop-blur-sm p-4 rounded-xl border border-white/10 space-y-2 hover:bg-white/10 transition-all">
              <span className="bg-amber-500/10 text-amber-300 border border-amber-500/20 text-[10px] px-2 py-0.5 rounded font-mono font-bold uppercase tracking-wider">
                Universal Age Mandates
              </span>
              <p className="text-xs text-slate-300 leading-relaxed">
                All resident pets over a threshold age (usually 4 to 6 months) are required to be altered. Seizure or impoundment immediately triggers castration prior to return (e.g., <strong className="text-white font-medium">Los Angeles, King, Riverside</strong>).
              </p>
            </div>

            <div className="bg-white/5 backdrop-blur-sm p-4 rounded-xl border border-white/10 space-y-2 hover:bg-white/10 transition-all">
              <span className="bg-sky-500/10 text-sky-300 border border-sky-500/20 text-[10px] px-2 py-0.5 rounded font-mono font-bold uppercase tracking-wider">
                Deposit-Based Compliance
              </span>
              <p className="text-xs text-slate-300 leading-relaxed">
                Owners receive their pet back intact but must pay a cash deposit (e.g., $100 in <strong className="text-white font-medium font-sans">San Mateo County, Snohomish County</strong>), fully forfeited if surgical certs are not filed in 30 days.
              </p>
            </div>

          </div>
        </div>

        {/* Advocacy Insights & Escape Valves (md:col-span-5) */}
        <div className="md:col-span-5 space-y-5 bg-[#f26722]/5 p-5 rounded-2xl border border-[#f26722]/15">
          <div className="space-y-2">
            <h3 className="text-xs font-mono font-extrabold text-[#f26722] uppercase tracking-widest flex items-center gap-1">
              <Users className="text-[#f26722] h-4 w-4" /> COMPASSIONATE LEGAL DESIGN
            </h3>
            <p className="text-xs text-slate-300 leading-relaxed">
              Advocacy policy researchers must ensure mandatory spay/neuter laws include **compassionate escape valves** and safety exemptions. Cost-prohibitive hurdles can cause low-income breeders or families to abandon pets in public custody permanently. Refer to standard statutory loopholes mapping:
            </p>
          </div>

          <div className="space-y-4">
            
            <div className="flex gap-2.5">
              <Heart className="text-[#f26722] h-4 w-4 shrink-0 mt-0.5" fill="currentColor" />
              <div className="space-y-0.5">
                <h4 className="text-xs font-sans font-bold text-white">Financial Redemptions Fees Waiver</h4>
                <p className="text-[11px] text-slate-400 leading-relaxed">
                  Allows low-income owners to retrieve their pet intact or altered with fees fully subsidized by municipal local funds (e.g. spay/neuter trust deposit streams in Tehama & Calaveras).
                </p>
              </div>
            </div>

            <div className="flex gap-2.5">
              <AlertOctagon className="text-[#f26722] h-4 w-4 shrink-0 mt-0.5" />
              <div className="space-y-0.5">
                <h4 className="text-xs font-sans font-bold text-white">Veterinarian Certified Medical Unfitness</h4>
                <p className="text-[11px] text-slate-400 leading-relaxed">
                  Explicitly waives surgical requirements if a California/Oregon licensed veterinarian provides written confirmation that anesthesia or surgery poses an immediate threat to the animal's life.
                </p>
              </div>
            </div>

            <div className="flex gap-2.5">
              <Scale className="text-[#f26722] h-4 w-4 shrink-0 mt-0.5" />
              <div className="space-y-0.5">
                <h4 className="text-xs font-sans font-bold text-white">Specialty Status Exclusion Registry</h4>
                <p className="text-[11px] text-slate-400 leading-relaxed">
                  Exempts certified search and rescue breeds, trained herding/hunting working canine forces, law enforcement dogs, and registered competitive purebreds with AKC/UKC validation.
                </p>
              </div>
            </div>

          </div>

          <div className="text-[10px] text-slate-400 font-sans border-t border-white/10 pt-3 italic leading-relaxed">
            *Mapping local escape valves guarantees that spay/neuter regulations encourage compliance while avoiding structural barriers making pet redemptions financially inaccessible.
          </div>
        </div>

      </div>
    </section>
  );
}
