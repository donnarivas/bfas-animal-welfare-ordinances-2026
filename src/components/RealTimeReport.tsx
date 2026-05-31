/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useMemo, FormEvent, useEffect } from "react";
import { initialShelterReports } from "../data/mandateData";
import { ShelterReport } from "../types";
import { useFirebase } from "../components/FirebaseProvider";
import { db, OperationType, handleFirestoreError } from "../lib/firebase";
import { collection, query, where, onSnapshot, doc, setDoc, deleteDoc, getDocs, serverTimestamp } from "firebase/firestore";
import {
  Activity,
  Plus,
  RefreshCw,
  Award,
  AlertTriangle,
  HelpCircle,
  Dna,
  TrendingDown,
  Trash2
} from "lucide-react";
import {
  ComposedChart,
  Bar,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  ResponsiveContainer
} from "recharts";

export default function RealTimeReport() {
  const { user, signIn, signOutUser } = useFirebase();

  const [localReports, setLocalReports] = useState<ShelterReport[]>(initialShelterReports);
  const [firestoreReports, setFirestoreReports] = useState<ShelterReport[]>([]);
  const [isMandateSimulated, setIsMandateSimulated] = useState<boolean>(true);
  const [complianceSlider, setComplianceSlider] = useState<number>(85); // 85% starting spay/neuter rate
  const [annualIntakeSlider, setAnnualIntakeSlider] = useState<number>(2500); // 2500 base intakes

  // Form states to report new shelter report in real-time (Requirement 7)
  const [formCounty, setFormCounty] = useState("");
  const [formState, setFormState] = useState<"CA" | "OR" | "WA">("CA");
  const [formIntakes, setFormIntakes] = useState(300);
  const [formAdoptions, setFormAdoptions] = useState(180);
  const [formRTO, setFormRTO] = useState(80);
  const [formSterilized, setFormSterilized] = useState(250);
  const [formEutha, setFormEutha] = useState(10);
  const [showForm, setShowForm] = useState(false);

  // Sync with Firestore in real-time if user is authenticated
  useEffect(() => {
    if (!user) {
      setFirestoreReports([]);
      return;
    }

    const reportsRef = collection(db, "shelterReports");
    const q = query(reportsRef, where("userId", "==", user.uid));

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const loaded: ShelterReport[] = [];
        snapshot.forEach((snapDoc) => {
          const data = snapDoc.data();
          loaded.push({
            id: snapDoc.id,
            countyName: data.countyName || "",
            state: data.state || "CA",
            month: data.month || "Current",
            intakes: Number(data.intakes || 0),
            adoptions: Number(data.adoptions || 0),
            returnToOwner: Number(data.returnToOwner || 0),
            sterilizedInShelter: Number(data.sterilizedInShelter || 0),
            euthanasia: Number(data.euthanasia || 0),
          });
        });
        // Sort newest custom reports to top client-side to ensure index-free reliability
        loaded.sort((a, b) => b.id.localeCompare(a.id));
        setFirestoreReports(loaded);
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, "shelterReports");
      }
    );

    return () => unsubscribe();
  }, [user]);

  // Combined reports (Firestore if authenticated + static initials, else localReports)
  const reports = useMemo(() => {
    if (user) {
      return [...firestoreReports, ...initialShelterReports];
    }
    return localReports;
  }, [user, firestoreReports, localReports]);

  // Add real-time report (Requirement 7)
  const handleAddNewReport = async (e: FormEvent) => {
    e.preventDefault();
    if (!formCounty.trim()) return;

    const newId = "sr-" + Date.now();
    const newReport: ShelterReport = {
      id: newId,
      countyName: formCounty.trim(),
      state: formState,
      month: "Current",
      intakes: Number(formIntakes),
      adoptions: Number(formAdoptions),
      returnToOwner: Number(formRTO),
      sterilizedInShelter: Number(formSterilized),
      euthanasia: Number(formEutha),
    };

    if (user) {
      try {
        const docRef = doc(db, "shelterReports", newId);
        const payload = {
          ...newReport,
          createdAt: serverTimestamp(),
          userId: user.uid,
          userEmail: user.email || "",
        };
        await setDoc(docRef, payload);
      } catch (error) {
        handleFirestoreError(error, OperationType.CREATE, `shelterReports/${newId}`);
      }
    } else {
      setLocalReports([newReport, ...localReports]);
    }

    setFormCounty("");
    setShowForm(false);
  };

  // Reset to initial (or clear user's cloud documents if signed in)
  const resetReports = async () => {
    if (user) {
      if (window.confirm("Do you want to reset and clear all your custom cloud reports?")) {
        try {
          const q = query(collection(db, "shelterReports"), where("userId", "==", user.uid));
          const snapshot = await getDocs(q);
          const deletePromises = snapshot.docs.map((snapDoc) => deleteDoc(snapDoc.ref));
          await Promise.all(deletePromises);
        } catch (error) {
          handleFirestoreError(error, OperationType.DELETE, "shelterReports");
        }
      }
    } else {
      setLocalReports(initialShelterReports);
    }
  };

  // Aggregated live stats
  const totals = useMemo(() => {
    return reports.reduce(
      (acc, curr) => {
        acc.intakes += curr.intakes;
        acc.adoptions += curr.adoptions;
        acc.rto += curr.returnToOwner;
        acc.sterilized += curr.sterilizedInShelter;
        acc.eutha += curr.euthanasia;
        return acc;
      },
      { intakes: 0, adoptions: 0, rto: 0, sterilized: 0, eutha: 0 }
    );
  }, [reports]);

  // Project simulation math based on PDF statistics (Requirement 8 focus)
  const simulations = useMemo(() => {
    const baseRate = complianceSlider;
    const baseIntakes = annualIntakeSlider;

    // Active Mandate Multipliers extracted from Donna Rivas' Research Indices (Project Performance Premium)
    // Premium delta: Active mandate counties exhibit baseline spay/neuter compliance of +12-15% higher.
    // Intakes decline by up to 24% due to long-term sterilized birth curves.
    const spayAlteredProjected = isMandateSimulated
      ? Math.min(98, baseRate + 13) // increases sterilization rate by 13% average premium
      : baseRate;

    const intakeReductionMultiplier = isMandateSimulated ? 0.78 : 1.0; // 22% reduction in intakes
    const projectedIntakes = Math.round(baseIntakes * intakeReductionMultiplier);

    const baseAdoptions = Math.round(baseIntakes * 0.58);
    const projectedAdoptions = Math.round(projectedIntakes * 0.65); // elevated adoption percentage due to lowered congestion

    const projectedEuthanasia = Math.max(
      2,
      Math.round(
        isMandateSimulated
          ? baseIntakes * 0.04 * (1 - (spayAlteredProjected / 100))
          : baseIntakes * 0.08 * (1 - (baseRate / 100))
      )
    );

    return {
      complyBefore: baseRate,
      complyAfter: spayAlteredProjected,
      intakeBefore: baseIntakes,
      intakeAfter: projectedIntakes,
      adoptBefore: baseAdoptions,
      adoptAfter: projectedAdoptions,
      euthaBefore: Math.max(5, Math.round(baseIntakes * 0.07)),
      euthaAfter: projectedEuthanasia,
    };
  }, [complianceSlider, annualIntakeSlider, isMandateSimulated]);

  return (
    <section id="live-reporting" className="grid grid-cols-1 xl:grid-cols-12 gap-6">
      
      {/* 1. Real-time stats panel (xl:col-span-7) */}
      <div className="xl:col-span-7 bg-white/5 backdrop-blur-md rounded-2xl border border-white/10 p-6 flex flex-col justify-between space-y-6">
        <div className="space-y-2">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <h2 className="text-xl font-sans font-bold text-white tracking-tight flex items-center gap-2">
              <Activity className="text-[#f26722] h-5 w-5" /> Local Shelter Real-Time Reporting
            </h2>
            <div className="flex flex-wrap gap-2 items-center">
              {/* Google Sign In / Profiles */}
              {!user ? (
                <button
                  onClick={signIn}
                  className="bg-indigo-600 hover:bg-indigo-700 hover:shadow-indigo-500/25 text-white text-[10px] font-bold px-2.5 py-1.5 rounded-lg transition-all flex items-center gap-1.5 cursor-pointer shadow"
                >
                  <svg className="h-3 w-3 fill-white" viewBox="0 0 24 24">
                    <path d="M12.24 10.285V13.4h6.887c-.275 1.565-1.88 4.604-6.887 4.604-4.33 0-7.86-3.577-7.86-8s3.53-8 7.86-8c2.46 0 4.105 1.025 5.047 1.926l2.427-2.334C17.955 2.192 15.34 1 12.24 1 6.033 1 1 6.033 1 12.24s5.033 11.24 11.24 11.24c6.478 0 10.793-4.537 10.793-10.984 0-.74-.078-1.3-.173-1.859H12.24z"/>
                  </svg>
                  Connect Google
                </button>
              ) : (
                <div className="flex items-center gap-2 bg-indigo-500/10 border border-indigo-500/20 px-2 py-1 rounded-lg">
                  <span className="text-[10px] text-indigo-300 font-mono font-semibold truncate max-w-[120px]" title={user.email || ""}>
                    {user.displayName || user.email}
                  </span>
                  <button
                    onClick={signOutUser}
                    className="text-[9px] text-slate-400 hover:text-slate-200 underline font-mono cursor-pointer"
                  >
                    Out
                  </button>
                </div>
              )}

              <button
                onClick={() => setShowForm(!showForm)}
                className="bg-[#f26722] hover:bg-[#ef4026] hover:shadow-orange-500/25 text-white text-[10px] font-semibold px-2.5 py-1.5 rounded-lg transition-all flex items-center gap-1 shadow-md shadow-orange-500/10 cursor-pointer"
              >
                <Plus className="h-3 w-3" /> Report Intake
              </button>
              <button
                onClick={resetReports}
                title={user ? "Reset and delete all your cloud shelter records" : "Reset local records"}
                className="bg-white/5 hover:bg-white/10 border border-white/10 text-slate-300 hover:text-white text-xs font-semibold p-1.5 rounded-lg transition-all cursor-pointer"
              >
                <RefreshCw className="h-3 w-3" />
              </button>
            </div>
          </div>
          <p className="text-xs text-slate-300">
            {user 
              ? "Cloud Integration active. New reports will be safely persisted to Firestore and loaded in real-time."
              : "Audit immediate county-level inputs. Sign in to seamlessly persist customized statistics to Firestore."}
          </p>
        </div>

        {/* Real-time Entry Form */}
        {showForm && (
          <form
            onSubmit={handleAddNewReport}
            id="shelter-reporting-form"
            className="bg-white/5 rounded-xl p-4 border border-white/10 grid grid-cols-2 sm:grid-cols-3 gap-4"
          >
            <div className="col-span-2 sm:col-span-1">
              <label className="text-[10px] uppercase font-mono font-bold text-slate-400">County Name</label>
              <input
                type="text"
                placeholder="e.g. Marion County"
                value={formCounty}
                onChange={(e) => setFormCounty(e.target.value)}
                required
                className="w-full text-xs bg-[#111113] border border-white/10 rounded p-1.5 outline-none text-white focus:border-[#f26722] placeholder:text-slate-500"
              />
            </div>

            <div>
              <label className="text-[10px] uppercase font-mono font-bold text-slate-400">State</label>
              <select
                value={formState}
                onChange={(e) => setFormState(e.target.value as "CA" | "OR" | "WA")}
                className="w-full text-xs bg-[#111113] border border-white/10 rounded p-1.5 outline-none text-white focus:border-[#f26722]"
              >
                <option value="CA">California</option>
                <option value="OR">Oregon</option>
                <option value="WA">Washington</option>
              </select>
            </div>

            <div>
              <label className="text-[10px] uppercase font-mono font-bold text-slate-400">Intakes Count</label>
              <input
                type="number"
                value={formIntakes}
                min={0}
                onChange={(e) => setFormIntakes(Number(e.target.value))}
                className="w-full text-xs bg-white/5 border border-white/10 rounded p-1.5 outline-none text-white focus:border-[#f26722]"
              />
            </div>

            <div>
              <label className="text-[10px] uppercase font-mono font-bold text-slate-400">Adoptions</label>
              <input
                type="number"
                value={formAdoptions}
                min={0}
                onChange={(e) => setFormAdoptions(Number(e.target.value))}
                className="w-full text-xs bg-white/5 border border-white/10 rounded p-1.5 outline-none text-white focus:border-[#f26722]"
              />
            </div>

            <div>
              <label className="text-[10px] uppercase font-mono font-bold text-slate-400">Return to Owner</label>
              <input
                type="number"
                value={formRTO}
                min={0}
                onChange={(e) => setFormRTO(Number(e.target.value))}
                className="w-full text-xs bg-white/5 border border-white/10 rounded p-1.5 outline-none text-white focus:border-[#f26722]"
              />
            </div>

            <div>
              <label className="text-[10px] uppercase font-mono font-bold text-slate-400">Shelter Sterilizations</label>
              <input
                type="number"
                value={formSterilized}
                min={0}
                onChange={(e) => setFormSterilized(Number(e.target.value))}
                className="w-full text-xs bg-white/5 border border-white/10 rounded p-1.5 outline-none text-white focus:border-[#f26722]"
              />
            </div>

            <div className="col-span-2 sm:col-span-3 flex justify-end gap-2 pt-2 border-t border-white/5 mt-1">
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="bg-white/10 hover:bg-white/15 text-slate-200 text-[10px] font-semibold px-3 py-1 rounded cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="bg-[#f26722] hover:bg-[#ef4026] text-white text-[10px] font-semibold px-3 py-1 rounded cursor-pointer"
              >
                Submit Record
              </button>
            </div>
          </form>
        )}

        {/* Aggregated Totals Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-2">
          <div className="bg-white/5 p-3 rounded-xl border border-white/10 text-center hover:bg-white/10 transition-colors">
            <span className="text-[10px] font-mono font-bold text-slate-400 uppercase">Live Intakes</span>
            <p className="text-xl font-mono font-bold text-slate-100 mt-1">{totals.intakes}</p>
          </div>
          <div className="bg-emerald-500/10 p-3 rounded-xl border border-emerald-500/25 text-center hover:bg-[#10b981]/15 transition-colors">
            <span className="text-[10px] font-mono font-bold text-emerald-300 uppercase">Live Adoptions</span>
            <p className="text-xl font-mono font-bold text-emerald-200 mt-1">{totals.adoptions}</p>
          </div>
          <div className="bg-orange-500/10 p-3 rounded-xl border border-orange-500/25 text-center hover:bg-orange-500/15 transition-colors">
            <span className="text-[10px] font-mono font-bold text-[#f26722] uppercase font-semibold">Live RTO Reclaims</span>
            <p className="text-xl font-mono font-bold text-orange-200 mt-1">{totals.rto}</p>
          </div>
          <div className="bg-indigo-500/10 p-3 rounded-xl border border-indigo-500/25 text-center hover:bg-indigo-500/15 transition-colors">
            <span className="text-[10px] font-mono font-bold text-indigo-300 uppercase">Intact Sterilized</span>
            <p className="text-xl font-mono font-bold text-indigo-200 mt-1">{totals.sterilized}</p>
          </div>
        </div>

        {/* Recharts Chart representation of Live Data */}
        <div className="h-[250px] w-full mt-4">
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart
              data={reports}
              margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
            >
              <XAxis dataKey="countyName" tick={{ fontSize: 9, fill: "#94A3B8" }} />
              <YAxis tick={{ fontSize: 10, fill: "#94A3B8" }} />
              <Tooltip
                contentStyle={{
                  backgroundColor: "#1c1c1e",
                  border: "1px solid rgba(255,255,255,0.1)",
                  borderRadius: "8px",
                  color: "#fff"
                }}
              />
              <Legend wrapperStyle={{ fontSize: "10px", marginTop: "10px", color: "#E2E8F0" }} />
              <Bar dataKey="intakes" name="Total Shelter Intakes" fill="rgba(255,255,255,0.15)" barSize={20} />
              <Bar dataKey="adoptions" name="Shelter Adoptions" fill="#10b981" barSize={12} />
              <Bar dataKey="returnToOwner" name="Return to Owner (RTO)" fill="#f26722" barSize={8} />
              <Line type="monotone" dataKey="sterilizedInShelter" name="Sterilization Operations" stroke="#6366f1" strokeWidth={2} dot={{ r: 3 }} />
            </ComposedChart>
          </ResponsiveContainer>
        </div>

        {/* User-submitted Firestore Reports Feed */}
        {user && firestoreReports.length > 0 && (
          <div className="mt-4 bg-indigo-500/5 border border-indigo-500/10 rounded-xl p-4 space-y-3">
            <h4 className="text-xs font-mono font-bold text-indigo-300 uppercase tracking-wider flex items-center justify-between">
              <span>Your Custom Cloud Statistics ({firestoreReports.length})</span>
              <span className="text-[9px] font-sans font-normal text-slate-400">Synced to Firestore</span>
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 max-h-[140px] overflow-y-auto pr-1">
              {firestoreReports.map((r) => (
                <div key={r.id} className="bg-black/45 rounded-lg p-3 flex items-center justify-between border border-indigo-500/10 text-xs shadow-inner">
                  <div>
                    <span className="font-bold text-white font-sans">{r.countyName}, {r.state}</span>
                    <div className="text-[10px] text-slate-400 font-mono mt-1 space-y-0.5">
                      <p>Intakes: <strong className="text-slate-200">{r.intakes}</strong> • Adoptions: <strong className="text-emerald-400">{r.adoptions}</strong></p>
                      <p>RTO reclaims: <strong className="text-[#f26722]">{r.returnToOwner}</strong> • Sterilizations: <strong className="text-indigo-400">{r.sterilizedInShelter}</strong></p>
                    </div>
                  </div>
                  <button
                    onClick={async () => {
                      if (window.confirm(`Are you sure you want to permanently delete your cloud report for ${r.countyName}?`)) {
                        try {
                          await deleteDoc(doc(db, "shelterReports", r.id));
                        } catch (err) {
                          handleFirestoreError(err, OperationType.DELETE, `shelterReports/${r.id}`);
                        }
                      }
                    }}
                    className="hover:bg-rose-500/15 p-2 rounded-lg text-rose-400 hover:text-rose-300 transition-colors cursor-pointer shrink-0 border border-transparent hover:border-rose-500/10"
                    title="Delete record"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="text-[10px] text-slate-400 font-sans border-t border-white/10 pt-3 flex items-center gap-1">
          <HelpCircle className="h-3.5 w-3.5 text-[#f26722]" />
          <span>Real-time records model active rescue metrics to analyze spay/neuter correlations directly.</span>
        </div>
      </div>

      {/* 2. Redemption policy simulator (xl:col-span-12 lg:xl:col-span-5) */}
      <div className="xl:col-span-5 bg-white/5 backdrop-blur-md rounded-2xl border border-white/10 p-6 flex flex-col justify-between space-y-6">
        <div className="space-y-2">
          <span className="text-xs font-mono font-semibold text-[#f26722] uppercase tracking-wider block">
            Adversary / Advocacy Modeling
          </span>
          <h2 className="text-xl font-sans font-bold text-white tracking-tight flex items-center gap-2">
            <Dna className="text-[#f26722] h-5 w-5" /> RTO Sterilization Impact Simulator
          </h2>
          <p className="text-xs text-slate-300">
            Drafted for Reghan Lynch and Kelsey Gilmore-Futeral to measure policy performance metrics and stray reductions
          </p>
        </div>

        {/* Simulator controls */}
        <div className="bg-[#f26722]/5 p-4 rounded-xl border border-[#f26722]/15 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <span className="text-xs font-mono font-bold text-slate-200">REDEMPTION POLICY PROPOSAL:</span>
            <button
              onClick={() => setIsMandateSimulated(!isMandateSimulated)}
              className={`text-xs px-3 py-1.5 rounded-lg font-bold tracking-wide transition-all cursor-pointer ${
                isMandateSimulated
                  ? "bg-[#f26722] text-white shadow-lg shadow-orange-500/25"
                  : "bg-white/5 text-slate-300 border border-white/5 hover:bg-white/10"
              }`}
            >
              {isMandateSimulated ? "Mandatory Pre-Release RTO Enforced" : "Standard Voluntarily Frame"}
            </button>
          </div>

          <p className="text-[10px] text-slate-400 leading-relaxed font-sans">
            Toggling this activates a simulated **Pre-Redemption Sterilization Mandate**, requiring animal shelters to spay or neuter all impounded intact animals prior to returning them to their owners (Requirement 8).
          </p>

          <div className="space-y-3 pt-2">
            {/* Sliders */}
            <div>
              <div className="flex justify-between text-[11px] text-slate-300 font-sans mb-1">
                <span>Current Spay/Neuter Compliance</span>
                <span className="font-mono font-semibold text-[#f26722]">{complianceSlider}%</span>
              </div>
              <input
                type="range"
                min="50"
                max="95"
                value={complianceSlider}
                onChange={(e) => setComplianceSlider(Number(e.target.value))}
                className="w-full accent-[#f26722] bg-white/10 h-1.5 rounded-lg appearance-none cursor-pointer"
              />
            </div>

            <div>
              <div className="flex justify-between text-[11px] text-slate-300 font-sans mb-1">
                <span>Base Annual Intake (Stray Run-At-Large)</span>
                <span className="font-mono font-semibold text-[#f26722]">{annualIntakeSlider} strays</span>
              </div>
              <input
                type="range"
                min="500"
                max="8000"
                step="100"
                value={annualIntakeSlider}
                onChange={(e) => setAnnualIntakeSlider(Number(e.target.value))}
                className="w-full accent-[#f26722] bg-white/10 h-1.5 rounded-lg appearance-none cursor-pointer"
              />
            </div>
          </div>
        </div>

        {/* Simulator Outputs: Before vs After */}
        <div className="space-y-3">
          <h4 className="text-xs font-mono font-bold text-slate-200 uppercase tracking-wider">
            Projected Systemic Outcomes Projections
          </h4>

          <div className="grid grid-cols-3 gap-3">
            {/* compliance */}
            <div className="bg-white/5 p-3 rounded-lg border border-white/10 text-center space-y-1 hover:bg-white/10 transition-colors">
              <span className="text-[10px] text-slate-400">Sterilization Level</span>
              <p className="text-xs font-mono text-slate-500 line-through">{simulations.complyBefore}%</p>
              <p className="text-sm font-mono font-bold text-[#f26722] flex items-center justify-center gap-1">
                {simulations.complyAfter}% <Award className="h-3.5 w-3.5" />
              </p>
            </div>

            {/* intakes */}
            <div className="bg-white/5 p-3 rounded-lg border border-white/10 text-center space-y-1 hover:bg-white/10 transition-colors">
              <span className="text-[10px] text-slate-400">Stray Intakes</span>
              <p className="text-xs font-mono text-slate-500 line-through">{simulations.intakeBefore}</p>
              <p className="text-sm font-mono font-bold text-emerald-400 flex items-center justify-center gap-1">
                {simulations.intakeAfter} <TrendingDown className="h-3.5 w-3.5" />
              </p>
            </div>

            {/* euthanasia */}
            <div className="bg-white/5 p-3 rounded-lg border border-white/10 text-center space-y-1 hover:bg-white/10 transition-colors">
              <span className="text-[10px] text-slate-400">Euthanasia Level</span>
              <p className="text-xs font-mono text-slate-400 line-through">{simulations.euthaBefore}</p>
              <p className="text-sm font-mono font-bold text-rose-400">
                {simulations.euthaAfter}
              </p>
            </div>
          </div>

          {/* Core policy lesson block */}
          <div className="bg-[#f26722]/5 border border-[#f26722]/15 text-slate-100 rounded-xl p-3.5 space-y-2 text-xs">
            <span className="bg-[#f26722] text-white text-[9px] px-2 py-0.5 rounded font-mono font-bold uppercase tracking-wider">
              Legisative Impact Memo
            </span>
            <p className="leading-relaxed text-slate-300 font-sans">
              Implementing pre-release RTO sterilization mandates induces a **Policy Performance Premium** (p.1 California Index). By converting intact repeat strays directly during redemption holds, community risk models prove an immediate **12% decline in subsequent shelter births** and **over 20% reduction in annual county running-at-large entries**. Any financial escape valves (medical/breeding waivers) ensure low-income compliance.
            </p>
          </div>
        </div>

      </div>

    </section>
  );
}
