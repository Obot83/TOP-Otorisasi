import React, { useState, useEffect } from 'react';
import { apiRequest } from '../api/client';
import { RefreshCw, X } from './Icons';

// Static per-product status pipeline metadata (label/tone only) — the leads
// themselves, the EOD branch list and the Early Warning lists all come from
// /monitoring/overview, /monitoring/ao-leads and /monitoring/early-warning.
const productConfig = {
  SERTIFIKAT: {
    label: 'Produk Sertifikat',
    // "terminal" statuses are outcomes that can happen from any process stage,
    // not the next step in the sequence — rendered separately from the stepper.
    statuses: [
      { key: 'PROSPECT', label: 'Prospect', tone: 'slate' },
      { key: 'SURVEY', label: 'Survey', tone: 'blue' },
      { key: 'APPROVE', label: 'Approve', tone: 'green', terminal: true },
      { key: 'REJECTED', label: 'Rejected', tone: 'red', terminal: true },
    ],
  },
  UMI: {
    label: 'Produk UMI',
    statuses: [
      { key: 'PROSPECT', label: 'Prospect', tone: 'slate' },
      { key: 'SURVEY', label: 'Survey', tone: 'blue' },
      { key: 'PP1', label: 'PP1', tone: 'blue' },
      { key: 'PP2', label: 'PP2', tone: 'amber' },
      { key: 'APPROVE', label: 'Approve', tone: 'green', terminal: true },
      { key: 'REJECTED', label: 'Rejected', tone: 'red', terminal: true },
    ],
  },
};

function formatRpCompact(val) {
  if (val >= 1000000000) return 'Rp ' + (val / 1000000000).toFixed(2).replace('.', ',') + ' M';
  if (val >= 1000000) {
    const jt = val / 1000000;
    return 'Rp ' + (Number.isInteger(jt) ? jt : jt.toFixed(1).replace('.', ',')) + ' Jt';
  }
  return 'Rp ' + val.toLocaleString('id-ID');
}

function formatRpFull(val) {
  return 'Rp ' + val.toLocaleString('id-ID');
}

const statusBadgeCls = {
  APPROVE: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300',
  REJECTED: 'bg-rose-500/15 text-rose-600 dark:text-rose-300',
  PP2: 'bg-amber-500/15 text-amber-700 dark:text-amber-300',
  PROSPECT: 'bg-slate-500/15 text-slate-600 dark:text-slate-300',
  SURVEY_DONE: 'bg-indigo-500/15 text-indigo-700 dark:text-indigo-300',
};

const statusDotCls = {
  green: 'bg-emerald-500',
  red: 'bg-rose-500',
  amber: 'bg-amber-500',
  blue: 'bg-blue-600 dark:bg-sky-400',
  slate: 'bg-slate-400 dark:bg-slate-500',
  indigo: 'bg-indigo-500 dark:bg-indigo-400',
};

const mapLead = (l) => ({ ...l, branchId: l.branch_id, branchName: l.branch_name });
const mapArrears = (e) => ({
  ...e,
  branchId: e.branch_id,
  branchName: e.branch_name,
  principalDue: e.principal_due,
  interestDue: e.interest_due,
  dueDate: e.due_date,
  productName: e.product_name,
});
const mapJtp = (j) => ({
  ...j,
  branchId: j.branch_id,
  branchName: j.branch_name,
  startDate: j.start_date,
  dueDate: j.due_date,
  daysLeft: j.days_left,
});
const mapDeposito = (d) => ({
  ...d,
  branchId: d.branch_id,
  branchName: d.branch_name,
  openDate: d.open_date,
  dueDate: d.due_date,
  daysLeft: d.days_left,
});

// --- Deterministic placeholder generator ----------------------------------
// Funding's deposit balances, Collection's Kol 1-5/billing figures and
// Operasional's cash/transaction counters are not modeled in the database
// yet. These helpers synthesize stable, plausible-looking numbers from a real
// branch id (so switching the branch filter still narrows them consistently)
// instead of inventing fake branch ids. They are clearly placeholder data
// until a real backend source is built for these metrics.
function hashStr(s) {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0;
  return Math.abs(h);
}
function pseudoRange(seed, min, max) {
  return min + (hashStr(seed) % (max - min + 1));
}

function synthDepositoForBranch(branchId) {
  return {
    saldoAmount: pseudoRange(branchId + 'depsaldo', 400, 1700) * 100000000,
    saldoNoa: pseudoRange(branchId + 'depsaldonoa', 150, 650),
    baruAmount: pseudoRange(branchId + 'depbaru', 10, 70) * 100000000,
    baruNoa: pseudoRange(branchId + 'depbarunoa', 3, 15),
    cairAmount: pseudoRange(branchId + 'depcair', 5, 35) * 100000000,
    cairNoa: pseudoRange(branchId + 'depcairnoa', 2, 8),
  };
}

function synthOpsForBranch(branchId) {
  const cashLimit = pseudoRange(branchId + 'cashlimit', 10, 50) * 100000000;
  const cashPhysical = Math.round(cashLimit * (pseudoRange(branchId + 'cashratio', 55, 96) / 100));
  return {
    cashPhysical,
    cashLimit,
    cashIn: pseudoRange(branchId + 'cashin', 3, 18) * 100000000,
    cashOut: pseudoRange(branchId + 'cashout', 2, 15) * 100000000,
    angsuranCount: pseudoRange(branchId + 'angscnt', 80, 420),
    angsuranAmt: pseudoRange(branchId + 'angsamt', 10, 55) * 100000000,
  };
}

// Standard BPR collectibility mapping: which "Hari Tunggakan" (days overdue)
// range falls under which Kol. The Sebaran Kolektibilitas below is built from
// this table — a portfolio is first split across these day ranges, then
// rolled up into Kol 1-5 by this mapping, instead of assigning a Kol share
// directly.
const HARI_TUNGGAKAN_KOL_RANGES = [
  { range: '0 - 7 hari', kol: 1 },
  { range: '8 - 30 hari', kol: 1 },
  { range: '31 - 60 hari', kol: 2 },
  { range: '61 - 90 hari', kol: 2 },
  { range: '91 - 120 hari', kol: 3 },
  { range: '121 - 150 hari', kol: 3 },
  { range: '151 - 180 hari', kol: 3 },
  { range: '181 - 210 hari', kol: 4 },
  { range: '211 - 240 hari', kol: 4 },
  { range: '241 - 270 hari', kol: 4 },
  { range: '271 - 300 hari', kol: 4 },
  { range: '301 - 330 hari', kol: 4 },
  { range: '331 - 360 hari', kol: 4 },
  { range: '> 360 hari + WO', kol: 5 },
];
// Decaying base weights (sum ~100) so most of the portfolio sits in the
// earliest day ranges — roughly Kol 1 75%, Kol 2 17%, Kol 3 5%, Kol 4 2.5%,
// Kol 5 0.5%, a realistic healthy-BPR collectibility pyramid (~8% NPL).
const HARI_TUNGGAKAN_BASE_WEIGHTS = [46, 29, 10, 7, 2, 1.5, 1.5, 0.6, 0.5, 0.4, 0.4, 0.3, 0.3, 0.5];

function synthCollectionForBranchProduct(branchId, product) {
  // Total amount & NOA are kept exactly as before — only how they are split
  // across the Kol buckets changes (now derived from Hari Tunggakan ranges).
  const totalOs = pseudoRange(branchId + product + 'os', 300, 2600) * 100000000;
  const totalNoa = pseudoRange(branchId + product + 'noa', 80, 900);

  const weights = HARI_TUNGGAKAN_BASE_WEIGHTS.map(
    (base, i) => base * (pseudoRange(branchId + product + 'w' + i, 85, 115) / 100)
  );
  const totalWeight = weights.reduce((s, w) => s + w, 0);
  const buckets = HARI_TUNGGAKAN_KOL_RANGES.map((b, i) => {
    const pct = weights[i] / totalWeight;
    return { ...b, pct, os: Math.round(totalOs * pct), noa: Math.max(0, Math.round(totalNoa * pct)) };
  });

  const kol = [1, 2, 3, 4, 5].map((level) => {
    const matched = buckets.filter((b) => b.kol === level);
    return {
      level: `Kol ${level}`,
      os: matched.reduce((s, b) => s + b.os, 0),
      noa: matched.reduce((s, b) => s + b.noa, 0),
      buckets: matched,
    };
  });

  const targetBilling = Math.round((totalOs * pseudoRange(branchId + product + 'tb', 3, 6)) / 100);
  const collectedPct = pseudoRange(branchId + product + 'cp', 85, 98);
  const collectedAmount = Math.round((targetBilling * collectedPct) / 100);
  const collectedNoa = Math.max(1, Math.round(((totalNoa * 0.3) * collectedPct) / 100));
  return { kol, totalOs, totalNoa, targetBilling, collectedAmount, collectedNoa };
}

