import React, { useState } from 'react';
import { apiRequest } from '../api/client';
import { Sun, Moon, LogOut } from './Icons';

const playRingtoneSound = (tone = 'Chime') => {
  try {
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (!AudioContext) return;
    const ctx = new AudioContext();
    const now = ctx.currentTime;

    const playNote = (freq, startTime, duration, type = 'sine', volume = 0.25) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, startTime);
      gain.gain.setValueAtTime(0.001, startTime);
      gain.gain.exponentialRampToValueAtTime(volume, startTime + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, startTime + duration);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(startTime);
      osc.stop(startTime + duration);
    };

    switch (tone) {
      case 'Chime':
        playNote(587.33, now, 0.35, 'sine', 0.25);
        playNote(880.0, now + 0.14, 0.55, 'sine', 0.25);
        break;
      case 'Bell':
        playNote(1046.5, now, 0.7, 'triangle', 0.3);
        playNote(2093.0, now, 0.4, 'sine', 0.1);
        break;
      case 'Marimba':
        playNote(523.25, now, 0.18, 'sine', 0.3);
        playNote(659.25, now + 0.12, 0.18, 'sine', 0.3);
        playNote(783.99, now + 0.24, 0.28, 'sine', 0.3);
        break;
      case 'Pop': {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(320, now);
        osc.frequency.exponentialRampToValueAtTime(920, now + 0.12);
        gain.gain.setValueAtTime(0.28, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.15);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.16);
        break;
      }
      case 'Alert':
        playNote(880, now, 0.16, 'sawtooth', 0.16);
        playNote(880, now + 0.22, 0.16, 'sawtooth', 0.16);
        playNote(1174.66, now + 0.44, 0.32, 'sawtooth', 0.18);
        break;
      default:
        playNote(660, now, 0.3, 'sine', 0.2);
    }
  } catch {}
};

const getInitials = (name = '') => {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'US';
  if (parts.length === 1) return parts[0].substring(0, 2).toUpperCase();
  return (parts[0][0] + parts[1][0]).toUpperCase();
};

