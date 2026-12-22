import React, { useState } from 'react';
import { apiRequest, getApiBase, isDemoMode, resetDemoDatabase, setApiBase, setDemoMode } from '../api/client';
import { TopBrandLogo, Building2, Lock, Fingerprint, KeyRound, ShieldCheck, ShieldAlert, Sparkles, AlertTriangle, ArrowLeft } from './Icons';

export function AuthScreens({ onAuthenticated, darkMode, setDarkMode }) {
  const [step, setStep] = useState(() => (localStorage.getItem('top_auth_company_id') ? 'login' : 'bind'));
  const [companyInput, setCompanyInput] = useState(localStorage.getItem('top_auth_company_id') || 'BPR-PRIMA');
  const [tenantInfo, setTenantInfo] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('top_auth_tenant_info') || 'null');
    } catch {
      return null;
    }
  });

  const [username, setUsername] = useState('budi');
  const [password, setPassword] = useState('budi123');
  const [otpChallengeId, setOtpChallengeId] = useState('');
  const [otpCode, setOtpCode] = useState('');
  const [newPin, setNewPin] = useState('');
  const [confirmPin, setConfirmPin] = useState('');

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [lockedMessage, setLockedMessage] = useState('');
  const [pendingAuthData, setPendingAuthData] = useState(null);
  const [showApiConfig, setShowApiConfig] = useState(false);
  const [apiUrlInput, setApiUrlInput] = useState(getApiBase());

  const mutedText = darkMode ? 'text-slate-400' : 'text-slate-500';
  const cardSurface = darkMode
    ? 'bg-slate-900/95 border-slate-800 shadow-black/40 text-slate-100'
    : 'bg-white border-slate-200/80 shadow-slate-900/5 text-slate-900';
  const inputSurface = darkMode
    ? 'bg-slate-950 border-slate-700 focus:border-sky-400 focus:ring-2 focus:ring-sky-400/20 text-white'
    : 'bg-slate-50/70 border-slate-300 focus:bg-white focus:border-[#155EC9] focus:ring-2 focus:ring-blue-500/15 text-slate-900';

  const handleBindCompany = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await apiRequest('/auth/bind-company', {
        method: 'POST',
        body: JSON.stringify({ company_id: companyInput }),
      });
      localStorage.setItem('top_auth_company_id', res.data.tenant.company_id);
      localStorage.setItem('top_auth_tenant_info', JSON.stringify(res.data.tenant));
      setTenantInfo(res.data.tenant);
      setStep('login');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    setLockedMessage('');
    setLoading(true);
    try {
      const res = await apiRequest('/auth/login', {
        method: 'POST',
        body: JSON.stringify({
          company_id: companyInput,
          username,
          password,
        }),
      });
      const d = res.data;
      if (d.requires_2fa) {
        setOtpChallengeId(d.otp_challenge_id);
        setStep('otp');
        return;
      }
      localStorage.setItem('top_auth_token', d.access_token);
      if (d.requires_pin_setup) {
        setPendingAuthData(d);
        setStep('pin_setup');
        return;
      }
      onAuthenticated(d);
    } catch (err) {
      if (err.code === 'ACCOUNT_LOCKED_BRUTE_FORCE') {
        setLockedMessage(err.message);
        setStep('locked');
      } else {
        const rem = err.data?.remaining_attempts;
        setError(rem !== undefined ? `${err.message} (Sisa percobaan: ${rem})` : err.message);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOTP = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await apiRequest('/auth/otp/verify', {
        method: 'POST',
        body: JSON.stringify({
          otp_challenge_id: otpChallengeId,
          otp_code: otpCode,
        }),
      });
      const d = res.data;
      localStorage.setItem('top_auth_token', d.access_token);
      if (d.requires_pin_setup) {
        setPendingAuthData(d);
        setStep('pin_setup');
        return;
      }
      onAuthenticated(d);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleSetupPin = async (e) => {
    e.preventDefault();
    setError('');
    if (newPin.length !== 6 || newPin !== confirmPin) {
      setError('PIN wajib 6 digit angka dan harus cocok dengan konfirmasi.');
      return;
    }
    setLoading(true);
    try {
      const res = await apiRequest('/auth/pin/setup', {
        method: 'POST',
        body: JSON.stringify({ new_pin: newPin, confirm_pin: confirmPin }),
      });
      localStorage.setItem('top_auth_token', res.data.access_token);
      onAuthenticated({ ...pendingAuthData, requires_pin_setup: false });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const fillDemoUser = (u, p) => {
    setUsername(u);
    setPassword(p);
    setError('');
    setLockedMessage('');
  };

  const headerSubtitle =
    step === 'bind'
      ? 'Aktivasi Perangkat & Registrasi'
      : step === 'login'
      ? tenantInfo?.name || companyInput
      : step === 'otp'
      ? 'Autentikasi Dua Faktor Perangkat'
      : 'Wajib Buat Security PIN Transaksi Baru';

  if (step === 'locked') {
    return (
      <div className="flex-1 flex flex-col overflow-y-auto no-scrollbar relative">
        {/* Hero Gradient Header — Akun & Perangkat Terkunci (05) */}
        <div className="relative overflow-hidden bg-gradient-to-br from-[#7A0E2E] via-[#5C0A24] to-[#3A0617] text-white px-6 pt-10 pb-10 rounded-b-[36px] shadow-[0_12px_32px_-8px_rgba(90,10,30,0.5)] text-center shrink-0">
          <div className="pointer-events-none absolute -top-16 -right-16 w-48 h-48 rounded-full bg-rose-400/15 blur-2xl" />
          <div className="pointer-events-none absolute -bottom-20 -left-14 w-44 h-44 rounded-full bg-rose-300/10 blur-2xl" />
          <div className="relative z-10">
            <div className="mx-auto mb-3.5 w-16 h-16 rounded-2xl bg-white/10 ring-1 ring-white/20 flex items-center justify-center">
              <ShieldAlert className="w-8 h-8 text-amber-300" />
            </div>
            <span className="inline-block px-2.5 py-1 rounded-full bg-white/10 text-[9px] font-bold tracking-widest uppercase mb-2">
              Account &amp; Device Locked
            </span>
            <h1 className="text-[20px] font-extrabold tracking-tight">Akun &amp; Perangkat Terkunci</h1>
            <p className="text-xs text-rose-100/90 mt-1 font-medium">Proteksi Keamanan Brute-Force Aktif</p>
          </div>
        </div>

        <div className="px-5 -mt-5 pb-6 flex-1 flex flex-col justify-between relative z-20">
          <div className="space-y-3.5">
            <div className="p-4 rounded-2xl bg-rose-500/10 border border-rose-500/30 text-rose-700 dark:text-rose-300 shadow-sm">
              <div className="font-bold text-[11px] uppercase tracking-wide mb-1">Penyebab Penguncian</div>
              <p className="text-xs font-bold leading-relaxed">{lockedMessage}</p>
              {username && (
                <p className="text-[11px] mt-1.5 opacity-85">Akun: @{username}</p>
              )}
            </div>

            <div className={`p-4 rounded-2xl border shadow-sm ${cardSurface}`}>
              <div className={`font-bold text-[11px] uppercase tracking-wide mb-1 ${mutedText}`}>
                Tindakan yang Diperlukan
              </div>
              <p className={`text-xs leading-relaxed ${mutedText}`}>
                Seluruh proses sesi dan otorisasi transaksi telah dihentikan demi keamanan institusi. Silakan hubungi
                Administrator Sistem untuk melakukan verifikasi identitas dan membuka kunci akun/perangkat Anda.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              setLockedMessage('');
              setPassword('');
              setStep('login');
            }}
            className="w-full py-3.5 mt-6 rounded-xl bg-[#0B1F3A] hover:brightness-110 active:scale-[0.99] text-white font-bold text-sm shadow-lg transition flex items-center justify-center gap-2"
          >
            <ArrowLeft className="w-4 h-4" />
            Kembali ke Layar Login
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col overflow-y-auto no-scrollbar relative">
      {/* Brand Navy Gradient Header (Matches code_authorization_platform_v1.2) */}
      <div className="relative overflow-hidden bg-gradient-to-br from-[#07152B] via-[#0D274D] to-[#143D75] text-white px-6 pt-8 pb-12 rounded-b-[36px] shadow-[0_12px_32px_-8px_rgba(11,31,58,0.45)] text-center shrink-0">
        <div className="pointer-events-none absolute -top-16 -right-16 w-48 h-48 rounded-full bg-blue-400/20 blur-2xl" />
        <div className="pointer-events-none absolute -bottom-20 -left-14 w-44 h-44 rounded-full bg-sky-300/15 blur-2xl" />
        <div
          className="pointer-events-none absolute inset-0 opacity-[0.07]"
          style={{
            backgroundImage: 'radial-gradient(circle at 1px 1px, rgba(255,255,255,0.85) 1px, transparent 0)',
            backgroundSize: '18px 18px',
          }}
        />

        <div className="relative z-10">
          <div className="mx-auto mb-3.5 inline-block">
            <TopBrandLogo className="w-[70px] h-[70px]" />
          </div>
          <h1 className="text-[21px] font-extrabold tracking-tight bg-gradient-to-r from-white via-blue-50 to-sky-200 bg-clip-text text-transparent">
            TOP Authorization
          </h1>
          <p className="text-xs text-blue-200/90 mt-1 font-medium">{headerSubtitle}</p>
        </div>
      </div>

      {/* Floating Card Content */}
      <div className="px-5 -mt-6 pb-6 flex-1 flex flex-col justify-between relative z-20">
        <div>
          {error && (
            <div className="mb-3.5 p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-600 dark:text-rose-400 text-xs flex items-start gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {step === 'bind' && (
            <form onSubmit={handleBindCompany} className={`p-5 rounded-3xl border shadow-lg space-y-4 backdrop-blur-md ${cardSurface}`}>
              <div className="flex items-start gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-blue-500/10 text-blue-600 dark:text-sky-400 flex items-center justify-center shrink-0 mt-0.5">
                  <Building2 className="w-4 h-4" />
                </div>
                <div>
                  <h2 className="text-xs font-bold">Identifikasi Institusi</h2>
                  <p className={`text-[11px] leading-relaxed mt-0.5 ${mutedText}`}>
                    Masukkan <strong>Company ID</strong> bank mitra untuk mengikat perangkat ini secara aman.
                  </p>
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider mb-1.5 opacity-75">
                  Company ID Institusi
                </label>
                <div className="relative">
                  <Building2 className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    value={companyInput}
                    onChange={(e) => setCompanyInput(e.target.value)}
                    placeholder="Contoh: BPR-PRIMA"
                    className={`w-full pl-10 pr-3.5 py-3 rounded-xl border text-sm font-mono font-bold tracking-wider uppercase outline-none transition ${inputSurface}`}
                    required
                  />
                </div>
                <div className="flex gap-2 mt-2.5">
                  {['BPR-PRIMA', 'BPR-NUSANTARA'].map((c) => (
                    <button
                      key={c}
                      type="button"
                      onClick={() => setCompanyInput(c)}
                      className={`text-[11px] px-2.5 py-1 rounded-lg border font-mono font-semibold transition ${
                        darkMode
                          ? 'bg-slate-800 border-slate-700 text-sky-300 hover:bg-slate-700'
                          : 'bg-blue-50 border-blue-200 text-[#0B1F3A] hover:bg-blue-100'
                      }`}
                    >
                      {c}
                    </button>
                  ))}
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3.5 rounded-xl bg-gradient-to-r from-[#0B1F3A] via-[#123666] to-[#1956B3] hover:brightness-110 active:scale-[0.99] text-white font-bold text-sm shadow-lg shadow-blue-950/25 transition flex items-center justify-center gap-2 disabled:opacity-50"
              >
                <ShieldCheck className="w-4 h-4 text-sky-300" />
                <span>{loading ? 'Memverifikasi...' : 'Lanjutkan & Ikat Perangkat'}</span>
              </button>
            </form>
          )}

          {step === 'login' && (
            <>
              <form onSubmit={handleLogin} className={`p-5 rounded-3xl border shadow-lg space-y-3.5 backdrop-blur-md ${cardSurface}`}>
                <div className="flex items-center justify-between pb-2 border-b border-slate-200/70 dark:border-slate-800">
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-blue-600 dark:text-sky-400">
                      Tenant Terikat
                    </span>
                    <div className="text-xs font-bold">{tenantInfo?.short_name || companyInput}</div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      localStorage.removeItem('top_auth_company_id');
                      setStep('bind');
                    }}
                    className="text-[11px] font-semibold text-blue-600 dark:text-sky-400 hover:underline"
                  >
                    Ganti Institusi
                  </button>
                </div>

                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider mb-1 opacity-75">
                    Username / NIP
                  </label>
                  <input
                    type="text"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    className={`w-full px-3.5 py-2.5 rounded-xl border text-sm outline-none transition ${inputSurface}`}
                    required
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider mb-1 opacity-75">
                    Kata Sandi
                  </label>
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className={`w-full px-3.5 py-2.5 rounded-xl border text-sm outline-none transition ${inputSurface}`}
                    required
                  />
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-3 rounded-xl bg-gradient-to-r from-[#0B1F3A] via-[#123666] to-[#1956B3] hover:brightness-110 active:scale-[0.99] text-white font-bold text-sm shadow-lg shadow-blue-950/25 transition flex items-center justify-center gap-2 disabled:opacity-50"
                >
                  <Lock className="w-4 h-4 text-sky-300" />
                  <span>{loading ? 'Memverifikasi...' : 'Masuk'}</span>
                </button>
              </form>

              <div className={`mt-3.5 p-3 rounded-2xl border text-[11px] ${darkMode ? 'bg-slate-900/85 border-slate-800' : 'bg-white/90 border-slate-200/80 shadow-xs'}`}>
                <div className="font-bold text-[10px] uppercase tracking-wider text-blue-600 dark:text-sky-400 mb-2 flex items-center gap-1">
                  <Sparkles className="w-3 h-3" /> Persona Pengujian PRD
                </div>
                <div className="grid grid-cols-2 gap-1.5">
                  <button
                    type="button"
                    onClick={() => fillDemoUser('admin', 'admin123')}
                    className={`p-2 rounded-xl border text-left transition ${darkMode ? 'bg-slate-950/70 border-slate-800 hover:border-sky-400/50' : 'bg-slate-50/80 border-slate-200 hover:border-blue-400'}`}
                  >
                    <div className="font-bold text-[11px]">Admin Konsol</div>
                    <div className="text-[10px] opacity-70 font-mono">admin / admin123</div>
                  </button>
                  <button
                    type="button"
                    onClick={() => fillDemoUser('budi', 'budi123')}
                    className={`p-2 rounded-xl border text-left transition ${darkMode ? 'bg-slate-950/70 border-slate-800 hover:border-sky-400/50' : 'bg-slate-50/80 border-slate-200 hover:border-blue-400'}`}
                  >
                    <div className="font-bold text-[11px]">L4 Supervisor</div>
                    <div className="text-[10px] opacity-70 font-mono">budi / budi123</div>
                  </button>
                  <button
                    type="button"
                    onClick={() => fillDemoUser('pincab', 'pincab123')}
                    className={`p-2 rounded-xl border text-left transition ${darkMode ? 'bg-slate-950/70 border-slate-800 hover:border-sky-400/50' : 'bg-slate-50/80 border-slate-200 hover:border-blue-400'}`}
                  >
                    <div className="font-bold text-[11px]">L5 Pincab (2FA)</div>
                    <div className="text-[10px] opacity-70 font-mono">pincab / pincab123</div>
                  </button>
                  <button
                    type="button"
                    onClick={() => fillDemoUser('direksi', 'direksi123')}
                    className={`p-2 rounded-xl border text-left transition ${darkMode ? 'bg-slate-950/70 border-slate-800 hover:border-sky-400/50' : 'bg-slate-50/80 border-slate-200 hover:border-blue-400'}`}
                  >
                    <div className="font-bold text-[11px]">L6 Direksi (Multi)</div>
                    <div className="text-[10px] opacity-70 font-mono">direksi / direksi123</div>
                  </button>
                  <button
                    type="button"
                    onClick={() => fillDemoUser('rina', 'rina123')}
                    className={`col-span-2 p-2 rounded-xl border text-left transition ${darkMode ? 'bg-slate-950/70 border-slate-800 hover:border-amber-400/60' : 'bg-amber-50/70 border-amber-200 hover:border-amber-400'}`}
                  >
                    <div className="font-bold text-[11px] text-amber-700 dark:text-amber-400">User Baru (Setup PIN)</div>
                    <div className="text-[10px] opacity-75 font-mono">rina / rina123</div>
                  </button>
                </div>
              </div>
            </>
          )}

          {step === 'otp' && (
            <form onSubmit={handleVerifyOTP} className={`p-5 rounded-3xl border shadow-lg space-y-4 ${cardSurface}`}>
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-amber-500/15 text-amber-600 dark:text-amber-400 flex items-center justify-center">
                  <KeyRound className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-xs font-bold">Verifikasi OTP 2FA (6-Digit)</h2>
                  <p className={`text-[11px] ${mutedText}`}>Kode OTP Simulasi: <strong className="font-mono text-amber-600 dark:text-amber-400">123456</strong></p>
                </div>
              </div>
              <input
                type="text"
                maxLength={6}
                value={otpCode}
                onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, ''))}
                placeholder="123456"
                className={`w-full px-4 py-3 text-center tracking-[0.5em] text-lg font-mono font-bold rounded-xl border outline-none ${inputSurface}`}
                required
              />
              <button type="submit" disabled={loading} className="w-full py-3 rounded-xl bg-gradient-to-r from-[#0B1F3A] via-[#123666] to-[#1956B3] text-white font-bold text-sm">
                {loading ? 'Memverifikasi...' : 'Verifikasi OTP'}
              </button>
            </form>
          )}

          {step === 'pin_setup' && (
            <form onSubmit={handleSetupPin} className={`p-5 rounded-3xl border shadow-lg space-y-3.5 ${cardSurface}`}>
              <div className="flex items-center gap-2 text-amber-600 dark:text-amber-400 font-bold text-xs">
                <Fingerprint className="w-5 h-5" />
                Buat Security PIN Transaksi 6-Digit
              </div>
              <p className={`text-[11px] leading-relaxed ${mutedText}`}>
                Akun baru atau pasca Reset PIN Admin wajib membuat Security PIN 6-Digit baru sebelum mengakses Beranda.
              </p>
              <div>
                <label className="block text-[11px] font-bold mb-1 opacity-75">PIN Baru (6 Digit)</label>
                <input
                  type="password"
                  maxLength={6}
                  value={newPin}
                  onChange={(e) => setNewPin(e.target.value.replace(/\D/g, ''))}
                  className={`w-full px-4 py-2.5 text-center tracking-[0.4em] font-mono rounded-xl border outline-none ${inputSurface}`}
                  required
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold mb-1 opacity-75">Konfirmasi PIN Baru</label>
                <input
                  type="password"
                  maxLength={6}
                  value={confirmPin}
                  onChange={(e) => setConfirmPin(e.target.value.replace(/\D/g, ''))}
                  className={`w-full px-4 py-2.5 text-center tracking-[0.4em] font-mono rounded-xl border outline-none ${inputSurface}`}
                  required
                />
              </div>
              <button type="submit" disabled={loading} className="w-full py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-sm shadow-md">
                {loading ? 'Menyimpan...' : 'Simpan PIN & Masuk Beranda'}
              </button>
            </form>
          )}
        </div>

        <div className={`text-center text-[10px] pt-5 space-y-2 ${mutedText}`}>
          <div className="flex items-center justify-center gap-2 flex-wrap">
            <span className={`px-2 py-0.5 rounded-full font-semibold ${isDemoMode() ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-300' : 'bg-blue-500/15 text-blue-600 dark:text-blue-300'}`}>
              {isDemoMode() ? 'Prototype Mode (Seeded DB)' : 'Live Backend Mode'}
            </span>
            {isDemoMode() && (
              <button
                type="button"
                onClick={() => {
                  resetDemoDatabase();
                  setError('');
                  setLockedMessage('');
                }}
                className="underline opacity-80 hover:opacity-100"
              >
                Reset Data Seed
              </button>
            )}
          </div>
          <div>PT Teknologi Operator Prima • Argon2id • Hardware Keystore / TEE</div>
          <div>
            <button
              type="button"
              onClick={() => setShowApiConfig(!showApiConfig)}
              className="underline opacity-80 hover:opacity-100"
            >
              Server API: {isDemoMode() ? 'In-Browser Seed' : getApiBase()}
            </button>
          </div>
          {showApiConfig && (
            <div className={`p-3 rounded-2xl border text-left space-y-2 ${cardSurface}`}>
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold uppercase">Mode Koneksi</span>
                <button
                  type="button"
                  onClick={() => {
                    setDemoMode(!isDemoMode());
                    setShowApiConfig(false);
                  }}
                  className="px-2.5 py-1 rounded-lg bg-slate-800 text-white text-[10px] font-semibold"
                >
                  {isDemoMode() ? 'Pakai Live API' : 'Pakai Seed Prototype'}
                </button>
              </div>
              <label className="block text-[10px] font-bold uppercase">URL Backend API (Wi-Fi / LAN)</label>
              <div className="flex gap-1.5">
                <input
                  type="text"
                  value={apiUrlInput}
                  onChange={(e) => setApiUrlInput(e.target.value)}
                  className={`flex-1 px-2.5 py-1.5 rounded-lg border text-[11px] font-mono ${inputSurface}`}
                />
                <button
                  type="button"
                  onClick={() => {
                    setApiBase(apiUrlInput);
                    setDemoMode(false);
                    setShowApiConfig(false);
                  }}
                  className="px-3 py-1.5 rounded-lg bg-[#0B1F3A] text-white text-[11px] font-bold"
                >
                  Simpan
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