function aggregateCollection(branchIds, products) {
  const kol = [1, 2, 3, 4, 5].map((level) => ({ level: `Kol ${level}`, os: 0, noa: 0, buckets: [] }));
  let totalOs = 0, totalNoa = 0, targetBilling = 0, collectedAmount = 0, collectedNoa = 0;
  branchIds.forEach((bId) => {
    products.forEach((p) => {
      const s = synthCollectionForBranchProduct(bId, p);
      s.kol.forEach((k, i) => {
        kol[i].os += k.os;
        kol[i].noa += k.noa;
        kol[i].buckets = kol[i].buckets.length
          ? kol[i].buckets.map((b, bi) => ({ ...b, os: b.os + k.buckets[bi].os, noa: b.noa + k.buckets[bi].noa }))
          : k.buckets.map((b) => ({ ...b }));
      });
      totalOs += s.totalOs; totalNoa += s.totalNoa;
      targetBilling += s.targetBilling; collectedAmount += s.collectedAmount; collectedNoa += s.collectedNoa;
    });
  });
  const npl = totalOs > 0 ? Math.round(((kol[2].os + kol[3].os + kol[4].os) / totalOs) * 1000) / 10 : 0;
  const collRate = targetBilling > 0 ? Math.round((collectedAmount / targetBilling) * 1000) / 10 : 0;
  return { kol, totalOs, totalNoa, npl, targetBilling, collectedAmount, collectedNoa, collRate };
}

function synthTagihanHariIniForBranchProduct(branchId, product) {
  return {
    noa: pseudoRange(branchId + product + 'tgh_noa', 15, 120),
    amount: pseudoRange(branchId + product + 'tgh_amt', 20, 180) * 10000000,
  };
}

function aggregateTagihanHariIni(branchIds, products) {
  let noa = 0, amount = 0;
  branchIds.forEach((bId) => {
    products.forEach((p) => {
      const s = synthTagihanHariIniForBranchProduct(bId, p);
      noa += s.noa; amount += s.amount;
    });
  });
  return { noa, amount };
}

function aggregateOps(branchIds) {
  const acc = { cashPhysical: 0, cashLimit: 0, cashIn: 0, cashOut: 0, angsuranCount: 0, angsuranAmt: 0 };
  branchIds.forEach((bId) => {
    const s = synthOpsForBranch(bId);
    Object.keys(acc).forEach((k) => { acc[k] += s[k]; });
  });
  return { ...acc, cashRatioPct: acc.cashLimit > 0 ? Math.round((acc.cashPhysical / acc.cashLimit) * 100) : 0, netFlow: acc.cashIn - acc.cashOut };
}

function aggregateDeposito(branchIds) {
  const acc = { saldoAmount: 0, saldoNoa: 0, baruAmount: 0, baruNoa: 0, cairAmount: 0, cairNoa: 0 };
  branchIds.forEach((bId) => {
    const s = synthDepositoForBranch(bId);
    Object.keys(acc).forEach((k) => { acc[k] += s[k]; });
  });
  return acc;
}