export function ProfileView({ user, activeTenant, darkMode, setDarkMode, onUpdateUser, onLogout }) {
  const [twoFA, setTwoFA] = useState(Boolean(user?.is_2fa_enabled));
  const [fingerprint, setFingerprint] = useState(Boolean(user?.is_fingerprint_enabled));
  const [ringtone, setRingtone] = useState(user?.ringtone || 'Chime');
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');
  const [showLogoutModal, setShowLogoutModal] = useState(false);

  const cardSurface = darkMode
    ? 'bg-slate-900 border-slate-800 text-slate-100'
    : 'bg-white border-slate-200/90 text-slate-900 shadow-xs';
  const mutedText = darkMode ? 'text-slate-400' : 'text-slate-500';

  const handleSave = async () => {
    setSaving(true);
    setMsg('');
    setErr('');
    try {
      await apiRequest('/profile/preferences', {
        method: 'PATCH',
        body: JSON.stringify({
          is_2fa_enabled: twoFA,
          is_fingerprint_enabled: fingerprint,
          ringtone,
        }),
      });
      onUpdateUser?.({
        ...user,
        is_2fa_enabled: twoFA,
        is_fingerprint_enabled: fingerprint,
        ringtone,
      });
      setMsg('Pengaturan keamanan & notifikasi berhasil disimpan.');
    } catch (e) {
      setErr(e.message);
    } finally {
      setSaving(false);
    }
  };

  const tones = [
    { id: 'Chime', label: 'Chime (default)' },
    { id: 'Bell', label: 'Bell' },
    { id: 'Marimba', label: 'Marimba' },
    { id: 'Pop', label: 'Pop' },
    { id: 'Alert', label: 'Alert' },
  ];

  return (
    <div className="space-y-3.5 pb-6">
      {msg && (
        <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-700 dark:text-emerald-300 text-xs font-medium">
          {msg}
        </div>
      )}
      {err && (
        <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-600 dark:text-rose-300 text-xs">
          {err}
        </div>
      )}

      {/* User Profile Card */}
      <div className={`p-5 rounded-3xl border text-center space-y-2.5 ${cardSurface}`}>
        <div className="w-16 h-16 mx-auto rounded-full bg-gradient-to-br from-[#0B1F3A] to-[#1956B3] text-white font-extrabold text-xl flex items-center justify-center ring-4 ring-amber-300/60 shadow-md">
          {getInitials(user?.name)}
        </div>
        <div>
          <div className="font-extrabold text-base">{user?.name}</div>
          <div className={`text-xs ${mutedText}`}>
            NIP: {user?.nip} • @{user?.role?.toLowerCase()}
          </div>
        </div>
        <div className="flex items-center justify-center gap-2 flex-wrap">
          <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-blue-500/10 text-blue-700 dark:bg-sky-400/15 dark:text-sky-300">
            {user?.role} (L{user?.level})
          </span>
          <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-500/15 text-amber-700 dark:text-amber-300">
            {activeTenant?.company_id}
          </span>
        </div>
        <div className={`pt-2.5 border-t text-[11px] ${darkMode ? 'border-slate-800' : 'border-slate-100'} ${mutedText}`}>
          Institusi: {activeTenant?.name}
        </div>
      </div>

      {/* Pengaturan Keamanan */}
      <div className={`p-4 rounded-3xl border space-y-3.5 ${cardSurface}`}>
        <h3 className="text-[11px] font-bold uppercase tracking-wider text-amber-600 dark:text-amber-400">
          Pengaturan Keamanan
        </h3>

        <div className="flex items-center justify-between gap-3">
          <div>
            <div className="text-xs font-bold">Verifikasi 2FA</div>
            <div className={`text-[11px] ${mutedText}`}>Minta kode OTP 6 digit saat login</div>
          </div>
          <button
            type="button"
            onClick={() => setTwoFA(!twoFA)}
            className={`w-11 h-6 rounded-full transition-colors p-0.5 flex items-center ${
              twoFA ? 'bg-emerald-600 justify-end' : darkMode ? 'bg-slate-700 justify-start' : 'bg-slate-300 justify-start'
            }`}
          >
            <span className="w-5 h-5 rounded-full bg-white shadow-sm block" />
          </button>
        </div>

        <div className="flex items-center justify-between gap-3">
          <div>
            <div className="text-xs font-bold">Login &amp; Otorisasi Sidik Jari</div>
            <div className={`text-[11px] ${mutedText}`}>Gunakan sensor sidik jari (fallback Security PIN 6-Digit)</div>
          </div>
          <button
            type="button"
            onClick={() => setFingerprint(!fingerprint)}
            className={`w-11 h-6 rounded-full transition-colors p-0.5 flex items-center ${
              fingerprint ? 'bg-emerald-600 justify-end' : darkMode ? 'bg-slate-700 justify-start' : 'bg-slate-300 justify-start'
            }`}
          >
            <span className="w-5 h-5 rounded-full bg-white shadow-sm block" />
          </button>
        </div>
      </div>

      {/* Nada Notifikasi */}
      <div className={`p-4 rounded-3xl border space-y-2.5 ${cardSurface}`}>
        <h3 className="text-[11px] font-bold uppercase tracking-wider text-amber-600 dark:text-amber-400 mb-1">
          Nada Notifikasi
        </h3>
        <div className="space-y-2">
          {tones.map((t) => {
            const selected = ringtone === t.id;
            return (
              <div
                key={t.id}
                onClick={() => setRingtone(t.id)}
                className={`flex items-center justify-between px-3 py-2.5 rounded-2xl border cursor-pointer transition ${
                  selected
                    ? darkMode
                      ? 'border-sky-400 bg-slate-800/70'
                      : 'border-[#0B1F3A] bg-slate-50/80'
                    : darkMode
                    ? 'border-slate-800 hover:border-slate-700'
                    : 'border-slate-200/70 hover:border-slate-300'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <span
                    className={`w-4 h-4 rounded-full border flex items-center justify-center ${
                      selected ? 'border-blue-600' : 'border-slate-400'
                    }`}
                  >
                    {selected && <span className="w-2 h-2 rounded-full bg-blue-600" />}
                  </span>
                  <span className="text-xs font-semibold">{t.label}</span>
                </div>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    playRingtoneSound(t.id);
                  }}
                  className="px-2.5 py-1 rounded-lg bg-amber-500/15 hover:bg-amber-500/25 text-amber-700 dark:text-amber-300 text-[11px] font-bold"
                >
                  Preview
                </button>
              </div>
            );
          })}
        </div>

        <button
          type="button"
          onClick={handleSave}
          disabled={saving}
          className="w-full mt-2 py-3 rounded-xl bg-[#0B1F3A] hover:bg-[#143D75] text-white text-xs font-bold shadow-md transition disabled:opacity-50"
        >
          {saving ? 'Menyimpan...' : 'Simpan Pengaturan'}
        </button>
      </div>

      {/* Mode Terang / Gelap */}
      <div className={`p-4 rounded-3xl border flex items-center justify-between ${cardSurface}`}>
        <div className="flex items-center gap-2.5">
          {darkMode ? <Moon className="w-4 h-4 text-sky-400" /> : <Sun className="w-4 h-4 text-amber-500" />}
          <div>
            <div className="text-xs font-bold">{darkMode ? 'Mode Gelap Aktif' : 'Mode Terang Aktif'}</div>
            <div className={`text-[10px] ${mutedText}`}>Sesuaikan kenyamanan tampilan</div>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setDarkMode(!darkMode)}
          className={`w-11 h-6 rounded-full transition-colors p-0.5 flex items-center ${
            !darkMode ? 'bg-blue-600 justify-end' : 'bg-slate-700 justify-start'
          }`}
        >
          <span className="w-5 h-5 rounded-full bg-white shadow-sm block" />
        </button>
      </div>

      {/* Logout Trigger */}
      <button
        type="button"
        onClick={() => setShowLogoutModal(true)}
        className="w-full py-3 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/30 text-rose-600 dark:text-rose-300 text-xs font-bold"
      >
        Keluar dari Sesi Akun
      </button>

      {/* Popup Logout (15) */}
      {showLogoutModal && (
        <div
          className="absolute inset-0 z-30 flex items-end justify-center bg-black/50 backdrop-blur-[1px]"
          onClick={() => setShowLogoutModal(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className={`w-full p-5 rounded-t-[28px] space-y-3 ${darkMode ? 'bg-slate-900 text-slate-100' : 'bg-white text-slate-900'}`}
          >
            <div className="flex flex-col items-center text-center gap-2 pb-1">
              <div className="w-11 h-11 rounded-2xl bg-rose-500/10 text-rose-500 flex items-center justify-center">
                <LogOut className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-extrabold text-sm">Keluar dari Sesi Akun</h3>
                <p className={`text-[11px] mt-0.5 ${mutedText}`}>
                  Pilih opsi keluar sesi yang sesuai dengan kebutuhan keamanan perangkat Anda.
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                setShowLogoutModal(false);
                onLogout(false);
              }}
              className="w-full py-3 rounded-xl bg-[#0B1F3A] text-white text-left px-4 text-xs font-bold flex items-center justify-between"
            >
              <span>
                Keluar Sesi Akun Saja
                <div className="text-[10px] font-medium opacity-70">Perangkat tetap terikat ke {activeTenant?.company_id || 'institusi'}</div>
              </span>
              <span>&rsaquo;</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setShowLogoutModal(false);
                onLogout(true);
              }}
              className="w-full py-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-600 dark:text-rose-300 text-left px-4 text-xs font-bold flex items-center justify-between"
            >
              <span>
                Keluar &amp; Lepas Company ID
                <div className="text-[10px] font-medium opacity-70">Hapus ikatan institusi dari perangkat ini</div>
              </span>
              <span>&rsaquo;</span>
            </button>

            <button
              type="button"
              onClick={() => setShowLogoutModal(false)}
              className={`w-full py-3 rounded-xl border text-xs font-bold ${cardSurface}`}
            >
              Batal
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
