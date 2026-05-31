/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Heart, FileSignature, ShieldCheck, Mail, Calendar, HelpCircle } from "lucide-react";

export default function Header() {
  return (
    <header className="bg-white/5 backdrop-blur-lg rounded-2xl border border-white/10 p-6 space-y-4">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        
        {/* Brand visual (Best Friends styling) */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 bg-white/5 p-3 rounded-xl border border-white/5 shadow-inner">
          {/* Logo Badge Container */}
          <div className="flex items-center gap-3 shrink-0">
            {/* The Icon Badge */}
            <div className="flex flex-col items-center">
              <svg viewBox="0 0 100 100" className="w-12 h-12 text-[#f26722]" fill="currentColor">
                {/* Ears/Eyes */}
                <circle cx="33" cy="22" r="8" />
                <circle cx="67" cy="22" r="8" />
                {/* Snout/Shield */}
                <path d="M 38 38 C 45 42, 55 42, 62 38 C 65 52, 58 65, 50 72 C 42 65, 35 52, 38 38 Z" />
                {/* Cradle Arc */}
                <path d="M 12 55 C 24 82, 76 82, 88 55 C 92 57, 95 62, 91 68 C 78 94, 22 94, 9 68 C 5 62, 8 57, 12 55 Z" />
              </svg>
              <span className="text-[7.5px] font-sans font-extrabold tracking-wider text-[#f26722] uppercase mt-0.5">
                Best Friends®
              </span>
            </div>

            {/* Vertical Divider Line */}
            <div className="h-10 w-[1px] bg-white/10 hidden sm:block"></div>

            {/* Save Them All text styling */}
            <div className="flex flex-col leading-none font-sans font-bold text-left text-xs tracking-tighter text-[#f26722]">
              <span className="text-sm font-black">SAVE</span>
              <span className="text-sm font-black">THEM</span>
              <span className="text-[15px] font-black">ALL®</span>
            </div>
          </div>

          {/* Vertical Divider */}
          <div className="h-12 w-[1px] bg-white/15 hidden md:block"></div>

          {/* Title Segment */}
          <div>
            <div className="flex items-center gap-1.5">
              <span className="text-[10px] font-mono font-black tracking-widest text-[#f26722] uppercase">
                Best Friends Animal Society Advocacy
              </span>
              <span className="bg-[#f26722]/10 text-[#f26722] text-[9px] px-1.5 py-0.5 rounded font-bold font-mono border border-[#f26722]/20">
                RTO Audit v2.1
              </span>
            </div>
            <h1 className="text-xl md:text-2xl font-sans font-black tracking-tight text-white mt-0.5">
              Pacific Northwest Animal Control Mandate Audit
            </h1>
          </div>
        </div>

        {/* Project Meta Credits */}
        <div className="text-right flex flex-col items-start md:items-end gap-1 font-sans text-xs text-slate-300 border-l md:border-l-0 md:border-r border-white/10 pl-4 md:pl-0 md:pr-4">
          <p className="flex items-center gap-1.5 font-semibold text-slate-100">
            <FileSignature className="h-3.5 w-3.5 text-[#f26722]" />
            <span>Prepared by: Donna Aseret Rivas</span>
          </p>
          <p className="flex items-center gap-1.5 opacity-80">
            <Calendar className="h-1.5 w-3.5 text-slate-400" />
            <span>Date: June 1st, 2026</span>
          </p>
          <p className="flex items-center gap-1.5 hover:text-white transition-colors">
            <Mail className="h-3.5 w-3.5 text-[#f26722]" />
            <a href="mailto:dar159@georgetown.edu" className="underline font-medium hover:text-[#f26722] transition-colors">
              dar159@georgetown.edu
            </a>
          </p>
        </div>

      </div>

      {/* Overview brief banner */}
      <div className="bg-gradient-to-r from-[#f26722]/20 via-[#f26722]/30 to-rose-500/10 border border-[#f26722]/30 rounded-xl p-4 text-white flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div className="space-y-1">
          <h2 className="text-sm font-sans font-bold flex items-center gap-1.5 text-[#f26722]">
            <ShieldCheck className="h-4.5 w-4.5 text-[#f26722]" /> Advocacy Campaign Decision Hub
          </h2>
          <p className="text-xs text-slate-100 leading-relaxed font-sans max-w-3xl">
            This database unifies human demographics, estimated companion pet populations, local RTO legal statuses, lookback thresholds, and administrative fee structures across 133 municipal counties in Oregon, California, and Washington. It equips Best Friends policy advisors Reghan Lynch and Kelsey Gilmore-Futeral with empirical, data-driven utility to target campaigns, map local escape valves, and isolate regulatory spay/neuter gaps.
          </p>
        </div>

        <div className="bg-white/10 backdrop-blur-sm hover:bg-white/15 px-3 py-2 rounded-lg border border-white/20 text-xs shrink-0 self-start md:self-center transition-all cursor-help flex items-center gap-1">
          <HelpCircle className="h-3.5 w-3.5" />
          <span>Audit Target Scope</span>
        </div>
      </div>
    </header>
  );
}