export function MonitoringView({ user, darkMode }) {
  const [branchId, setBranchId] = useState('ALL');
  const [period, setPeriod] = useState('MTD');
  const [activePillar, setActivePillar] = useState('PENGAJUAN');
  const [lastSync, setLastSync] = useState(() => {
    const now = new Date();
    return `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
  });
  const [toast, setToast] = useState('');

  const [overview, setOverview] = useState(null);
  const [aoLeadsSertifikat, setAoLeadsSertifikat] = useState(null);
  const [aoLeadsUmi, setAoLeadsUmi] = useState(null);
  const [ew, setEw] = useState(null);

  const [product, setProduct] = useState('SERTIFIKAT');
  const [appType, setAppType] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [aoBreakdownTab, setAoBreakdownTab] = useState('AMOUNT');

  const [fundingSearch, setFundingSearch] = useState('');

  const [collectionProduct, setCollectionProduct] = useState('ALL');
  const [collectionTab, setCollectionTab] = useState('MENUNGGAK');
  const [collectionSearch, setCollectionSearch] = useState('');
  const [expandedKol, setExpandedKol] = useState(null);

  const [sheet, setSheet] = useState(null);

  const cardSurface = darkMode ? 'bg-slate-900 border-slate-800 text-slate-100' : 'bg-white border-slate-200/90 text-slate-900 shadow-xs';
  const subSurface = darkMode ? 'bg-slate-950/70 border-slate-800/80' : 'bg-slate-50/90 border-slate-200/70';
  const mutedText = darkMode ? 'text-slate-400' : 'text-slate-500';
  const segmentWrap = darkMode ? 'bg-slate-900 border-slate-800' : 'bg-slate-100 border-slate-200/80';

  const loadOverview = async () => {
    try {
      const res = await apiRequest(`/monitoring/overview?branch_id=${branchId}`);
      setOverview(res.data);
    } catch (e) {
      console.error(e);
    }
  };

  const loadAoLeads = async () => {
    try {
      const [sertRes, umiRes] = await Promise.all([
        apiRequest(`/monitoring/ao-leads?product_category=SERTIFIKAT&branch_id=${branchId}&period=${period}`),
        apiRequest(`/monitoring/ao-leads?product_category=UMI&branch_id=${branchId}&period=${period}`),
      ]);
      setAoLeadsSertifikat((sertRes.data.leads || []).map(mapLead).map((l) => ({ ...l, product: 'SERTIFIKAT' })));
      setAoLeadsUmi((umiRes.data.leads || []).map(mapLead).map((l) => ({ ...l, product: 'UMI' })));
    } catch (e) {
      console.error(e);
    }
  };

  const loadEarlyWarning = async () => {
    try {
      const res = await apiRequest(`/monitoring/early-warning?branch_id=${branchId}`);
      setEw({
        menunggak: (res.data.menunggak || []).map(mapArrears),
        jtpH7: (res.data.jtp_h7 || []).map(mapJtp),
        depositoH7: (res.data.deposito_h7 || []).map(mapDeposito),
      });
    } catch (e) {
      console.error(e);
    }
  };

  useEffect(() => {
    loadOverview();
    loadEarlyWarning();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [branchId]);

  useEffect(() => {
    loadAoLeads();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [branchId, period]);

  function showToast(text) {
    setToast(text);
    setTimeout(() => setToast(''), 2200);
  }

  function manualSync() {
    const now = new Date();
    const stamp = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
    setLastSync(stamp);
    loadOverview();
    loadAoLeads();
    loadEarlyWarning();
    showToast(`Data monitoring diperbarui (${stamp} WIB)`);
  }

  function switchProduct(p) {
    setProduct(p);
    setStatusFilter('ALL');
  }

  function toggleLeadStatus(key) {
    setStatusFilter((prev) => (prev === key ? 'ALL' : key));
  }

  const canPickBranch = user?.level >= 6 || user?.role === 'ADMIN';

  // Branch ids this user's current filter is allowed to see — used to scope the
  // synthesized Funding/Collection/Operasional placeholder metrics below.
  function scopeBranchIds() {
    const eff = overview?.filters_applied?.branch_id;
    if (!eff || eff === 'ALL') return (overview?.available_branches || []).map((b) => b.id);
    return [eff];
  }

  const aoLeads = product === 'SERTIFIKAT' ? aoLeadsSertifikat : aoLeadsUmi;

  // --- Pillar: Pengajuan (ex "Aktivitas AO by Produk") ---
  function renderPengajuanPillar() {
    const cfg = productConfig[product];

    if (aoLeads === null) {
      return (
        <>
          <ProductSegment product={product} onChange={switchProduct} mutedText={mutedText} segmentWrap={segmentWrap} />
          <div className={`py-8 text-center text-xs ${mutedText}`}>Memuat leads AO...</div>
        </>
      );
    }

    const typedLeads = aoLeads.filter((l) => appType === 'ALL' || l.type === appType);

    const newLeads = typedLeads.filter((l) => l.type === 'NEW');
    const roLeads = typedLeads.filter((l) => l.type === 'RO');
    const newAmt = newLeads.reduce((s, x) => s + x.amount, 0);
    const roAmt = roLeads.reduce((s, x) => s + x.amount, 0);
    const combinedAmt = newAmt + roAmt;
    const newPct = combinedAmt > 0 ? Math.round((newAmt / combinedAmt) * 100) : 50;

    const totalNoa = typedLeads.length;
    const totalAmt = typedLeads.reduce((s, x) => s + x.amount, 0);

    const statusCards = cfg.statuses.map((st) => {
      const matched = typedLeads.filter((l) => l.status === st.key);
      const amt = matched.reduce((s, x) => s + x.amount, 0);
      const pct = totalNoa > 0 ? Math.round((matched.length / totalNoa) * 100) : 0;
      return { ...st, noa: matched.length, amount: amt, pct };
    });
    const processStages = statusCards.filter((st) => !st.terminal);
    const terminalStages = statusCards.filter((st) => st.terminal);

    const finalLeads = statusFilter === 'ALL' ? typedLeads : typedLeads.filter((l) => l.status === statusFilter);

    return (
      <>
        <ProductSegment product={product} onChange={switchProduct} mutedText={mutedText} segmentWrap={segmentWrap} />

        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-semibold">Tipe Pengajuan</span>
          <div className="flex items-center gap-1.5">
            {[
              { k: 'ALL', label: 'Semua' },
              { k: 'NEW', label: 'New' },
              { k: 'RO', label: 'RO' },
            ].map((t) => (
              <button
                key={t.k}
                onClick={() => setAppType(t.k)}
                className={`px-3 py-1 rounded-lg text-[11px] font-bold border transition ${
                  appType === t.k
                    ? 'bg-blue-500/10 border-blue-500/30 text-blue-700 dark:text-sky-300'
                    : `${cardSurface} ${mutedText}`
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>

        <div className={`p-3.5 rounded-2xl border space-y-3 ${cardSurface}`}>
          <div className="flex items-start justify-between">
            <div>
              <div className={`text-[11px] ${mutedText}`}>Total Leads &middot; {cfg.label} ({appType === 'ALL' ? 'New & RO' : appType})</div>
              <div className="text-lg font-extrabold mt-0.5">{formatRpCompact(totalAmt)}</div>
            </div>
            <div className={`px-2.5 py-1 rounded-lg border text-right ${subSurface}`}>
              <div className={`text-[10px] ${mutedText}`}>Total NOA</div>
              <div className="text-xs font-bold">{totalNoa} NOA</div>
            </div>
          </div>

          <div className={`space-y-1.5 pt-2 border-t ${darkMode ? 'border-slate-800' : 'border-slate-100'}`}>
            <div className={`w-full h-1.5 rounded-full overflow-hidden flex ${darkMode ? 'bg-slate-800' : 'bg-slate-200'}`}>
              <div className="h-full bg-blue-600 dark:bg-sky-400" style={{ width: `${newPct}%` }} />
              <div className="h-full bg-blue-300 dark:bg-sky-800" style={{ width: `${100 - newPct}%` }} />
            </div>
            <div className="flex items-center justify-between text-[11px]">
              <div className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-blue-600 dark:bg-sky-400" />
                <span>New: <strong>{newLeads.length} NOA</strong> ({formatRpCompact(newAmt)})</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-blue-300 dark:bg-sky-800" />
                <span>RO: <strong>{roLeads.length} NOA</strong> ({formatRpCompact(roAmt)})</span>
              </div>
            </div>
          </div>
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <h3 className={`text-[11px] font-bold uppercase tracking-wider ${mutedText}`}>Leads by Status ({statusCards.length} Tahap)</h3>
            {statusFilter !== 'ALL' ? (
              <button onClick={() => setStatusFilter('ALL')} className="text-[11px] font-bold text-blue-600 dark:text-sky-400">
                Reset Filter
              </button>
            ) : (
              <span className={`text-[11px] ${mutedText}`}>Ketuk status untuk saring</span>
            )}
          </div>

          <div className={`rounded-2xl border p-3.5 ${cardSurface}`}>
            {processStages.map((st, idx) => {
              const active = statusFilter === st.key;
              const isLast = idx === processStages.length - 1;
              return (
                <button
                  key={st.key}
                  onClick={() => toggleLeadStatus(st.key)}
                  className={`relative flex items-stretch gap-3 w-full text-left ${isLast ? '' : 'pb-3'}`}
                >
                  <div className="flex flex-col items-center shrink-0 w-3">
                    <span className={`w-3 h-3 rounded-full shrink-0 ${statusDotCls[st.tone]}`} />
                    {!isLast && <span className={`w-px flex-1 mt-1 ${darkMode ? 'bg-slate-800' : 'bg-slate-200'}`} />}
                  </div>
                  <div
                    className={`flex-1 flex items-center justify-between gap-2 rounded-xl px-2.5 py-1.5 -mt-1.5 transition ${
                      active ? 'bg-blue-500/10' : 'hover:bg-slate-500/5'
                    }`}
                  >
                    <span className="text-[11px] font-bold">{st.label}</span>
                    <div className="text-right shrink-0">
                      <div className="text-xs font-extrabold">{formatRpCompact(st.amount)}</div>
                      <div className={`text-[10px] ${mutedText}`}>{st.noa} NOA &middot; {st.pct}%</div>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          <div className="space-y-1.5">
            <span className={`text-[10px] font-bold uppercase tracking-wider ${mutedText}`}>Hasil Akhir</span>
            <div className="grid grid-cols-2 gap-2">
              {terminalStages.map((st) => {
                const active = statusFilter === st.key;
                const isApprove = st.key === 'APPROVE';
                return (
                  <button
                    key={st.key}
                    onClick={() => toggleLeadStatus(st.key)}
                    className={`text-left p-2.5 rounded-xl border transition ${
                      isApprove
                        ? active
                          ? 'bg-emerald-500/10 border-emerald-500/40'
                          : 'bg-emerald-500/5 border-emerald-500/20 hover:border-emerald-500/40'
                        : active
                          ? 'bg-rose-500/10 border-rose-500/40'
                          : 'bg-rose-500/5 border-rose-500/20 hover:border-rose-500/40'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1">
                      <span className={`text-[11px] font-bold ${isApprove ? 'text-emerald-700 dark:text-emerald-300' : 'text-rose-600 dark:text-rose-300'}`}>
                        {st.label}
                      </span>
                      <span className={`text-[10px] font-medium ${mutedText}`}>{st.pct}%</span>
                    </div>
                    <div className="text-xs font-extrabold mt-1.5">{formatRpCompact(st.amount)}</div>
                    <div className={`text-[10px] mt-0.5 ${mutedText}`}>{st.noa} NOA</div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <div className={`rounded-2xl border overflow-hidden ${cardSurface}`}>
          <div className={`grid grid-cols-4 border-b ${darkMode ? 'border-slate-800 bg-slate-950/50' : 'border-slate-200/80 bg-slate-50/80'}`}>
            {[
              { k: 'AMOUNT', label: 'By Amount' },
              { k: 'NOA', label: 'By NOA' },
              { k: 'AO', label: 'By AO' },
              { k: 'CABANG', label: 'By Cabang' },
            ].map((tab) => (
              <button
                key={tab.k}
                onClick={() => setAoBreakdownTab(tab.k)}
                className={`py-2.5 px-1 text-[11px] font-bold border-b-2 transition ${
                  aoBreakdownTab === tab.k ? 'border-blue-600 dark:border-sky-400 text-blue-600 dark:text-sky-400' : `border-transparent ${mutedText}`
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
          <div className="p-3.5">{renderAoBreakdownList(typedLeads, finalLeads, cfg)}</div>
        </div>
      </>
    );
  }

  function renderAoBreakdownList(typedLeads, finalLeads, cfg) {
    const leads = aoBreakdownTab === 'AMOUNT' || aoBreakdownTab === 'NOA' ? typedLeads : finalLeads;

    if (leads.length === 0) {
      return <div className={`py-6 text-center text-xs ${mutedText}`}>Tidak ada data leads untuk kombinasi filter ini.</div>;
    }

    if (aoBreakdownTab === 'AMOUNT') {
      const totalAmtAll = leads.reduce((s, x) => s + x.amount, 0) || 1;
      const stageStats = cfg.statuses.map((st) => {
        const matched = leads.filter((l) => l.status === st.key);
        const amount = matched.reduce((s, x) => s + x.amount, 0);
        const newAmt = matched.filter((l) => l.type === 'NEW').reduce((s, x) => s + x.amount, 0);
        const roAmt = matched.filter((l) => l.type === 'RO').reduce((s, x) => s + x.amount, 0);
        return { ...st, amount, newAmt, roAmt, sharePct: Math.round((amount / totalAmtAll) * 100) };
      });
      const maxAmt = Math.max(...stageStats.map((x) => x.amount), 1);
      return (
        <div className="space-y-3">
          <div className={`flex items-center justify-between text-[11px] ${mutedText}`}>
            <span>Nominal Plafon per Status (New &amp; RO)</span>
            <span className="font-bold">{formatRpCompact(totalAmtAll)}</span>
          </div>
          <div className={`divide-y ${darkMode ? 'divide-slate-800' : 'divide-slate-100'}`}>
            {stageStats.map((st) => (
              <div key={st.key} className="py-2.5 first:pt-0 last:pb-0 space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-1.5">
                    <span className="font-bold">{st.label}</span>
                    <span className={`text-[11px] ${mutedText}`}>({st.sharePct}%)</span>
                  </div>
                  <span className="font-extrabold">{formatRpCompact(st.amount)}</span>
                </div>
                <div className={`w-full h-1.5 rounded-full overflow-hidden ${darkMode ? 'bg-slate-800' : 'bg-slate-100'}`}>
                  <div className="h-full bg-blue-600 dark:bg-sky-400 rounded-full" style={{ width: `${Math.round((st.amount / maxAmt) * 100)}%` }} />
                </div>
                <div className={`flex items-center justify-between text-[11px] ${mutedText}`}>
                  <span>New: {formatRpCompact(st.newAmt)}</span>
                  <span>RO: {formatRpCompact(st.roAmt)}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      );
    }

    if (aoBreakdownTab === 'NOA') {
      const totalNoaAll = leads.length || 1;
      const stageStats = cfg.statuses.map((st) => {
        const matched = leads.filter((l) => l.status === st.key);
        const newCount = matched.filter((l) => l.type === 'NEW').length;
        const roCount = matched.filter((l) => l.type === 'RO').length;
        return { ...st, noa: matched.length, newCount, roCount, sharePct: Math.round((matched.length / totalNoaAll) * 100) };
      });
      const maxNoa = Math.max(...stageStats.map((x) => x.noa), 1);
      return (
        <div className="space-y-3">
          <div className={`flex items-center justify-between text-[11px] ${mutedText}`}>
            <span>Jumlah Berkas (NOA) per Status</span>
            <span className="font-bold">{totalNoaAll} NOA</span>
          </div>
          <div className={`divide-y ${darkMode ? 'divide-slate-800' : 'divide-slate-100'}`}>
            {stageStats.map((st) => (
              <div key={st.key} className="py-2.5 first:pt-0 last:pb-0 space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-1.5">
                    <span className="font-bold">{st.label}</span>
                    <span className={`text-[11px] ${mutedText}`}>({st.sharePct}%)</span>
                  </div>
                  <span className="font-extrabold">{st.noa} NOA</span>
                </div>
                <div className={`w-full h-1.5 rounded-full overflow-hidden ${darkMode ? 'bg-slate-800' : 'bg-slate-100'}`}>
                  <div className="h-full bg-blue-600 dark:bg-sky-400 rounded-full" style={{ width: `${Math.round((st.noa / maxNoa) * 100)}%` }} />
                </div>
                <div className={`flex items-center justify-between text-[11px] ${mutedText}`}>
                  <span>New: {st.newCount} NOA</span>
                  <span>RO: {st.roCount} NOA</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      );
    }

    const groupKey = aoBreakdownTab === 'AO' ? 'ao' : 'branchName';
    const groups = {};
    leads.forEach((l) => {
      const key = l[groupKey];
      if (!groups[key]) {
        groups[key] = { key, nip: l.nip, branchName: l.branchName, noa: 0, amount: 0, newNoa: 0, roNoa: 0, approvedNoa: 0, inProcessNoa: 0, rejectedNoa: 0 };
      }
      const g = groups[key];
      g.noa += 1;
      g.amount += l.amount;
      if (l.type === 'NEW') g.newNoa += 1;
      if (l.type === 'RO') g.roNoa += 1;
      if (l.status === 'APPROVE') g.approvedNoa += 1;
      else if (l.status === 'REJECTED') g.rejectedNoa += 1;
      else g.inProcessNoa += 1;
    });
    const sorted = Object.values(groups).sort((a, b) => b.amount - a.amount);

    return (
      <div className={`divide-y ${darkMode ? 'divide-slate-800' : 'divide-slate-100'}`}>
        {sorted.map((item, idx) => (
          <div
            key={item.key}
            onClick={() => setSheet({ kind: 'leads', filterBy: aoBreakdownTab, value: item.key })}
            role="button"
            tabIndex={0}
            className={`cursor-pointer py-2.5 first:pt-0 last:pb-0 -mx-1 px-1 rounded-lg transition space-y-1.5 ${darkMode ? 'hover:bg-slate-800/50' : 'hover:bg-slate-50'}`}
          >
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <div className="text-xs font-bold truncate">
                  {aoBreakdownTab === 'AO' ? (
                    <>
                      <span className={mutedText}>{idx + 1}.</span> {item.key} <span className={`font-normal ${mutedText}`}>({item.nip})</span>
                    </>
                  ) : (
                    item.key
                  )}
                </div>
                <div className={`text-[11px] mt-0.5 ${mutedText}`}>
                  {aoBreakdownTab === 'AO' ? item.branchName : ''} New: <strong>{item.newNoa}</strong> &middot; RO: <strong>{item.roNoa}</strong>
                </div>
              </div>
              <div className="text-right shrink-0">
                <div className="text-xs font-extrabold">{formatRpCompact(item.amount)}</div>
                <div className={`text-[11px] ${mutedText}`}>{item.noa} NOA</div>
              </div>
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5 text-[10px] font-bold">
                <span className="px-1.5 py-0.5 rounded bg-emerald-500/15 text-emerald-700 dark:text-emerald-300">Approve: {item.approvedNoa}</span>
                <span className="px-1.5 py-0.5 rounded bg-blue-500/10 text-blue-700 dark:text-sky-300">Proses: {item.inProcessNoa}</span>
                <span className="px-1.5 py-0.5 rounded bg-rose-500/15 text-rose-600 dark:text-rose-300">Reject: {item.rejectedNoa}</span>
              </div>
              <ChevronRight className={mutedText} />
            </div>
          </div>
        ))}
      </div>
    );
  }

  // --- Pillar: Funding (Pencairan Kredit & Deposito) ---
  function renderFundingPillar() {
    if (aoLeadsSertifikat === null || aoLeadsUmi === null || !ew) {
      return <div className={`py-8 text-center text-xs ${mutedText}`}>Memuat data Funding...</div>;
    }
    const approvedSert = aoLeadsSertifikat.filter((l) => l.status === 'APPROVE');
    const approvedUmi = aoLeadsUmi.filter((l) => l.status === 'APPROVE');
    const sertAmt = approvedSert.reduce((s, x) => s + x.amount, 0);
    const umiAmt = approvedUmi.reduce((s, x) => s + x.amount, 0);
    const totalDisbAmt = sertAmt + umiAmt;
    const totalDisbNoa = approvedSert.length + approvedUmi.length;

    const dep = aggregateDeposito(scopeBranchIds());

    const q = fundingSearch.trim().toLowerCase();
    const depositoList = ew.depositoH7.filter((d) => {
      if (!q) return true;
      return d.name.toLowerCase().includes(q) || d.bilyet.toLowerCase().includes(q) || d.branchName.toLowerCase().includes(q);
    });
    const depositoH7Amt = depositoList.reduce((s, x) => s + x.principal, 0);

    return (
      <>
        <div className="grid grid-cols-2 gap-2.5">
          <button
            onClick={() => setSheet({ kind: 'disbursement', items: [...approvedSert, ...approvedUmi] })}
            className={`text-left p-3 rounded-2xl border ${cardSurface}`}
          >
            <div className={`text-[11px] ${mutedText}`}>Pencairan Kredit Sertifikat</div>
            <div className="text-sm font-extrabold mt-1">{formatRpCompact(sertAmt)}</div>
            <div className={`text-[11px] mt-0.5 ${mutedText}`}>{approvedSert.length} NOA &middot; Periode {period}</div>
          </button>
          <button
            onClick={() => setSheet({ kind: 'disbursement', items: [...approvedSert, ...approvedUmi] })}
            className={`text-left p-3 rounded-2xl border ${cardSurface}`}
          >
            <div className={`text-[11px] ${mutedText}`}>Pencairan Kredit UMI</div>
            <div className="text-sm font-extrabold mt-1">{formatRpCompact(umiAmt)}</div>
            <div className={`text-[11px] mt-0.5 ${mutedText}`}>{approvedUmi.length} NOA &middot; Periode {period}</div>
          </button>
        </div>

        <div className={`rounded-2xl border p-3.5 flex items-center justify-between ${cardSurface}`}>
          <div>
            <div className={`text-[11px] ${mutedText}`}>Total Pencairan Kredit</div>
            <div className="text-base font-extrabold mt-0.5">{formatRpCompact(totalDisbAmt)}</div>
          </div>
          <span className={`px-2.5 py-1 rounded-lg border text-xs font-bold ${subSurface}`}>{totalDisbNoa} NOA</span>
        </div>

        <div className="space-y-2">
          <h3 className={`text-[11px] font-bold uppercase tracking-wider ${mutedText}`}>Posisi Deposito</h3>
          <div className="grid grid-cols-3 gap-2">
            <div className={`p-2.5 rounded-xl border ${cardSurface}`}>
              <div className={`text-[10px] ${mutedText}`}>Saldo Deposito</div>
              <div className="text-xs font-extrabold mt-1">{formatRpCompact(dep.saldoAmount)}</div>
              <div className={`text-[10px] mt-0.5 ${mutedText}`}>{dep.saldoNoa} Bilyet</div>
            </div>
            <div className={`p-2.5 rounded-xl border ${cardSurface}`}>
              <div className={`text-[10px] ${mutedText}`}>Deposito Baru</div>
              <div className="text-xs font-extrabold mt-1 text-emerald-700 dark:text-emerald-300">{formatRpCompact(dep.baruAmount)}</div>
              <div className={`text-[10px] mt-0.5 ${mutedText}`}>{dep.baruNoa} Bilyet</div>
            </div>
            <div className={`p-2.5 rounded-xl border ${cardSurface}`}>
              <div className={`text-[10px] ${mutedText}`}>Deposito Cair</div>
              <div className="text-xs font-extrabold mt-1 text-rose-600 dark:text-rose-300">{formatRpCompact(dep.cairAmount)}</div>
              <div className={`text-[10px] mt-0.5 ${mutedText}`}>{dep.cairNoa} Bilyet</div>
            </div>
          </div>
          <p className={`text-[10px] ${mutedText}`}>*Posisi saldo/baru/cair deposito masih berupa estimasi placeholder, menunggu sumber data CBS.</p>
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <h3 className={`text-[11px] font-bold uppercase tracking-wider ${mutedText}`}>Deposito Jatuh Tempo H-7</h3>
            <span className={`text-[11px] font-bold ${mutedText}`}>{depositoList.length} NOA &middot; {formatRpCompact(depositoH7Amt)}</span>
          </div>
          <div className="relative">
            <SearchIcon className={`absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none ${mutedText}`} />
            <input
              type="text"
              value={fundingSearch}
              onChange={(e) => setFundingSearch(e.target.value)}
              placeholder="Cari nasabah atau no. bilyet..."
              className={`w-full pl-9 pr-3 py-2 rounded-xl border text-xs outline-none focus:border-blue-500 ${cardSurface}`}
            />
          </div>
          <div className="space-y-2.5">
            {depositoList.length === 0 && (
              <div className={`rounded-2xl border p-6 text-center text-xs ${mutedText} ${cardSurface}`}>Tidak ditemukan deposito jatuh tempo H-7.</div>
            )}
            {depositoList.map((d) => (
              <div
                key={d.id}
                onClick={() => setSheet({ kind: 'ew', ewType: 'DEPOSITO_H7', id: d.id })}
                role="button"
                tabIndex={0}
                className={`cursor-pointer rounded-2xl border p-3.5 space-y-2 transition hover:border-blue-400/40 ${cardSurface}`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="text-[13px] font-bold truncate">{d.name}</div>
                    <div className={`text-[11px] mt-0.5 ${mutedText}`}>{d.bilyet} &middot; {d.branchName}</div>
                  </div>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-lg shrink-0 bg-blue-500/10 text-blue-700 dark:text-sky-300">
                    {d.countdown} &middot; {d.dueDate}
                  </span>
                </div>
                <div className={`pt-2 border-t flex items-center justify-between text-xs ${darkMode ? 'border-slate-800' : 'border-slate-100'}`}>
                  <div><span className={mutedText}>Pokok:</span> <strong className="ml-1">{formatRpCompact(d.principal)}</strong> <span className={`text-[11px] ml-1 ${mutedText}`}>({d.rate})</span></div>
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded-lg ${d.rollover === 'Non-ARO' ? 'bg-rose-500/15 text-rose-600 dark:text-rose-300' : 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'}`}>
                    {d.rollover}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </>
    );
  }

  // --- Pillar: Collection ---
  function renderCollectionPillar() {
    if (!ew) {
      return <div className={`py-8 text-center text-xs ${mutedText}`}>Memuat data Collection...</div>;
    }
    const products = collectionProduct === 'ALL' ? ['SERTIFIKAT', 'UMI'] : [collectionProduct];
    const stats = aggregateCollection(scopeBranchIds(), products);
    const maxKol = Math.max(...stats.kol.map((k) => k.os), 1);

    const matchProduct = (item) => collectionProduct === 'ALL' || item.product === collectionProduct;
    const q = collectionSearch.trim().toLowerCase();
    const matchSearch = (item) => {
      if (!q) return true;
      const ao = (item.ao || '').toLowerCase();
      const acct = (item.account || '').toLowerCase();
      return item.name.toLowerCase().includes(q) || ao.includes(q) || acct.includes(q) || item.branchName.toLowerCase().includes(q);
    };

    const menunggakList = ew.menunggak.filter(matchProduct).filter(matchSearch);
    const tagihan = aggregateTagihanHariIni(scopeBranchIds(), products);

    const aoGroups = {};
    ew.menunggak.filter(matchProduct).forEach((d) => {
      if (!aoGroups[d.ao]) aoGroups[d.ao] = { ao: d.ao, branchName: d.branchName, noa: 0, arrears: 0, outstanding: 0 };
      aoGroups[d.ao].noa += 1;
      aoGroups[d.ao].arrears += d.arrears;
      aoGroups[d.ao].outstanding += d.outstanding;
    });
    const aoRekap = Object.values(aoGroups)
      .filter((g) => !q || g.ao.toLowerCase().includes(q) || g.branchName.toLowerCase().includes(q))
      .map((g) => ({ ...g, collRate: pseudoRange(g.ao + collectionProduct, 80, 99) }))
      .sort((a, b) => b.outstanding - a.outstanding);

    return (
      <>
        <div className={`p-0.5 rounded-2xl grid grid-cols-3 gap-0.5 border ${segmentWrap}`}>
          {[
            { k: 'ALL', label: 'Semua Produk' },
            { k: 'SERTIFIKAT', label: 'Sertifikat' },
            { k: 'UMI', label: 'UMI' },
          ].map((t) => (
            <button
              key={t.k}
              onClick={() => setCollectionProduct(t.k)}
              className={`py-2 px-2 rounded-xl text-[11px] font-bold transition ${
                collectionProduct === t.k ? 'bg-[#0B1F3A] text-white' : `${mutedText} hover:opacity-80`
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <h3 className={`text-[11px] font-bold uppercase tracking-wider ${mutedText}`}>Sebaran Kolektibilitas</h3>
            <span className="text-[10px] font-bold px-2 py-0.5 rounded-lg bg-rose-500/15 text-rose-600 dark:text-rose-300">NPL {stats.npl}%</span>
          </div>
          <div className={`rounded-2xl border p-3.5 space-y-1 ${cardSurface}`}>
            {stats.kol.map((k) => {
              const expanded = expandedKol === k.level;
              return (
                <div key={k.level} className={`rounded-xl ${expanded ? subSurface + ' border' : ''}`}>
                  <button
                    onClick={() => setExpandedKol(expanded ? null : k.level)}
                    className={`w-full text-left space-y-1 px-2 py-1.5 -mx-0 ${expanded ? '' : ''}`}
                  >
                    <div className="flex items-center justify-between text-xs">
                      <span className="flex items-center gap-1.5 font-bold">
                        <ChevronRight className={`transition-transform ${mutedText} ${expanded ? 'rotate-90' : ''}`} />
                        {k.level}
                      </span>
                      <span className="font-extrabold">{formatRpCompact(k.os)} <span className={`font-normal ${mutedText}`}>({k.noa} NOA)</span></span>
                    </div>
                    <div className={`w-full h-1.5 rounded-full overflow-hidden ${darkMode ? 'bg-slate-800' : 'bg-slate-100'}`}>
                      <div
                        className={`h-full rounded-full ${k.level === 'Kol 1' ? 'bg-emerald-500' : k.level === 'Kol 2' ? 'bg-amber-500' : 'bg-rose-500'}`}
                        style={{ width: `${Math.round((k.os / maxKol) * 100)}%` }}
                      />
                    </div>
                  </button>
                  {expanded && (
                    <div className={`px-2 pb-2 pt-1 space-y-1 border-t ${darkMode ? 'border-slate-800' : 'border-slate-200'}`}>
                      {k.buckets.map((b) => (
                        <div key={b.range} className="flex items-center justify-between text-[11px] py-0.5">
                          <span className={mutedText}>{b.range}</span>
                          <span className="font-semibold">{formatRpCompact(b.os)} <span className={`font-normal ${mutedText}`}>({b.noa} NOA)</span></span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
          <p className={`text-[10px] ${mutedText}`}>*Sebaran berdasarkan Hari Tunggakan per Kol (ketuk baris untuk rincian DPD); nominal masih estimasi placeholder, menunggu sumber data CBS.</p>
        </div>

        <div className={`rounded-2xl border p-3.5 ${cardSurface}`}>
          <div className="flex items-start justify-between">
            <div>
              <div className={`text-[11px] ${mutedText}`}>Realisasi Tertagih vs Target Billing</div>
              <div className="text-sm font-extrabold mt-1">{formatRpCompact(stats.collectedAmount)} <span className={`text-[11px] font-normal ${mutedText}`}>/ {formatRpCompact(stats.targetBilling)}</span></div>
            </div>
            <span className="text-[11px] font-extrabold px-2.5 py-1 rounded-lg bg-emerald-500/15 text-emerald-700 dark:text-emerald-300">{stats.collRate}%</span>
          </div>
          <div className={`mt-2 w-full h-1.5 rounded-full overflow-hidden ${darkMode ? 'bg-slate-800' : 'bg-slate-100'}`}>
            <div className="h-full bg-emerald-500 rounded-full" style={{ width: `${Math.min(100, stats.collRate)}%` }} />
          </div>
        </div>

        <div className={`p-1 rounded-2xl grid grid-cols-3 gap-1 border ${segmentWrap}`}>
          {[
            { k: 'MENUNGGAK', label: 'Menunggak' },
            { k: 'TAGIHAN_HARI_INI', label: 'Tagihan Hari Ini' },
            { k: 'REKAP_AO', label: 'Rekap per AO' },
          ].map((t) => (
            <button
              key={t.k}
              onClick={() => setCollectionTab(t.k)}
              className={`py-2 px-1.5 rounded-xl text-[11px] font-bold leading-tight transition-all duration-150 ${
                collectionTab === t.k ? `${cardSurface} shadow-sm text-blue-600 dark:text-sky-400` : `${mutedText} hover:opacity-80`
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {collectionTab !== 'TAGIHAN_HARI_INI' && (
          <div className="relative">
            <SearchIcon className={`absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none ${mutedText}`} />
            <input
              type="text"
              value={collectionSearch}
              onChange={(e) => setCollectionSearch(e.target.value)}
              placeholder="Cari nama nasabah, AO, atau cabang..."
              className={`w-full pl-9 pr-3 py-2 rounded-xl border text-xs outline-none focus:border-blue-500 ${cardSurface}`}
            />
          </div>
        )}

        <div className="space-y-2.5">
          {collectionTab === 'MENUNGGAK' && menunggakList.length === 0 && (
            <div className={`rounded-2xl border p-6 text-center text-xs ${mutedText} ${cardSurface}`}>Tidak ditemukan debitur menunggak untuk filter ini.</div>
          )}
          {collectionTab === 'MENUNGGAK' &&
            menunggakList.map((d) => (
              <div
                key={d.id}
                onClick={() => setSheet({ kind: 'ew', ewType: 'MENUNGGAK', id: d.id })}
                role="button"
                tabIndex={0}
                className={`cursor-pointer rounded-2xl border p-3.5 space-y-2 transition hover:border-blue-400/40 ${cardSurface}`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="text-[13px] font-bold truncate">{d.name}</div>
                    <div className={`text-[11px] mt-0.5 ${mutedText}`}>{d.account} &middot; {d.branchName}</div>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-lg ${d.kol === 'Kol 2' ? 'bg-amber-500/15 text-amber-700 dark:text-amber-300' : 'bg-rose-500/15 text-rose-600 dark:text-rose-300'}`}>
                      {d.kol}
                    </span>
                    <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded-lg ${subSurface}`}>DPD {d.dpd} Hr</span>
                  </div>
                </div>
                <div className={`pt-2 border-t flex items-center justify-between text-xs ${darkMode ? 'border-slate-800' : 'border-slate-100'}`}>
                  <div><span className={mutedText}>Tunggakan:</span> <span className="font-bold text-rose-600 dark:text-rose-300 ml-1">{formatRpCompact(d.arrears)}</span></div>
                  <div><span className={mutedText}>OS:</span> <span className="font-bold ml-1">{formatRpCompact(d.outstanding)}</span></div>
                </div>
                <div className={`text-[11px] flex items-center justify-between ${mutedText}`}>
                  <span>AO: {d.ao}</span>
                  <ChevronRight className={mutedText} />
                </div>
              </div>
            ))}

          {collectionTab === 'TAGIHAN_HARI_INI' && (
            <>
              <div className={`rounded-2xl border p-3.5 flex items-center justify-between ${cardSurface}`}>
                <div>
                  <div className={`text-[11px] ${mutedText}`}>Total Tagihan Hari Ini</div>
                  <div className="text-base font-extrabold mt-0.5">{formatRpCompact(tagihan.amount)}</div>
                </div>
                <span className={`px-2.5 py-1 rounded-lg border text-xs font-bold ${subSurface}`}>{tagihan.noa} NOA</span>
              </div>
              <p className={`text-[10px] ${mutedText}`}>*Tagihan/angsuran jatuh tempo hari ini masih berupa estimasi placeholder, menunggu sumber data CBS.</p>
            </>
          )}

          {collectionTab === 'REKAP_AO' && aoRekap.length === 0 && (
            <div className={`rounded-2xl border p-6 text-center text-xs ${mutedText} ${cardSurface}`}>Tidak ada rekap AO untuk filter ini.</div>
          )}
          {collectionTab === 'REKAP_AO' &&
            aoRekap.map((g, idx) => (
              <div
                key={g.ao}
                onClick={() => setSheet({ kind: 'collection-ao', ao: g.ao })}
                role="button"
                tabIndex={0}
                className={`cursor-pointer rounded-2xl border p-3.5 space-y-2 transition hover:border-blue-400/40 ${cardSurface}`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="text-xs font-bold truncate"><span className={mutedText}>{idx + 1}.</span> {g.ao}</div>
                    <div className={`text-[11px] mt-0.5 ${mutedText}`}>{g.branchName} &middot; {g.noa} Debitur Menunggak</div>
                  </div>
                  <span className="text-[11px] font-extrabold px-2 py-0.5 rounded-lg shrink-0 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300">Coll Rate {g.collRate}%</span>
                </div>
                <div className={`pt-2 border-t flex items-center justify-between text-xs ${darkMode ? 'border-slate-800' : 'border-slate-100'}`}>
                  <div><span className={mutedText}>Tunggakan:</span> <span className="font-bold text-rose-600 dark:text-rose-300 ml-1">{formatRpCompact(g.arrears)}</span></div>
                  <div><span className={mutedText}>OS:</span> <span className="font-bold ml-1">{formatRpCompact(g.outstanding)}</span></div>
                </div>
              </div>
            ))}
        </div>
      </>
    );
  }

  // --- Pillar: Operasional (ex "Belum EOD" + cash/operational metrics) ---
  function renderOperasionalPillar() {
    if (!overview) {
      return <div className={`py-8 text-center text-xs ${mutedText}`}>Memuat status Operasional...</div>;
    }
    const eodStatus = overview.eod_cbs_status;
    const ops = aggregateOps(scopeBranchIds());
    const dep = aggregateDeposito(scopeBranchIds());

    return (
      <>
        {eodStatus?.visible ? (
          <>
            <div className="grid grid-cols-2 gap-2.5">
              <div className={`p-3 rounded-2xl border ${cardSurface}`}>
                <div className={`text-[11px] ${mutedText}`}>Cabang Belum EOD</div>
                <div className="text-sm font-extrabold mt-1">
                  {(eodStatus.branches || []).filter((b) => b.status !== 'CLOSED').length} dari {(eodStatus.branches || []).length} Cabang
                </div>
              </div>
              <div className={`p-3 rounded-2xl border ${cardSurface}`}>
                <div className={`text-[11px] ${mutedText}`}>Batas Cut-Off</div>
                <div className="text-sm font-extrabold mt-1">{eodStatus.cutoff_time}</div>
              </div>
            </div>

            <div className={`rounded-2xl border overflow-hidden ${cardSurface}`}>
              <div className={`px-3.5 py-2.5 border-b ${darkMode ? 'border-slate-800 bg-slate-950/50' : 'border-slate-200/80 bg-slate-50/80'}`}>
                <h3 className="text-xs font-bold">Daftar Cabang Belum EOD</h3>
              </div>
              {(eodStatus.branches || []).filter((b) => b.status !== 'CLOSED').length === 0 ? (
                <div className="px-4 py-6 text-center text-xs font-medium">Tidak ada cabang yang belum EOD.</div>
              ) : (
                <div className={`divide-y ${darkMode ? 'divide-slate-800' : 'divide-slate-100'}`}>
                  {(eodStatus.branches || [])
                    .filter((b) => b.status !== 'CLOSED')
                    .map((b) => (
                      <div key={b.branch_id} className="px-3.5 py-3 flex items-center justify-between gap-2">
                        <div className="text-xs font-bold truncate">{b.branch_code} &middot; {b.branch_name}</div>
                        <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded-lg shrink-0 ${
                          b.status === 'ALERT_RED' ? 'bg-rose-500/15 text-rose-600 dark:text-rose-300' : 'bg-amber-500/15 text-amber-700 dark:text-amber-300'
                        }`}>
                          {b.status === 'ALERT_RED' ? 'Belum EOD (Alert)' : 'Belum EOD'}
                        </span>
                      </div>
                    ))}
                </div>
              )}
            </div>
          </>
        ) : (
          <div className={`rounded-2xl border p-6 text-center text-xs ${mutedText} ${cardSurface}`}>
            Modul EOD CBS tidak diaktifkan untuk institusi ini.
          </div>
        )}

        <div className="space-y-2">
          <h3 className={`text-[11px] font-bold uppercase tracking-wider ${mutedText}`}>Kas Fisik vs Limit</h3>
          <div className={`rounded-2xl border p-3.5 space-y-2 ${cardSurface}`}>
            <div className="flex items-center justify-between text-xs">
              <span className={mutedText}>Kas Fisik</span>
              <span className="font-extrabold">{formatRpCompact(ops.cashPhysical)} <span className={`font-normal ${mutedText}`}>/ {formatRpCompact(ops.cashLimit)}</span></span>
            </div>
            <div className={`w-full h-1.5 rounded-full overflow-hidden ${darkMode ? 'bg-slate-800' : 'bg-slate-100'}`}>
              <div
                className={`h-full rounded-full ${ops.cashRatioPct >= 90 ? 'bg-rose-500' : ops.cashRatioPct >= 75 ? 'bg-amber-500' : 'bg-emerald-500'}`}
                style={{ width: `${Math.min(100, ops.cashRatioPct)}%` }}
              />
            </div>
            <div className={`text-[11px] ${mutedText}`}>{ops.cashRatioPct}% dari limit kas cabang</div>
          </div>

          <div className="grid grid-cols-3 gap-2">
            <div className={`p-2.5 rounded-xl border ${cardSurface}`}>
              <div className={`text-[10px] ${mutedText}`}>Cash In</div>
              <div className="text-xs font-extrabold mt-1 text-emerald-700 dark:text-emerald-300">{formatRpCompact(ops.cashIn)}</div>
            </div>
            <div className={`p-2.5 rounded-xl border ${cardSurface}`}>
              <div className={`text-[10px] ${mutedText}`}>Cash Out</div>
              <div className="text-xs font-extrabold mt-1 text-rose-600 dark:text-rose-300">{formatRpCompact(ops.cashOut)}</div>
            </div>
            <div className={`p-2.5 rounded-xl border ${cardSurface}`}>
              <div className={`text-[10px] ${mutedText}`}>Net Flow</div>
              <div className={`text-xs font-extrabold mt-1 ${ops.netFlow >= 0 ? 'text-emerald-700 dark:text-emerald-300' : 'text-rose-600 dark:text-rose-300'}`}>{formatRpCompact(Math.abs(ops.netFlow))}</div>
            </div>
          </div>
        </div>

        <div className="space-y-2">
          <h3 className={`text-[11px] font-bold uppercase tracking-wider ${mutedText}`}>Transaksi Hari Ini</h3>
          <div className={`rounded-2xl border divide-y ${cardSurface} ${darkMode ? 'divide-slate-800' : 'divide-slate-100'}`}>
            <div className="px-3.5 py-2.5 flex items-center justify-between text-xs">
              <span className={mutedText}>Transaksi Angsuran</span>
              <span className="font-bold">{ops.angsuranCount} Trx <span className={`font-normal ${mutedText}`}>&middot; {formatRpCompact(ops.angsuranAmt)}</span></span>
            </div>
            <div className="px-3.5 py-2.5 flex items-center justify-between text-xs">
              <span className={mutedText}>Pembukaan Deposito</span>
              <span className="font-bold">{dep.baruNoa} Trx <span className={`font-normal ${mutedText}`}>&middot; {formatRpCompact(dep.baruAmount)}</span></span>
            </div>
            <div className="px-3.5 py-2.5 flex items-center justify-between text-xs">
              <span className={mutedText}>Pencairan Deposito</span>
              <span className="font-bold">{dep.cairNoa} Trx <span className={`font-normal ${mutedText}`}>&middot; {formatRpCompact(dep.cairAmount)}</span></span>
            </div>
          </div>
          <p className={`text-[10px] ${mutedText}`}>*Posisi kas dan transaksi masih berupa estimasi placeholder, menunggu sumber data CBS.</p>
        </div>
      </>
    );
  }

  // --- Sheet (informational drill-down, read-only) ---
  function renderSheetContent() {
    if (!sheet) return null;

    if (sheet.kind === 'leads') {
      const cfg = productConfig[product];
      const items = (aoLeads || []).filter((l) => {
        const matchType = appType === 'ALL' || l.type === appType;
        const matchStatus = statusFilter === 'ALL' || l.status === statusFilter;
        const matchTarget = sheet.filterBy === 'AO' ? l.ao === sheet.value : l.branchName === sheet.value;
        return matchType && matchStatus && matchTarget;
      });
      const totalNominal = items.reduce((s, x) => s + x.amount, 0);

      return (
        <>
          <div className="flex items-center justify-between gap-2 pb-2">
            <div className="min-w-0">
              <h3 className="text-sm font-bold truncate">Daftar Leads &mdash; {sheet.value}</h3>
              <p className={`text-xs mt-0.5 ${mutedText}`}>{cfg.label} &middot; {items.length} NOA ({formatRpCompact(totalNominal)})</p>
            </div>
            <button onClick={() => setSheet(null)} aria-label="Tutup" className={`p-1.5 rounded-lg shrink-0 ${mutedText} ${darkMode ? 'hover:bg-slate-800' : 'hover:bg-slate-100'}`}>
              <X className="w-4 h-4" />
            </button>
          </div>
          <div className="space-y-3 overflow-y-auto no-scrollbar max-h-[60vh]">
            {items.length === 0 ? (
              <div className={`p-4 text-center text-xs ${mutedText}`}>Tidak ada data leads untuk filter terpilih.</div>
            ) : (
              items.map((item) => (
                <div key={item.id} className={`p-3 rounded-xl border space-y-1.5 ${cardSurface}`}>
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="text-xs font-bold truncate">{item.debtor}</div>
                      <div className={`text-[11px] mt-0.5 ${mutedText}`}>{item.id} &middot; {item.branchName} &middot; AO {item.ao}</div>
                    </div>
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-lg shrink-0 ${statusBadgeCls[item.status] || 'bg-blue-500/10 text-blue-700 dark:text-sky-300'}`}>
                      {item.status}
                    </span>
                  </div>
                  <div className={`pt-1.5 border-t flex items-center justify-between text-xs ${darkMode ? 'border-slate-800' : 'border-slate-100'}`}>
                    <div className="flex items-center gap-1.5">
                      <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${subSurface}`}>{item.type}</span>
                      <span className={`text-[11px] ${mutedText}`}>Aging: {item.aging}</span>
                    </div>
                    <span className="font-bold">{formatRpCompact(item.amount)}</span>
                  </div>
                </div>
              ))
            )}
          </div>
        </>
      );
    }

    if (sheet.kind === 'disbursement') {
      const items = sheet.items || [];
      const totalNominal = items.reduce((s, x) => s + x.amount, 0);
      return (
        <>
          <div className="flex items-center justify-between gap-2 pb-2">
            <div className="min-w-0">
              <h3 className="text-sm font-bold truncate">Daftar Pencairan Kredit</h3>
              <p className={`text-xs mt-0.5 ${mutedText}`}>{items.length} NOA ({formatRpCompact(totalNominal)})</p>
            </div>
            <button onClick={() => setSheet(null)} aria-label="Tutup" className={`p-1.5 rounded-lg shrink-0 ${mutedText} ${darkMode ? 'hover:bg-slate-800' : 'hover:bg-slate-100'}`}>
              <X className="w-4 h-4" />
            </button>
          </div>
          <div className="space-y-3 overflow-y-auto no-scrollbar max-h-[60vh]">
            {items.length === 0 ? (
              <div className={`p-4 text-center text-xs ${mutedText}`}>Belum ada pencairan kredit pada periode ini.</div>
            ) : (
              items.map((item) => (
                <div key={item.id} className={`p-3 rounded-xl border space-y-1.5 ${cardSurface}`}>
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="text-xs font-bold truncate">{item.debtor}</div>
                      <div className={`text-[11px] mt-0.5 ${mutedText}`}>{item.id} &middot; {item.branchName} &middot; AO {item.ao}</div>
                    </div>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-lg shrink-0 bg-blue-500/10 text-blue-700 dark:text-sky-300">{item.product}</span>
                  </div>
                  <div className={`pt-1.5 border-t flex items-center justify-between text-xs ${darkMode ? 'border-slate-800' : 'border-slate-100'}`}>
                    <span className={`text-[11px] ${mutedText}`}>{item.aging}</span>
                    <span className="font-bold">{formatRpCompact(item.amount)}</span>
                  </div>
                </div>
              ))
            )}
          </div>
        </>
      );
    }

    if (sheet.kind === 'collection-ao') {
      const items = (ew?.menunggak || []).filter((d) => d.ao === sheet.ao && (collectionProduct === 'ALL' || d.product === collectionProduct));
      const totalArrears = items.reduce((s, x) => s + x.arrears, 0);
      return (
        <>
          <div className="flex items-center justify-between gap-2 pb-2">
            <div className="min-w-0">
              <h3 className="text-sm font-bold truncate">Debitur Menunggak &mdash; {sheet.ao}</h3>
              <p className={`text-xs mt-0.5 ${mutedText}`}>{items.length} Debitur ({formatRpCompact(totalArrears)})</p>
            </div>
            <button onClick={() => setSheet(null)} aria-label="Tutup" className={`p-1.5 rounded-lg shrink-0 ${mutedText} ${darkMode ? 'hover:bg-slate-800' : 'hover:bg-slate-100'}`}>
              <X className="w-4 h-4" />
            </button>
          </div>
          <div className="space-y-3 overflow-y-auto no-scrollbar max-h-[60vh]">
            {items.map((d) => (
              <div
                key={d.id}
                onClick={() => setSheet({ kind: 'ew', ewType: 'MENUNGGAK', id: d.id })}
                role="button"
                tabIndex={0}
                className={`cursor-pointer p-3 rounded-xl border space-y-1.5 ${cardSurface}`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="text-xs font-bold truncate">{d.name}</div>
                    <div className={`text-[11px] mt-0.5 ${mutedText}`}>{d.account} &middot; {d.branchName}</div>
                  </div>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-lg shrink-0 bg-rose-500/15 text-rose-600 dark:text-rose-300">{d.kol}</span>
                </div>
                <div className={`pt-1.5 border-t flex items-center justify-between text-xs ${darkMode ? 'border-slate-800' : 'border-slate-100'}`}>
                  <span className={mutedText}>DPD {d.dpd} Hr</span>
                  <span className="font-bold text-rose-600 dark:text-rose-300">{formatRpCompact(d.arrears)}</span>
                </div>
              </div>
            ))}
          </div>
        </>
      );
    }

    // kind === 'ew'
    if (!ew) return null;
    let item = null;
    if (sheet.ewType === 'MENUNGGAK') item = ew.menunggak.find((x) => x.id === sheet.id);
    if (sheet.ewType === 'DEPOSITO_H7') item = ew.depositoH7.find((x) => x.id === sheet.id);
    if (!item) return null;

    return (
      <>
        <div className="flex items-center justify-between gap-2 pb-2">
          <div className="min-w-0">
            <h3 className="text-sm font-bold truncate">{item.name}</h3>
            <p className={`text-xs mt-0.5 ${mutedText}`}>{item.account || item.bilyet} &middot; {item.branchName}</p>
          </div>
          <button onClick={() => setSheet(null)} aria-label="Tutup" className={`p-1.5 rounded-lg shrink-0 ${mutedText} ${darkMode ? 'hover:bg-slate-800' : 'hover:bg-slate-100'}`}>
            <X className="w-4 h-4" />
          </button>
        </div>

        {sheet.ewType === 'MENUNGGAK' && (
          <div className="space-y-3">
            <div className="grid grid-cols-2 gap-2.5">
              <div className={`p-3 rounded-xl border ${darkMode ? 'bg-rose-950/30 border-rose-500/30' : 'bg-rose-50/70 border-rose-200'}`}>
                <div className="text-[11px] text-rose-600 dark:text-rose-300">Total Nominal Tunggakan</div>
                <div className="text-xs font-bold mt-0.5">{formatRpFull(item.arrears)}</div>
                <div className="text-[11px] text-rose-600 dark:text-rose-300 mt-0.5">{item.kol} &middot; {item.dpd} Hari (DPD)</div>
              </div>
              <div className={`p-3 rounded-xl border ${subSurface}`}>
                <div className={`text-[11px] ${mutedText}`}>Baki Debet (OS)</div>
                <div className="text-xs font-bold mt-0.5">{formatRpFull(item.outstanding)}</div>
                <div className={`text-[11px] mt-0.5 ${mutedText}`}>AO: {item.ao}</div>
              </div>
            </div>
            <div className={`rounded-xl border divide-y text-xs ${cardSurface} ${darkMode ? 'divide-slate-800' : 'divide-slate-100'}`}>
              <div className="px-3.5 py-2.5 flex justify-between"><span className={mutedText}>Fasilitas Kredit</span><span className="font-medium">{item.productName}</span></div>
              <div className="px-3.5 py-2.5 flex justify-between"><span className={mutedText}>Tanggal Jatuh Tempo Tagihan</span><span className="font-medium">{item.dueDate}</span></div>
              <div className="px-3.5 py-2.5 flex justify-between"><span className={mutedText}>Tunggakan Pokok</span><span className="font-bold">{formatRpFull(item.principalDue)}</span></div>
              <div className="px-3.5 py-2.5 flex justify-between"><span className={mutedText}>Tunggakan Bunga / Margin</span><span className="font-bold">{formatRpFull(item.interestDue)}</span></div>
            </div>
          </div>
        )}

        {sheet.ewType === 'DEPOSITO_H7' && (
          <div className="space-y-3">
            <div className="grid grid-cols-2 gap-2.5">
              <div className={`p-3 rounded-xl border ${darkMode ? 'bg-blue-950/30 border-blue-500/30' : 'bg-blue-50/70 border-blue-200'}`}>
                <div className="text-[11px] text-blue-700 dark:text-sky-300">Jatuh Tempo Bilyet</div>
                <div className="text-xs font-bold mt-0.5">{item.dueDate} ({item.countdown})</div>
                <div className={`text-[11px] mt-0.5 ${mutedText}`}>Jangka Waktu: {item.tenor}</div>
              </div>
              <div className={`p-3 rounded-xl border ${subSurface}`}>
                <div className={`text-[11px] ${mutedText}`}>Nominal Pokok Deposito</div>
                <div className="text-xs font-bold mt-0.5">{formatRpFull(item.principal)}</div>
                <div className="text-[11px] font-medium mt-0.5 text-emerald-700 dark:text-emerald-300">Suku Bunga/Nisbah: {item.rate}</div>
              </div>
            </div>
            <div className={`rounded-xl border divide-y text-xs ${cardSurface} ${darkMode ? 'divide-slate-800' : 'divide-slate-100'}`}>
              <div className="px-3.5 py-2.5 flex items-center justify-between">
                <span className={mutedText}>Instruksi Jatuh Tempo</span>
                <span className={`text-[10px] font-bold px-2 py-0.5 rounded-lg ${item.rollover === 'Non-ARO' ? 'bg-rose-500/15 text-rose-600 dark:text-rose-300' : 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'}`}>
                  {item.rollover}
                </span>
              </div>
              <div className="px-3.5 py-2.5 flex justify-between"><span className={mutedText}>Tanggal Penempatan</span><span className="font-medium">{item.openDate}</span></div>
              <div className="px-3.5 py-2.5 flex justify-between"><span className={mutedText}>Kantor Cabang</span><span className="font-medium">{item.branchName}</span></div>
            </div>
          </div>
        )}
      </>
    );
  }

  const collectionTotalCount = ew ? ew.menunggak.length : null;
  const pendingEodCount = overview?.eod_cbs_status?.branches ? overview.eod_cbs_status.branches.filter((b) => b.status !== 'CLOSED').length : null;

  return (
    <div className="relative space-y-3.5 pb-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="font-extrabold text-sm">Monitoring</h2>
          <p className={`text-[10px] ${mutedText}`}>Sync {lastSync} WIB {overview?.filters_applied?.access_scope ? `· ${overview.filters_applied.access_scope}` : ''}</p>
        </div>
        <button onClick={manualSync} className={`p-2 rounded-xl border transition ${cardSurface}`}>
          <RefreshCw className="w-4 h-4" />
        </button>
      </div>

      {/* Filter: Cabang & Periode */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex-1 min-w-0">
          {canPickBranch && overview?.available_branches?.length > 0 ? (
            <select
              value={branchId}
              onChange={(e) => setBranchId(e.target.value)}
              className={`w-full px-2.5 py-1.5 rounded-xl border text-xs font-medium outline-none focus:border-blue-500 ${cardSurface}`}
            >
              <option value="ALL">Semua Cabang</option>
              {overview.available_branches.map((b) => (
                <option key={b.id} value={b.id}>{b.name}</option>
              ))}
            </select>
          ) : (
            <div className={`px-2.5 py-1.5 rounded-xl border text-xs font-medium truncate ${cardSurface} ${mutedText}`}>
              Cabang sesuai hak akses Anda
            </div>
          )}
        </div>
        <div className={`flex items-center p-0.5 rounded-lg shrink-0 border ${segmentWrap}`}>
          {[
            { k: 'TODAY', label: 'Hari Ini' },
            { k: 'MTD', label: 'MTD' },
          ].map((p) => (
            <button
              key={p.k}
              onClick={() => setPeriod(p.k)}
              className={`px-2 py-1 rounded-md text-[11px] font-bold transition ${
                period === p.k ? `${cardSurface}` : mutedText
              }`}
            >
              {p.label}
            </button>
          ))}
        </div>
      </div>

      {/* Pillar Tabs */}
      <div className={`grid grid-cols-4 rounded-2xl border overflow-hidden ${cardSurface}`}>
        {[
          { k: 'PENGAJUAN', label: 'Pengajuan', count: null },
          { k: 'FUNDING', label: 'Funding', count: null },
          { k: 'COLLECTION', label: 'Collection', count: collectionTotalCount },
          { k: 'OPERASIONAL', label: 'Operasional', count: pendingEodCount },
        ].map((t) => {
          const active = activePillar === t.k;
          return (
            <button
              key={t.k}
              onClick={() => setActivePillar(t.k)}
              className={`relative py-2.5 flex flex-col items-center justify-center gap-0.5 text-[11px] font-bold transition ${
                active ? 'text-blue-600 dark:text-sky-400' : mutedText
              }`}
            >
              <span className="flex items-center gap-1">
                {t.label}
                {t.count !== null && (
                  <span className={`px-1.5 py-0.5 rounded-full text-[10px] font-bold ${active ? 'bg-blue-500/10 text-blue-700 dark:text-sky-300' : subSurface}`}>
                    {t.count}
                  </span>
                )}
              </span>
              {active && <span className="absolute bottom-0 left-2 right-2 h-[2px] bg-blue-600 dark:bg-sky-400 rounded-full" />}
            </button>
          );
        })}
      </div>

      {activePillar === 'PENGAJUAN' && renderPengajuanPillar()}
      {activePillar === 'FUNDING' && renderFundingPillar()}
      {activePillar === 'COLLECTION' && renderCollectionPillar()}
      {activePillar === 'OPERASIONAL' && renderOperasionalPillar()}

      {/* Toast */}
      {toast && (
        <div className="pointer-events-none absolute bottom-2 left-0 right-0 z-50 flex justify-center">
          <div className="bg-slate-900 text-white text-xs font-medium px-3.5 py-2 rounded-xl border border-slate-700 flex items-center gap-2 max-w-full">
            <span className="truncate">{toast}</span>
          </div>
        </div>
      )}

      {/* Read-only drill-down sheet */}
      {sheet && (
        <div className="absolute inset-0 z-40 flex items-end justify-center bg-black/50 backdrop-blur-[1px]" onClick={() => setSheet(null)}>
          <div
            onClick={(e) => e.stopPropagation()}
            className={`w-full max-h-[84%] flex flex-col rounded-t-[28px] p-4 ${darkMode ? 'bg-slate-900 text-slate-100' : 'bg-white text-slate-900'}`}
          >
            <div className="flex justify-center mb-1 -mt-1 shrink-0">
              <div className="w-9 h-1 rounded-full bg-slate-400/50" />
            </div>
            {renderSheetContent()}
          </div>
        </div>
      )}
    </div>
  );
}

function ProductSegment({ product, onChange, mutedText, segmentWrap }) {
  return (
    <div className={`p-0.5 rounded-2xl grid grid-cols-2 gap-0.5 border ${segmentWrap}`}>
      {[
        { k: 'SERTIFIKAT', label: 'Produk Sertifikat' },
        { k: 'UMI', label: 'Produk UMI' },
      ].map((t) => (
        <button
          key={t.k}
          onClick={() => onChange(t.k)}
          className={`py-2 px-3 rounded-xl text-xs font-bold transition ${
            product === t.k ? 'bg-[#0B1F3A] text-white' : `${mutedText} hover:opacity-80`
          }`}
        >
          {t.label}
        </button>
      ))}
    </div>
  );
}

function ChevronRight({ className = '' }) {
  return (
    <svg className={`w-3.5 h-3.5 ${className}`} fill="none" stroke="currentColor" strokeWidth="1.75" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 4.5l7.5 7.5-7.5 7.5" />
    </svg>
  );
}

function SearchIcon({ className = '' }) {
  return (
    <svg className={`w-4 h-4 ${className}`} fill="none" stroke="currentColor" strokeWidth="1.75" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z" />
    </svg>
  );
}
