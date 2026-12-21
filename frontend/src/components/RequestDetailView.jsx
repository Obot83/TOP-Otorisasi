import React, { useState, useEffect } from 'react';
import { apiRequest, formatIDR, formatRemaining } from '../api/client';
import { ArrowLeft, Fingerprint, Lock, CheckCircle2, XCircle, FileText, AlertTriangle, Clock } from './Icons';

export function RequestDetailView({ requestId, user, darkMode, onBack, onActionComplete }) {
  const [detail, setDetail] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeCatIdx, setActiveCatIdx] = useState(0);
  const [previewDoc, setPreviewDoc] = useState(null);

  const [approveModal, setApproveModal] = useState(false);
  const [authMethod, setAuthMethod] = useState(user?.is_fingerprint_enabled ? 'FINGERPRINT' : 'SECURITY_PIN');
  const [pinInput, setPinInput] = useState('');

  const [rejectModal, setRejectModal] = useState(false);
  const [rejectReason, setRejectReason] = useState('');
  const [rejectPin, setRejectPin] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [toast, setToast] = useState('');

  const cardSurface = darkMode
    ? 'bg-slate-900 border-slate-800 text-slate-100'
    : 'bg-white border-slate-200/90 text-slate-900 shadow-xs';
  const subSurface = darkMode
    ? 'bg-slate-950/70 border-slate-800'
    : 'bg-slate-50/90 border-slate-200/80';
  const mutedText = darkMode ? 'text-slate-400' : 'text-slate-500';
  const inputSurface = darkMode
    ? 'bg-slate-950 border-slate-700 text-white'
    : 'bg-slate-50 border-slate-300 text-slate-900';

  const loadDetail = async () => {
    setLoading(true);
    try {
      const res = await apiRequest(`/authorization/requests/${requestId}`);
      setDetail(res.data);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDetail();
  }, [requestId]);

  const handleOpenPreview = async (docId) => {
    try {
      const res = await apiRequest(`/authorization/requests/${requestId}/attachments/${docId}`);
      setPreviewDoc(res.data);
    } catch (e) {
      setError(e.message);
    }
  };

  const handleApprove = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const payload = {
        auth_method: authMethod,
        pin: authMethod === 'SECURITY_PIN' ? pinInput : null,
        biometric_attestation: authMethod === 'FINGERPRINT' ? `tee-fp-${Date.now()}` : null,
      };
      const res = await apiRequest(`/authorization/requests/${requestId}/approve`, {
        method: 'POST',
        body: JSON.stringify(payload),
      });
      setApproveModal(false);
      setPinInput('');
      setToast(res.message);
      await loadDetail();
      onActionComplete?.();
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleReject = async (e) => {
    e.preventDefault();
    setError('');
    if (rejectReason.trim().length < 10) {
      setError('Alasan penolakan wajib minimal 10 karakter.');
      return;
    }
    if (rejectPin.length !== 6) {
      setError('Security PIN 6-Digit wajib diisi.');
      return;
    }
    setSubmitting(true);
    try {
      const res = await apiRequest(`/authorization/requests/${requestId}/reject`, {
        method: 'POST',
        body: JSON.stringify({
          reject_reason: rejectReason.trim(),
          auth_method: 'SECURITY_PIN',
          pin: rejectPin,
        }),
      });
      setRejectModal(false);
      setRejectReason('');
      setRejectPin('');
      setToast(res.message);
      await loadDetail();
      onActionComplete?.();
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading && !detail) {
    return <div className={`p-8 text-center text-xs ${mutedText}`}>Memuat rincian transaksi...</div>;
  }
  if (!detail) {
    return (
      <div className="p-4">
        <button onClick={onBack} className="flex items-center gap-1.5 text-xs font-semibold text-blue-600 dark:text-sky-400 mb-4">
          <ArrowLeft className="w-4 h-4" /> Kembali
        </button>
        <div className="p-4 rounded-xl bg-rose-500/10 text-rose-600 dark:text-rose-300 text-xs">{error || 'Data tidak ditemukan'}</div>
      </div>
    );
  }

  const isSelfMaker = user?.nip === detail.maker?.nip;
  const isReadOnly =
    detail.dual_channel_sync?.read_only ||
    ['APPROVED', 'REJECTED', 'EXPIRED', 'WEB_PROCESSED'].includes(detail.status);
  const canAct = !isReadOnly && !isSelfMaker && (user.level >= detail.staging?.current_level || user.role === 'ADMIN');

  const categories = detail.attachment_categories || [];
  const activeCat = categories[activeCatIdx] || { items: [] };

  return (
    <div className="space-y-3.5 pb-20">
      <div className="flex items-center justify-between">
        <button onClick={onBack} className="flex items-center gap-1.5 text-xs font-semibold text-blue-600 dark:text-sky-400">
          <ArrowLeft className="w-4 h-4" /> Kembali ke Antrean
        </button>
        <span className={`text-xs font-mono font-bold ${mutedText}`}>{detail.id}</span>
      </div>

      {toast && (
        <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-700 dark:text-emerald-300 text-xs">
          {toast}
        </div>
      )}
      {error && (
        <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-600 dark:text-rose-300 text-xs">
          {error}
        </div>
      )}

      {/* Header Card */}
      <div className={`p-4 rounded-2xl border space-y-2.5 ${cardSurface}`}>
        <div className="flex flex-wrap items-center gap-1.5">
          <span className={`text-[10px] font-bold px-2 py-0.5 rounded-md ${
            detail.source_system === 'CBS'
              ? 'bg-sky-500/15 text-sky-700 dark:text-sky-300'
              : 'bg-indigo-500/15 text-indigo-700 dark:text-indigo-300'
          }`}>
            {detail.source_system}
          </span>
          <span className={`text-[10px] px-2 py-0.5 rounded-md ${darkMode ? 'bg-slate-800 text-slate-300' : 'bg-slate-100 text-slate-600'}`}>
            {detail.sla_policy}
          </span>
          {detail.sla?.is_overdue && (
            <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-rose-500/15 text-rose-600 dark:text-rose-300">
              OVERDUE / ESCALATED
            </span>
          )}
        </div>

        {detail.product_badge && (
          <div className="text-[11px] font-semibold text-amber-700 dark:text-amber-300 bg-amber-500/10 border border-amber-500/20 px-2.5 py-1 rounded-lg inline-block">
            {detail.product_badge}
          </div>
        )}

        <h2 className="font-bold text-sm leading-snug">{detail.title}</h2>
        <div className="text-2xl font-extrabold">{formatIDR(detail.amount)}</div>

        <div className={`grid grid-cols-2 gap-2 pt-2.5 border-t text-xs ${darkMode ? 'border-slate-800' : 'border-slate-100'}`}>
          <div>
            <div className={`text-[10px] ${mutedText}`}>Nasabah / Debitur</div>
            <div className="font-bold">{detail.customer?.name}</div>
            <div className={`text-[11px] font-mono ${mutedText}`}>{detail.customer?.account_number}</div>
          </div>
          <div>
            <div className={`text-[10px] ${mutedText}`}>Cabang &amp; Maker</div>
            <div className="font-bold">{detail.branch?.name}</div>
            <div className={`text-[11px] ${mutedText}`}>{detail.maker?.name} ({detail.maker?.nip})</div>
          </div>
        </div>

        <div className={`flex items-center justify-between pt-2.5 border-t text-xs ${darkMode ? 'border-slate-800' : 'border-slate-100'}`}>
          <span className={`flex items-center gap-1 ${mutedText}`}>
            <Clock className="w-3.5 h-3.5" />
            {detail.sla?.remaining_seconds > 0
              ? `Sisa SLA: ${formatRemaining(detail.sla.remaining_seconds)}`
              : 'SLA Terlampaui'}
          </span>
          <span className="font-bold text-blue-600 dark:text-sky-400">Status: {detail.status}</span>
        </div>
      </div>

      {isSelfMaker && (
        <div className="p-3.5 rounded-2xl bg-rose-500/10 border border-rose-500/30 text-rose-700 dark:text-rose-200 text-xs flex items-start gap-2">
          <AlertTriangle className="w-4 h-4 text-rose-500 shrink-0 mt-0.5" />
          <div>
            <div className="font-bold">Anti Self-Approval Aktif</div>
            Anda tercatat sebagai Maker ({detail.maker?.nip}). Anda tidak dapat menyetujui atau menolak transaksi ini.
          </div>
        </div>
      )}

      {detail.dual_channel_sync?.read_only && (
        <div className="p-3.5 rounded-2xl bg-amber-500/10 border border-amber-500/30 text-amber-800 dark:text-amber-200 text-xs">
          Tiket sudah diproses melalui Backoffice Web ({detail.dual_channel_sync.web_decision}). Tampilan mobile dikunci (read-only).
        </div>
      )}

      {detail.expired_note && (
        <div className={`p-3.5 rounded-2xl border text-xs ${subSurface}`}>
          <span className="font-bold">Catatan Expired CBS:</span> {detail.expired_note}
        </div>
      )}

      {(detail.dual_authorization?.required || detail.staging?.stage_history?.length > 0) && (
        <div className={`p-4 rounded-2xl border space-y-2 ${cardSurface}`}>
          <h3 className={`text-[11px] font-bold uppercase tracking-wider ${mutedText}`}>Otorisasi Berjenjang &amp; Dual Auth</h3>
          <div className="text-xs">
            Stage Saat Ini: <span className="font-bold text-blue-600 dark:text-sky-400">Level {detail.staging?.current_level}</span> / Target Final{' '}
            <span className="font-bold">Level {detail.staging?.target_final_level}</span>
          </div>
          {detail.dual_authorization?.status_label && (
            <div className="text-xs text-purple-600 dark:text-purple-300 font-semibold">{detail.dual_authorization.status_label}</div>
          )}
          {detail.staging?.stage_history?.map((s) => (
            <div key={s.id} className={`p-2 rounded-xl border text-[11px] flex justify-between ${subSurface}`}>
              <span>{s.step_type} • {s.name}</span>
              <span className="text-emerald-600 dark:text-emerald-400 font-semibold">{s.auth_method}</span>
            </div>
          ))}
        </div>
      )}

      {detail.credit_analysis && (
        <div className={`p-4 rounded-2xl border space-y-2 ${cardSurface}`}>
          <h3 className={`text-[11px] font-bold uppercase tracking-wider ${mutedText}`}>Analisis Kredit (TOP Operator)</h3>
          <div className="grid grid-cols-2 gap-2 text-xs">
            <div className={`p-2.5 rounded-xl border ${subSurface}`}>
              <div className={`text-[10px] ${mutedText}`}>Pengajuan Awal</div>
              <div className="font-bold">{formatIDR(detail.credit_analysis.proposed_amount)}</div>
            </div>
            <div className={`p-2.5 rounded-xl border ${subSurface}`}>
              <div className={`text-[10px] ${mutedText}`}>Rekomendasi Analis</div>
              <div className="font-bold text-emerald-600 dark:text-emerald-400">{formatIDR(detail.credit_analysis.analyst_rec_amount)}</div>
            </div>
            <div className={`p-2.5 rounded-xl border ${subSurface}`}>
              <div className={`text-[10px] ${mutedText}`}>Tenor &amp; Angsuran</div>
              <div className="font-semibold">{detail.credit_analysis.tenor_months} Bln • {formatIDR(detail.credit_analysis.monthly_installment)}</div>
            </div>
            <div className={`p-2.5 rounded-xl border ${subSurface}`}>
              <div className={`text-[10px] ${mutedText}`}>RPC / LTV</div>
              <div className="font-semibold">{detail.credit_analysis.rpc_ratio_pct}% / {detail.credit_analysis.ltv_ratio_pct}%</div>
            </div>
          </div>
          {detail.credit_analysis.analyst_notes && (
            <p className={`text-xs p-2.5 rounded-xl border ${subSurface}`}>{detail.credit_analysis.analyst_notes}</p>
          )}
        </div>
      )}

      {/* 4-Category Attachments */}
      <div className={`p-4 rounded-2xl border space-y-3 ${cardSurface}`}>
        <h3 className={`text-[11px] font-bold uppercase tracking-wider ${mutedText}`}>Lampiran Dokumen (4 Kategori)</h3>
        <div className="flex gap-1.5 overflow-x-auto no-scrollbar pb-1">
          {categories.map((cat, idx) => (
            <button
              key={cat.category_code}
              onClick={() => setActiveCatIdx(idx)}
              className={`px-2.5 py-1.5 rounded-xl text-[11px] font-semibold whitespace-nowrap transition ${
                activeCatIdx === idx
                  ? 'bg-[#0B1F3A] text-white'
                  : `${subSurface} border ${mutedText}`
              }`}
            >
              {cat.category} ({cat.items.length})
            </button>
          ))}
        </div>
        {activeCat.items.length === 0 ? (
          <div className={`text-xs py-2 ${mutedText}`}>Tidak ada lampiran pada kategori ini.</div>
        ) : (
          <div className="space-y-2">
            {activeCat.items.map((item) => (
              <div key={item.doc_id} className={`p-3 rounded-xl border flex items-center justify-between gap-2 ${subSurface}`}>
                <div className="min-w-0">
                  <div className="text-xs font-bold flex items-center gap-1.5 truncate">
                    <FileText className="w-3.5 h-3.5 text-blue-600 dark:text-sky-400 shrink-0" />
                    {item.label}
                  </div>
                  <div className={`text-[10px] truncate ${mutedText}`}>{item.verification_summary || item.file_name}</div>
                </div>
                <button
                  onClick={() => handleOpenPreview(item.doc_id)}
                  className="px-2.5 py-1 rounded-lg bg-blue-500/10 hover:bg-blue-500/20 text-[11px] font-semibold text-blue-700 dark:text-sky-300 shrink-0"
                >
                  Pratinjau
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {detail.decision && (
        <div className={`p-4 rounded-2xl border space-y-1 text-xs ${cardSurface}`}>
          <div className="font-bold">Keputusan Final: {detail.decision.decision}</div>
          <div className={mutedText}>Oleh: {detail.decision.approver_name} ({detail.decision.approver_nip}) via {detail.decision.auth_method}</div>
          {detail.decision.reject_reason && (
            <div className="text-rose-600 dark:text-rose-300 mt-1">Alasan: {detail.decision.reject_reason}</div>
          )}
        </div>
      )}

      {/* Action Bar */}
      {canAct && (
        <div className={`sticky bottom-0 z-20 -mx-4 px-4 py-3 border-t flex gap-3 backdrop-blur-md ${
          darkMode ? 'bg-slate-950/95 border-slate-800' : 'bg-white/95 border-slate-200'
        }`}>
          <button
            onClick={() => { setError(''); setRejectModal(true); }}
            className="flex-1 py-3 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/30 text-rose-600 dark:text-rose-300 font-bold text-sm flex items-center justify-center gap-1.5"
          >
            <XCircle className="w-4 h-4" /> Tolak
          </button>
          <button
            onClick={() => { setError(''); setApproveModal(true); }}
            className="flex-1 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-sm flex items-center justify-center gap-1.5 shadow-md shadow-emerald-600/25"
          >
            <CheckCircle2 className="w-4 h-4" /> Setujui
          </button>
        </div>
      )}

      {/* Popup Fingerprint (12) / Popup Security PIN (13) — two states of the same approve confirmation popup */}
      {approveModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-end sm:items-center justify-center p-4">
          <form onSubmit={handleApprove} className={`w-full max-w-sm p-5 rounded-3xl border shadow-2xl space-y-4 text-center ${cardSurface}`}>
            <div className="text-[10px] font-bold uppercase tracking-wider text-amber-600 dark:text-amber-400">
              {authMethod === 'FINGERPRINT' ? 'Autentikasi Fingerprint (Hardware TEE)' : 'Verifikasi Security PIN 6-Digit'}
            </div>
            <h3 className="font-bold text-base -mt-1">Konfirmasi Persetujuan</h3>
            <p className={`text-xs -mt-2 ${mutedText}`}>
              {detail.title} &bull; {formatIDR(detail.amount)}
            </p>

            {authMethod === 'FINGERPRINT' ? (
              <>
                <div className="flex justify-center py-1">
                  <div className="w-20 h-20 rounded-full bg-amber-500/10 border border-amber-500/30 flex items-center justify-center">
                    <Fingerprint className="w-10 h-10 text-amber-600 dark:text-amber-400" />
                  </div>
                </div>
                <p className={`text-xs ${mutedText}`}>Sentuh sensor Fingerprint untuk menyetujui</p>
                <button type="submit" disabled={submitting} className="w-full py-3 rounded-xl bg-[#0B1F3A] text-white text-sm font-bold">
                  {submitting ? 'Memproses...' : 'Verifikasi Fingerprint'}
                </button>
                <div className="flex gap-2">
                  <button type="button" onClick={() => setApproveModal(false)} className={`flex-1 py-2.5 rounded-xl border text-xs font-semibold ${subSurface}`}>
                    Batal
                  </button>
                  <button
                    type="button"
                    onClick={() => setAuthMethod('SECURITY_PIN')}
                    className={`flex-1 py-2.5 rounded-xl border text-xs font-semibold ${subSurface}`}
                  >
                    Gunakan PIN 6-Digit
                  </button>
                </div>
              </>
            ) : (
              <>
                <div className="flex justify-center py-1">
                  <div className="w-16 h-16 rounded-full bg-blue-500/10 border border-blue-500/30 flex items-center justify-center">
                    <Lock className="w-8 h-8 text-blue-600 dark:text-sky-400" />
                  </div>
                </div>
                <div className="text-left">
                  <label className={`block text-xs mb-1.5 ${mutedText}`}>Security PIN 6-Digit (Maks. 3x salah)</label>
                  <input
                    type="password"
                    maxLength={6}
                    value={pinInput}
                    onChange={(e) => setPinInput(e.target.value.replace(/\D/g, ''))}
                    className={`w-full px-4 py-2.5 text-center tracking-[0.5em] font-mono rounded-xl border ${inputSurface}`}
                    required
                    autoFocus
                  />
                </div>
                <button type="submit" disabled={submitting} className="w-full py-3 rounded-xl bg-emerald-600 text-white text-sm font-bold">
                  {submitting ? 'Memproses...' : 'Konfirmasi Setujui'}
                </button>
                <div className="flex gap-2">
                  <button type="button" onClick={() => setApproveModal(false)} className={`flex-1 py-2.5 rounded-xl border text-xs font-semibold ${subSurface}`}>
                    Batal
                  </button>
                  {user?.is_fingerprint_enabled && (
                    <button
                      type="button"
                      onClick={() => setAuthMethod('FINGERPRINT')}
                      className={`flex-1 py-2.5 rounded-xl border text-xs font-semibold ${subSurface}`}
                    >
                      Gunakan Fingerprint
                    </button>
                  )}
                </div>
              </>
            )}
          </form>
        </div>
      )}

      {/* Reject Modal */}
      {rejectModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-end sm:items-center justify-center p-4">
          <form onSubmit={handleReject} className={`w-full max-w-sm p-5 rounded-3xl border shadow-2xl space-y-4 ${cardSurface}`}>
            <h3 className="font-bold text-base text-rose-600 dark:text-rose-400">Tolak Transaksi ({detail.id})</h3>
            <p className={`text-[11px] ${mutedText}`}>
              Flow 4.3: Penolakan wajib menyertakan alasan minimal 10 karakter dan konfirmasi khusus Security PIN 6-Digit (tanpa Sidik Jari).
            </p>
            <div>
              <label className="block text-xs font-semibold mb-1">Alasan Penolakan (Min. 10 karakter)</label>
              <textarea
                rows={3}
                value={rejectReason}
                onChange={(e) => setRejectReason(e.target.value)}
                placeholder="Tuliskan alasan penolakan yang jelas..."
                className={`w-full p-3 rounded-xl border text-xs ${inputSurface}`}
                required
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Security PIN 6-Digit</label>
              <input
                type="password"
                maxLength={6}
                value={rejectPin}
                onChange={(e) => setRejectPin(e.target.value.replace(/\D/g, ''))}
                className={`w-full px-4 py-2.5 text-center tracking-[0.5em] font-mono rounded-xl border ${inputSurface}`}
                required
              />
            </div>
            <div className="flex gap-2">
              <button type="button" onClick={() => setRejectModal(false)} className={`flex-1 py-2.5 rounded-xl border text-xs font-semibold ${subSurface}`}>
                Batal
              </button>
              <button type="submit" disabled={submitting} className="flex-1 py-2.5 rounded-xl bg-rose-600 text-white text-xs font-bold">
                {submitting ? 'Memproses...' : 'Tolak Transaksi'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Document Preview Modal */}
      {previewDoc && (
        <div className="fixed inset-0 z-50 bg-black/65 backdrop-blur-xs flex items-center justify-center p-4">
          <div className={`w-full max-w-sm p-5 rounded-3xl border shadow-2xl space-y-3 ${cardSurface}`}>
            <h3 className="font-bold text-sm">{previewDoc.doc_label}</h3>
            <div className={`p-4 rounded-2xl border text-xs space-y-1.5 ${subSurface}`}>
              <div><span className={mutedText}>File:</span> {previewDoc.file_name}</div>
              <div><span className={mutedText}>Tipe:</span> {previewDoc.mime_type}</div>
              <div><span className={mutedText}>Ringkasan:</span> {previewDoc.verification_summary}</div>
              <div className="text-[10px] text-emerald-600 dark:text-emerald-400 font-semibold pt-1">Pre-signed URL aktif (300 detik)</div>
            </div>
            <button onClick={() => setPreviewDoc(null)} className="w-full py-2.5 rounded-xl bg-[#0B1F3A] text-white text-xs font-bold">
              Tutup Pratinjau
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
