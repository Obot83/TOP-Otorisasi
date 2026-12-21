import React, { useState, useEffect } from 'react';
import { apiRequest } from '../api/client';
import { Lock, Unlock, Pencil, X, RefreshCw, CheckCircle2, Building2 } from './Icons';

function BranchMultiSelect({ branches, selectedIds, onChange, defaultBranchId = null, darkMode }) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');

  if (!branches || branches.length === 0) return null;

  const selectedBranches = branches.filter((b) => selectedIds.includes(b.id));
  const filteredBranches = branches.filter((b) => {
    const q = query.trim().toLowerCase();
    if (!q) return true;
    return (
      (b.code || '').toLowerCase().includes(q) ||
      (b.name || '').toLowerCase().includes(q) ||
      (b.region || '').toLowerCase().includes(q)
    );
  });

  const toggleBranch = (id) => {
    onChange(selectedIds.includes(id) ? selectedIds.filter((x) => x !== id) : [...selectedIds, id]);
  };

  const muted = darkMode ? 'text-slate-400' : 'text-slate-500';

  return (
    <div className={`rounded-xl border p-2.5 space-y-2 ${darkMode ? 'bg-slate-950/60 border-slate-800' : 'bg-slate-50/80 border-slate-200'}`}>
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 text-[11px] font-bold">
          <Building2 className="w-3.5 h-3.5 text-blue-600 dark:text-sky-400" />
          <span>Cakupan Cabang ({selectedIds.length})</span>
        </div>
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          className="text-[10px] font-bold px-2 py-1 rounded-lg bg-blue-500/10 text-blue-700 dark:text-sky-300 hover:bg-blue-500/20"
        >
          {open ? 'Tutup' : '+ Kelola Cabang'}
        </button>
      </div>

      {selectedBranches.length === 0 ? (
        <div className={`text-[10px] ${muted}`}>Belum ada cabang dipilih.</div>
      ) : (
        <div className="flex flex-wrap gap-1.5">
          {selectedBranches.map((b) => (
            <span
              key={b.id}
              className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-lg text-[10px] font-semibold border ${
                darkMode
                  ? 'bg-slate-900 border-slate-700 text-slate-200'
                  : 'bg-white border-slate-200 text-slate-700'
              }`}
            >
              <span className="font-mono font-bold">{b.code}</span>
              <span className="opacity-75 truncate max-w-[110px]">{b.name}</span>
              {defaultBranchId === b.id && (
                <span className="text-[9px] px-1 rounded bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 font-bold">
                  Asal
                </span>
              )}
              <button
                type="button"
                onClick={() => toggleBranch(b.id)}
                className="opacity-60 hover:opacity-100 ml-0.5"
                title="Hapus cabang"
              >
                <X className="w-3 h-3" />
              </button>
            </span>
          ))}
        </div>
      )}

      {open && (
        <div className={`pt-2 border-t space-y-2 ${darkMode ? 'border-slate-800' : 'border-slate-200'}`}>
          <input
            type="text"
            placeholder="Cari kode atau nama cabang..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className={`w-full px-2.5 py-1.5 rounded-lg border text-[11px] ${
              darkMode ? 'bg-slate-900 border-slate-700 text-slate-100' : 'bg-white border-slate-300 text-slate-900'
            }`}
          />
          <div className="flex flex-wrap gap-1.5">
            {defaultBranchId && (
              <button
                type="button"
                onClick={() => onChange([defaultBranchId])}
                className={`px-2 py-0.5 rounded-md text-[10px] font-semibold border ${
                  darkMode ? 'border-slate-700 text-slate-300 hover:bg-slate-800' : 'border-slate-300 text-slate-600 hover:bg-white'
                }`}
              >
                Default (Asal)
              </button>
            )}
            <button
              type="button"
              onClick={() => onChange(branches.map((b) => b.id))}
              className={`px-2 py-0.5 rounded-md text-[10px] font-semibold border ${
                darkMode ? 'border-slate-700 text-slate-300 hover:bg-slate-800' : 'border-slate-300 text-slate-600 hover:bg-white'
              }`}
            >
              Pilih Semua ({branches.length})
            </button>
            {selectedIds.length > 0 && (
              <button
                type="button"
                onClick={() => onChange([])}
                className="px-2 py-0.5 rounded-md text-[10px] font-semibold text-rose-600 dark:text-rose-400 border border-rose-500/30 hover:bg-rose-500/10"
              >
                Reset
              </button>
            )}
          </div>
          <div className={`max-h-40 overflow-y-auto rounded-lg border divide-y ${darkMode ? 'bg-slate-900 border-slate-800 divide-slate-800' : 'bg-white border-slate-200 divide-slate-100'}`}>
            {filteredBranches.length === 0 ? (
              <div className={`py-3 text-center text-[10px] ${muted}`}>Cabang tidak ditemukan.</div>
            ) : (
              filteredBranches.map((b) => {
                const checked = selectedIds.includes(b.id);
                return (
                  <label
                    key={b.id}
                    className={`flex items-center justify-between gap-2 px-2.5 py-2 text-[11px] cursor-pointer ${
                      darkMode ? 'hover:bg-slate-800/60' : 'hover:bg-slate-50'
                    }`}
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggleBranch(b.id)}
                      />
                      <div className="min-w-0">
                        <div className="font-semibold truncate">
                          <span className="font-mono">{b.code}</span> &mdash; {b.name}
                        </div>
                        {b.region && <div className={`text-[9px] ${muted}`}>{b.region}</div>}
                      </div>
                    </div>
                    {defaultBranchId === b.id && (
                      <span className="text-[9px] px-1.5 py-0.5 rounded bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 font-bold shrink-0">
                        Cabang Asal
                      </span>
                    )}
                  </label>
                );
              })
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export function AdminView({ tenant, onTenantUpdated, darkMode }) {
  const [subTab, setSubTab] = useState('sources');
  const [users, setUsers] = useState([]);
  const [branches, setBranches] = useState([]);
  const [auditLogs, setAuditLogs] = useState([]);
  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');

  const [editingUserId, setEditingUserId] = useState(null);
  const [editFullName, setEditFullName] = useState('');
  const [editUsername, setEditUsername] = useState('');
  const [editRole, setEditRole] = useState('SUPERVISOR');
  const [editLevel, setEditLevel] = useState(4);
  const [editLimitPerTx, setEditLimitPerTx] = useState(0);
  const [editSelectedBranchIds, setEditSelectedBranchIds] = useState([]);

  // --- Tambah User: sourced from CBS & TOP Operator "get list user" API ---
  const [showAddUser, setShowAddUser] = useState(false);
  const [addSource, setAddSource] = useState('ALL'); // 'ALL' | 'CBS' | 'TOP_OPERATOR'
  const [addSearch, setAddSearch] = useState('');
  const [loadingExt, setLoadingExt] = useState(false);
  const [extCandidates, setExtCandidates] = useState(null);
  const [selectedCandidate, setSelectedCandidate] = useState(null);
  const [addPassword, setAddPassword] = useState('');
  const [addEmail, setAddEmail] = useState('');
  const [addRole, setAddRole] = useState('SUPERVISOR');
  const [addLevel, setAddLevel] = useState(4);
  const [addLimitPerTx, setAddLimitPerTx] = useState(0);
  const [addSelectedBranchIds, setAddSelectedBranchIds] = useState([]);

  const [cbsEnabled, setCbsEnabled] = useState(tenant?.is_cbs_enabled ?? true);
  const [topOpEnabled, setTopOpEnabled] = useState(tenant?.is_top_operator_enabled ?? true);

  const cardSurface = darkMode
    ? 'bg-slate-900 border-slate-800 text-slate-100'
    : 'bg-white border-slate-200/90 text-slate-900 shadow-xs';
  const mutedText = darkMode ? 'text-slate-400' : 'text-slate-500';

  const loadSubTab = async (tab) => {
    setMsg('');
    setErr('');
    try {
      if (tab === 'users') {
        const [res, branchRes] = await Promise.all([
          apiRequest('/admin/users'),
          apiRequest('/admin/branches'),
        ]);
        setUsers(res.data.users || []);
        setBranches(branchRes.data.branches || []);
      } else if (tab === 'audit') {
        const res = await apiRequest('/admin/audit-logs');
        setAuditLogs(res.data.audit_logs || []);
      }
    } catch (e) {
      setErr(e.message);
    }
  };

  useEffect(() => {
    loadSubTab(subTab);
  }, [subTab]);

  const handleSaveSources = async (nextCbs, nextTop) => {
    setErr('');
    setMsg('');
    try {
      await apiRequest('/admin/source-systems', {
        method: 'PUT',
        body: JSON.stringify({ is_cbs_enabled: nextCbs, is_top_operator_enabled: nextTop }),
      });
      setCbsEnabled(nextCbs);
      setTopOpEnabled(nextTop);
      setMsg('Saklar sistem sumber berhasil diperbarui.');
      onTenantUpdated?.({ ...tenant, is_cbs_enabled: nextCbs, is_top_operator_enabled: nextTop });
    } catch (e) {
      setErr(e.message);
    }
  };

  const handleResetPin = async (u) => {
    try {
      const res = await apiRequest(`/admin/users/${u.id}/reset-pin`, { method: 'POST' });
      setMsg(res.message);
      loadSubTab('users');
    } catch (e) {
      setErr(e.message);
    }
  };

  const handleStartEdit = (u) => {
    setMsg('');
    setErr('');
    setShowAddUser(false);
    setEditingUserId(u.id);
    setEditFullName(u.full_name);
    setEditUsername(u.username);
    setEditRole(u.role);
    setEditLevel(u.level);
    setEditLimitPerTx(u.limit_per_tx);
    setEditSelectedBranchIds(u.branch_ids || []);
  };

  const handleCancelEdit = () => setEditingUserId(null);

  const toggleEditBranch = (branchId) => {
    setEditSelectedBranchIds((prev) =>
      prev.includes(branchId) ? prev.filter((x) => x !== branchId) : [...prev, branchId]
    );
  };

  const handleSaveEdit = async (e, u) => {
    e.preventDefault();
    try {
      await apiRequest(`/admin/users/${u.id}`, {
        method: 'PUT',
        body: JSON.stringify({
          username: editUsername,
          full_name: editFullName,
          role: editRole,
          level: Number(editLevel),
          limit_per_tx: Number(editLimitPerTx),
          limit_daily: Number(editLimitPerTx) * 5,
          branch_ids: editSelectedBranchIds.length > 0 ? editSelectedBranchIds : u.branch_ids || [],
        }),
      });
      setMsg('Data pejabat berhasil diperbarui.');
      setEditingUserId(null);
      loadSubTab('users');
    } catch (e2) {
      setErr(e2.message);
    }
  };

  const handleUnlock = async (u) => {
    try {
      const res = await apiRequest(`/admin/users/${u.id}/unlock-device`, { method: 'POST' });
      setMsg(res.message);
      loadSubTab('users');
    } catch (e) {
      setErr(e.message);
    }
  };

  // --- Tambah User flow ---
  const resetAddUser = () => {
    setShowAddUser(false);
    setAddSource('ALL');
    setAddSearch('');
    setExtCandidates(null);
    setSelectedCandidate(null);
    setAddPassword('');
    setAddEmail('');
    setAddRole('SUPERVISOR');
    setAddLevel(4);
    setAddLimitPerTx(0);
    setAddSelectedBranchIds([]);
  };

  const fetchExternalUsers = async (source = addSource || 'ALL') => {
    setErr('');
    setLoadingExt(true);
    setAddSource(source);
    try {
      const res = await apiRequest(`/admin/external-employees?source_system=${source}&include_registered=true`);
      setExtCandidates(res.data.employees || []);
    } catch (e) {
      setErr(e.message);
      setExtCandidates([]);
    } finally {
      setLoadingExt(false);
    }
  };

  const handleOpenAddUser = () => {
    setMsg('');
    setErr('');
    setEditingUserId(null);
    resetAddUser();
    setShowAddUser(true);
    fetchExternalUsers('ALL');
  };

  const handlePickSource = (source) => {
    setSelectedCandidate(null);
    fetchExternalUsers(source);
  };

  const handlePickCandidate = (cand) => {
    if (cand.already_registered) return;
    setSelectedCandidate(cand);
    setAddRole(cand.suggested_role);
    setAddLevel(cand.suggested_level);
    setAddSelectedBranchIds([cand.branch_id]);
    setAddPassword('');
    setAddEmail('');
    setAddLimitPerTx(0);
  };

  const toggleAddBranch = (branchId) => {
    setAddSelectedBranchIds((prev) =>
      prev.includes(branchId) ? prev.filter((x) => x !== branchId) : [...prev, branchId]
    );
  };

  const handleSubmitAddUser = async (e) => {
    e.preventDefault();
    setErr('');
    try {
      const res = await apiRequest('/admin/users', {
        method: 'POST',
        body: JSON.stringify({
          external_employee_id: selectedCandidate.id,
          source_system: selectedCandidate.source_system,
          nip: selectedCandidate.nip,
          username: selectedCandidate.source_user_id,
          full_name: selectedCandidate.full_name,
          email: addEmail,
          password: addPassword,
          role: addRole,
          level: Number(addLevel),
          limit_per_tx: Number(addLimitPerTx),
          limit_daily: Number(addLimitPerTx) * 5,
          branch_ids: addSelectedBranchIds,
        }),
      });
      setMsg(
        res.message ||
          `User ID ${selectedCandidate.source_user_id} dari ${selectedCandidate.source_system === 'CBS' ? 'CBS' : 'TOP Operator'} berhasil didaftarkan.`
      );
      resetAddUser();
      loadSubTab('users');
    } catch (e2) {
      setErr(e2.message);
    }
  };

  const filteredCandidates = (extCandidates || []).filter((cand) => {
    const term = addSearch.trim().toLowerCase();
    if (!term) return true;
    return (
      (cand.source_user_id || '').toLowerCase().includes(term) ||
      (cand.nip || '').toLowerCase().includes(term) ||
      (cand.full_name || '').toLowerCase().includes(term) ||
      (cand.branch_name || '').toLowerCase().includes(term)
    );
  });

  return (
    <div className="space-y-3.5 pb-6">
      <div>
        <h2 className="font-extrabold text-sm">Konsol Administrator</h2>
        <p className={`text-[10px] ${mutedText}`}>Sistem Sumber, Manajemen User &amp; Audit Trail</p>
      </div>

      <div className="flex gap-1.5 overflow-x-auto no-scrollbar pb-1">
        {[
          { k: 'sources', l: 'Sumber' },
          { k: 'users', l: 'Manajemen User' },
          { k: 'audit', l: 'Audit' },
        ].map((t) => (
          <button
            key={t.k}
            onClick={() => setSubTab(t.k)}
            className={`px-3 py-1.5 rounded-xl text-[11px] font-semibold whitespace-nowrap transition ${
              subTab === t.k
                ? 'bg-[#0B1F3A] text-white shadow-xs'
                : `${cardSurface} border opacity-80 hover:opacity-100`
            }`}
          >
            {t.l}
          </button>
        ))}
      </div>

      {err && <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-600 dark:text-rose-300 text-xs">{err}</div>}
      {msg && <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-700 dark:text-emerald-300 text-xs">{msg}</div>}

      {subTab === 'sources' && (
        <div className="space-y-2.5">
          <div className={`p-4 rounded-2xl border flex items-center justify-between ${cardSurface}`}>
            <div>
              <div className="font-bold text-xs">Core Banking System (CBS)</div>
              <div className={`text-[10px] ${mutedText}`}>Poller flg_otorisasi &amp; SLA Strict Expiry</div>
            </div>
            <button
              onClick={() => handleSaveSources(!cbsEnabled, topOpEnabled)}
              className={`px-3 py-1.5 rounded-xl text-[11px] font-bold transition ${
                cbsEnabled ? 'bg-emerald-600 text-white' : darkMode ? 'bg-slate-800 text-slate-400' : 'bg-slate-200 text-slate-500'
              }`}
            >
              {cbsEnabled ? 'AKTIF' : 'NONAKTIF'}
            </button>
          </div>
          <div className={`p-4 rounded-2xl border flex items-center justify-between ${cardSurface}`}>
            <div>
              <div className="font-bold text-xs">TOP Operator (Kredit &amp; Memo)</div>
              <div className={`text-[10px] ${mutedText}`}>Webhook Dual-Channel &amp; SLA Escalate</div>
            </div>
            <button
              onClick={() => handleSaveSources(cbsEnabled, !topOpEnabled)}
              className={`px-3 py-1.5 rounded-xl text-[11px] font-bold transition ${
                topOpEnabled ? 'bg-emerald-600 text-white' : darkMode ? 'bg-slate-800 text-slate-400' : 'bg-slate-200 text-slate-500'
              }`}
            >
              {topOpEnabled ? 'AKTIF' : 'NONAKTIF'}
            </button>
          </div>
        </div>
      )}

      {subTab === 'users' && (
        <div className="space-y-2.5">
          {!showAddUser && !editingUserId && (
            <button
              onClick={handleOpenAddUser}
              className="w-full py-2.5 rounded-xl bg-[#0B1F3A] hover:bg-[#143D75] text-white text-xs font-bold"
            >
              + Tambah User
            </button>
          )}

          {showAddUser && (
            <div className={`p-3.5 rounded-2xl border space-y-3 border-blue-500/50 ring-1 ring-blue-500/20 ${cardSurface}`}>
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-xs font-bold text-blue-600 dark:text-sky-400">Tambah User dari API Sumber</div>
                  <div className={`text-[10px] ${mutedText}`}>Get List User CBS &amp; TOP Operator</div>
                </div>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => fetchExternalUsers(addSource || 'ALL')}
                    disabled={loadingExt}
                    title="Refresh daftar user dari CBS & TOP Operator"
                    className={`p-1.5 rounded-lg border text-[10px] font-semibold flex items-center gap-1 ${
                      darkMode ? 'border-slate-700 text-slate-300 hover:bg-slate-800' : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    <RefreshCw className={`w-3 h-3 ${loadingExt ? 'animate-spin' : ''}`} />
                    <span>Sync</span>
                  </button>
                  <button type="button" onClick={resetAddUser} className="p-1 rounded-lg opacity-60 hover:opacity-100">
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-1.5">
                {[
                  { k: 'ALL', label: 'Semua' },
                  { k: 'CBS', label: 'CBS' },
                  { k: 'TOP_OPERATOR', label: 'TOP Operator' },
                ].map((s) => (
                  <button
                    key={s.k}
                    type="button"
                    onClick={() => handlePickSource(s.k)}
                    className={`py-1.5 rounded-xl text-[11px] font-bold border transition ${
                      addSource === s.k
                        ? 'bg-blue-500/10 border-blue-500/40 text-blue-700 dark:text-sky-300'
                        : darkMode
                        ? 'border-slate-700 text-slate-300'
                        : 'border-slate-300 text-slate-600'
                    }`}
                  >
                    {s.label}
                  </button>
                ))}
              </div>

              {!selectedCandidate && (
                <input
                  type="text"
                  placeholder="Cari User ID, NIP, nama, atau cabang..."
                  value={addSearch}
                  onChange={(e) => setAddSearch(e.target.value)}
                  className={`w-full px-3 py-2 rounded-xl border text-xs ${
                    darkMode ? 'bg-slate-950 border-slate-700 text-slate-100' : 'bg-slate-50 border-slate-300 text-slate-900'
                  }`}
                />
              )}

              {loadingExt && (
                <div className={`py-4 text-center text-[11px] ${mutedText}`}>
                  Menarik daftar user dari API {addSource === 'CBS' ? 'CBS' : addSource === 'TOP_OPERATOR' ? 'TOP Operator' : 'CBS & TOP Operator'}...
                </div>
              )}

              {!loadingExt && extCandidates !== null && !selectedCandidate && (
                <div className="space-y-1.5">
                  <div className={`flex items-center justify-between text-[10px] font-bold uppercase tracking-wider ${mutedText}`}>
                    <span>Daftar User ({filteredCandidates.length})</span>
                    <span>Pilih User ID</span>
                  </div>
                  {filteredCandidates.length === 0 ? (
                    <div className={`py-4 text-center text-[11px] ${mutedText}`}>
                      Tidak ada user ditemukan dari API sumber.
                    </div>
                  ) : (
                    <div className={`rounded-xl border divide-y max-h-64 overflow-y-auto ${darkMode ? 'divide-slate-800 border-slate-800' : 'divide-slate-100 border-slate-200'}`}>
                      {filteredCandidates.map((cand) => {
                        const isCBS = cand.source_system === 'CBS';
                        return (
                          <button
                            key={cand.id}
                            type="button"
                            disabled={cand.already_registered}
                            onClick={() => handlePickCandidate(cand)}
                            className={`w-full text-left px-3 py-2.5 flex items-center justify-between gap-2 transition ${
                              cand.already_registered
                                ? 'opacity-50 cursor-not-allowed'
                                : darkMode
                                ? 'hover:bg-slate-800/50'
                                : 'hover:bg-slate-50'
                            }`}
                          >
                            <div className="min-w-0">
                              <div className="flex items-center gap-1.5">
                                <span className="text-xs font-bold truncate">{cand.full_name}</span>
                                <span
                                  className={`text-[9px] font-extrabold px-1.5 py-0.5 rounded-md shrink-0 ${
                                    isCBS
                                      ? 'bg-sky-500/15 text-sky-700 dark:text-sky-300'
                                      : 'bg-indigo-500/15 text-indigo-700 dark:text-indigo-300'
                                  }`}
                                >
                                  {isCBS ? 'CBS' : 'TOP OP'}
                                </span>
                              </div>
                              <div className={`text-[10px] ${mutedText}`}>
                                <span className="font-mono font-semibold text-blue-600 dark:text-sky-400">@{cand.source_user_id}</span>
                                {' · '}NIP {cand.nip} · {cand.branch_name}
                              </div>
                            </div>
                            {cand.already_registered ? (
                              <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-lg shrink-0 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300">
                                <CheckCircle2 className="w-3 h-3" /> Terdaftar
                              </span>
                            ) : (
                              <span className={`text-[10px] font-bold px-2 py-0.5 rounded-lg shrink-0 ${darkMode ? 'bg-slate-800 text-slate-300' : 'bg-slate-100 text-slate-600'}`}>
                                {cand.suggested_role} (L{cand.suggested_level})
                              </span>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}

              {selectedCandidate && (
                <form onSubmit={handleSubmitAddUser} className="space-y-2.5">
                  <div className={`p-2.5 rounded-xl border flex items-center justify-between ${darkMode ? 'bg-slate-950/70 border-slate-800' : 'bg-slate-50/90 border-slate-200'}`}>
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span className="text-xs font-bold truncate">{selectedCandidate.full_name}</span>
                        <span className="text-[9px] font-extrabold px-1.5 py-0.5 rounded-md bg-blue-500/15 text-blue-700 dark:text-sky-300">
                          {selectedCandidate.source_system === 'CBS' ? 'CBS' : 'TOP OP'}
                        </span>
                      </div>
                      <div className={`text-[10px] ${mutedText}`}>
                        User ID: <span className="font-mono font-bold text-blue-600 dark:text-sky-400">{selectedCandidate.source_user_id}</span>
                        {' · '}NIP {selectedCandidate.nip}
                      </div>
                    </div>
                    <button type="button" onClick={() => setSelectedCandidate(null)} className="text-[10px] font-bold text-blue-600 dark:text-sky-400 shrink-0">
                      Ganti
                    </button>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="text"
                      readOnly
                      value={selectedCandidate.source_user_id}
                      title="User ID otomatis dari API sumber (terkunci)"
                      className={`px-2.5 py-2 rounded-xl border text-xs font-mono opacity-80 cursor-not-allowed ${
                        darkMode ? 'bg-slate-900 border-slate-800 text-slate-300' : 'bg-slate-100 border-slate-200 text-slate-600'
                      }`}
                    />
                    <input
                      type="password"
                      required
                      placeholder="Password Awal"
                      value={addPassword}
                      onChange={(e) => setAddPassword(e.target.value)}
                      className={`px-2.5 py-2 rounded-xl border text-xs ${darkMode ? 'bg-slate-950 border-slate-700' : 'bg-slate-50 border-slate-300'}`}
                    />
                  </div>
                  <input
                    type="email"
                    placeholder="Email (opsional)"
                    value={addEmail}
                    onChange={(e) => setAddEmail(e.target.value)}
                    className={`w-full px-2.5 py-2 rounded-xl border text-xs ${darkMode ? 'bg-slate-950 border-slate-700' : 'bg-slate-50 border-slate-300'}`}
                  />
                  <div className="grid grid-cols-2 gap-2">
                    <select
                      value={addRole}
                      onChange={(e) => {
                        const r = e.target.value;
                        setAddRole(r);
                        setAddLevel(r === 'SUPERVISOR' ? 4 : r === 'PINCAB' ? 5 : r === 'DIREKSI' ? 6 : 9);
                      }}
                      className={`px-2.5 py-2 rounded-xl border text-xs ${darkMode ? 'bg-slate-950 border-slate-700' : 'bg-slate-50 border-slate-300'}`}
                    >
                      <option value="SUPERVISOR">SUPERVISOR (L4)</option>
                      <option value="PINCAB">PINCAB (L5)</option>
                      <option value="DIREKSI">DIREKSI (L6)</option>
                      <option value="ADMIN">ADMIN</option>
                    </select>
                    <input
                      type="number"
                      placeholder="Plafon Per Trx (Rp)"
                      value={addLimitPerTx}
                      onChange={(e) => setAddLimitPerTx(e.target.value)}
                      className={`px-2.5 py-2 rounded-xl border text-xs ${darkMode ? 'bg-slate-950 border-slate-700' : 'bg-slate-50 border-slate-300'}`}
                    />
                  </div>
                  <BranchMultiSelect
                    branches={branches}
                    selectedIds={addSelectedBranchIds}
                    onChange={setAddSelectedBranchIds}
                    defaultBranchId={selectedCandidate?.branch_id}
                    darkMode={darkMode}
                  />
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={resetAddUser}
                      className={`flex-1 py-2 rounded-xl border text-xs font-bold ${
                        darkMode ? 'border-slate-700 text-slate-300' : 'border-slate-300 text-slate-600'
                      }`}
                    >
                      Batal
                    </button>
                    <button type="submit" className="flex-1 py-2 rounded-xl bg-emerald-600 text-white text-xs font-bold">
                      Daftarkan User
                    </button>
                  </div>
                </form>
              )}
            </div>
          )}

          {users.map((u) =>
            editingUserId === u.id ? (
              <form
                key={u.id}
                onSubmit={(e) => handleSaveEdit(e, u)}
                className={`p-3.5 rounded-2xl border space-y-2.5 border-amber-500/60 ring-1 ring-amber-500/20 ${cardSurface}`}
              >
                <div className="flex items-center justify-between">
                  <div className="text-xs font-bold text-amber-600">Edit Pejabat • NIP {u.nip}</div>
                  <button type="button" onClick={handleCancelEdit} className="p-1 rounded-lg opacity-60 hover:opacity-100">
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="text"
                    placeholder="Username"
                    value={editUsername}
                    onChange={(e) => setEditUsername(e.target.value)}
                    className={`px-2.5 py-2 rounded-xl border text-xs ${darkMode ? 'bg-slate-950 border-slate-700' : 'bg-slate-50 border-slate-300'}`}
                  />
                  <input
                    type="number"
                    placeholder="Plafon Per Trx (Rp)"
                    value={editLimitPerTx}
                    onChange={(e) => setEditLimitPerTx(e.target.value)}
                    className={`px-2.5 py-2 rounded-xl border text-xs ${darkMode ? 'bg-slate-950 border-slate-700' : 'bg-slate-50 border-slate-300'}`}
                  />
                </div>
                <input
                  type="text"
                  placeholder="Nama Lengkap & Gelar"
                  value={editFullName}
                  onChange={(e) => setEditFullName(e.target.value)}
                  className={`w-full px-2.5 py-2 rounded-xl border text-xs ${darkMode ? 'bg-slate-950 border-slate-700' : 'bg-slate-50 border-slate-300'}`}
                />
                <select
                  value={editRole}
                  onChange={(e) => {
                    const r = e.target.value;
                    setEditRole(r);
                    setEditLevel(r === 'SUPERVISOR' ? 4 : r === 'PINCAB' ? 5 : r === 'DIREKSI' ? 6 : 9);
                  }}
                  className={`w-full px-2.5 py-2 rounded-xl border text-xs ${darkMode ? 'bg-slate-950 border-slate-700' : 'bg-slate-50 border-slate-300'}`}
                >
                  <option value="SUPERVISOR">SUPERVISOR (L4)</option>
                  <option value="PINCAB">PINCAB (L5)</option>
                  <option value="DIREKSI">DIREKSI (L6)</option>
                  <option value="ADMIN">ADMIN</option>
                </select>
                <BranchMultiSelect
                  branches={branches}
                  selectedIds={editSelectedBranchIds}
                  onChange={setEditSelectedBranchIds}
                  darkMode={darkMode}
                />
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={handleCancelEdit}
                    className={`flex-1 py-2 rounded-xl border text-xs font-bold ${
                      darkMode ? 'border-slate-700 text-slate-300' : 'border-slate-300 text-slate-600'
                    }`}
                  >
                    Batal
                  </button>
                  <button type="submit" className="flex-1 py-2 rounded-xl bg-emerald-600 text-white text-xs font-bold">
                    Simpan Perubahan
                  </button>
                </div>
              </form>
            ) : (
              <div key={u.id} className={`p-3.5 rounded-2xl border space-y-2 ${cardSurface}`}>
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-xs font-bold flex items-center gap-1.5">
                      {u.full_name}
                      {u.is_locked && <Lock className="w-3.5 h-3.5 text-rose-500" />}
                    </div>
                    <div className={`text-[10px] ${mutedText}`}>
                      NIP {u.nip} • {u.role} (L{u.level}) • @{u.username}
                    </div>
                  </div>
                  <span
                    className={`text-[10px] px-2 py-0.5 rounded-full font-bold ${
                      u.is_locked
                        ? 'bg-rose-500/15 text-rose-600 dark:text-rose-300'
                        : 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                    }`}
                  >
                    {u.is_locked ? 'LOCKED' : u.requires_pin_setup ? 'PENDING PIN' : 'ACTIVE'}
                  </span>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => handleStartEdit(u)}
                    className={`flex-1 py-1.5 rounded-xl border text-[11px] font-semibold flex items-center justify-center gap-1 ${
                      darkMode ? 'border-slate-700 text-slate-200 hover:bg-slate-800' : 'border-slate-300 text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    <Pencil className="w-3.5 h-3.5" /> Edit
                  </button>
                  <button
                    onClick={() => handleResetPin(u)}
                    className="flex-1 py-1.5 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 text-amber-700 dark:text-amber-300 text-[11px] font-semibold"
                  >
                    Reset PIN
                  </button>
                  {u.is_locked && (
                    <button
                      onClick={() => handleUnlock(u)}
                      className="flex-1 py-1.5 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-700 dark:text-emerald-300 text-[11px] font-semibold flex items-center justify-center gap-1"
                    >
                      <Unlock className="w-3.5 h-3.5" /> Unlock Device
                    </button>
                  )}
                </div>
              </div>
            )
          )}
        </div>
      )}

      {subTab === 'audit' && (
        <div className="space-y-2">
          {auditLogs.map((a) => (
            <div key={a.id} className={`p-3 rounded-xl border space-y-1 ${cardSurface}`}>
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-blue-500/10 text-blue-700 dark:text-sky-300">
                  {a.action_type}
                </span>
                <span className={`text-[10px] ${mutedText}`}>{new Date(a.created_at).toLocaleString('id-ID')}</span>
              </div>
              <div className="text-xs font-bold">{a.actor_name} ({a.actor_nip})</div>
              <div className={`text-[11px] ${mutedText}`}>{a.details}</div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
