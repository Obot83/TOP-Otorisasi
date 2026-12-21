import React, { useState, useEffect, useRef, useMemo } from 'react';

// ============================================================================
// INLINE SVG ICONS (100% COMPATIBLE WITH REACT 18 RUNTIME)
// ============================================================================
const Icon = ({ className = 'w-5 h-5', children, ...props }) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
    {...props}
  >
    {children}
  </svg>
);

const ShieldCheck = (p) => (
  <Icon {...p}>
    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
    <path d="m9 12 2 2 4-4" />
  </Icon>
);
const Eye = (p) => (
  <Icon {...p}>
    <path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z" />
    <circle cx="12" cy="12" r="3" />
  </Icon>
);
const EyeOff = (p) => (
  <Icon {...p}>
    <path d="M9.88 9.88a3 3 0 1 0 4.24 4.24" />
    <path d="M10.73 5.08A10.43 10.43 0 0 1 12 5c7 0 10 7 10 7a13.16 13.16 0 0 1-1.67 2.68" />
    <path d="M6.61 6.61A13.526 13.526 0 0 0 2 12s3 7 10 7a9.74 9.74 0 0 0 5.39-1.61" />
    <line x1="2" x2="22" y1="2" y2="22" />
  </Icon>
);
const Lock = (p) => (
  <Icon {...p}>
    <rect width="18" height="11" x="3" y="11" rx="2" ry="2" />
    <path d="M7 11V7a5 5 0 0 1 10 0v4" />
  </Icon>
);
const Unlock = (p) => (
  <Icon {...p}>
    <rect width="18" height="11" x="3" y="11" rx="2" ry="2" />
    <path d="M7 11V7a5 5 0 0 1 9.9-1" />
  </Icon>
);
const Fingerprint = (p) => (
  <Icon {...p}>
    <path d="M12 10a2 2 0 0 0-2 2c0 1.02-.1 2.51-.26 4" />
    <path d="M14 13.12c0 2.38 0 6.38-1 8.88" />
    <path d="M17.29 21.02c.12-.6.43-2.3.5-3.02" />
    <path d="M2 12a10 10 0 0 1 18-6" />
    <path d="M2 16h.01" />
    <path d="M21.8 16c.2-2 .131-5.354 0-6" />
    <path d="M5 19.5C5.5 18 6 15 6 12a6 6 0 0 1 .34-2" />
    <path d="M8.65 22c.21-.66.45-1.32.57-2" />
    <path d="M9 6.8a6 6 0 0 1 9 5.2v2" />
  </Icon>
);
const Sun = (p) => (
  <Icon {...p}>
    <circle cx="12" cy="12" r="4" />
    <path d="M12 2v2" />
    <path d="M12 20v2" />
    <path d="m4.93 4.93 1.41 1.41" />
    <path d="m17.66 17.66 1.41 1.41" />
    <path d="M2 12h2" />
    <path d="M20 12h2" />
    <path d="m6.34 17.66-1.41 1.41" />
    <path d="m19.07 4.93-1.41 1.41" />
  </Icon>
);
const Moon = (p) => (
  <Icon {...p}>
    <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" />
  </Icon>
);
const Home = (p) => (
  <Icon {...p}>
    <path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
    <polyline points="9 22 9 12 15 12 15 22" />
  </Icon>
);
const ListChecks = (p) => (
  <Icon {...p}>
    <path d="m3 17 2 2 4-4" />
    <path d="m3 7 2 2 4-4" />
    <path d="M13 6h8" />
    <path d="M13 12h8" />
    <path d="M13 18h8" />
  </Icon>
);
const History = (p) => (
  <Icon {...p}>
    <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
    <path d="M3 3v5h5" />
    <path d="M12 7v5l4 2" />
  </Icon>
);
const Settings = (p) => (
  <Icon {...p}>
    <circle cx="12" cy="12" r="3" />
    <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z" />
  </Icon>
);
const Bell = (p) => (
  <Icon {...p}>
    <path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9" />
    <path d="M10.3 21a1.94 1.94 0 0 0 3.4 0" />
  </Icon>
);
const Clock = (p) => (
  <Icon {...p}>
    <circle cx="12" cy="12" r="10" />
    <polyline points="12 6 12 12 16 14" />
  </Icon>
);
const CheckCircle2 = (p) => (
  <Icon {...p}>
    <circle cx="12" cy="12" r="10" />
    <path d="m9 12 2 2 4-4" />
  </Icon>
);
const XCircle = (p) => (
  <Icon {...p}>
    <circle cx="12" cy="12" r="10" />
    <path d="m15 9-6 6" />
    <path d="m9 9 6 6" />
  </Icon>
);
const AlertTriangle = (p) => (
  <Icon {...p}>
    <path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z" />
    <path d="M12 9v4" />
    <path d="M12 17h.01" />
  </Icon>
);
const ChevronRight = (p) => (
  <Icon {...p}>
    <path d="m9 18 6-6-6-6" />
  </Icon>
);
const ArrowLeft = (p) => (
  <Icon {...p}>
    <path d="m12 19-7-7 7-7" />
    <path d="M19 12H5" />
  </Icon>
);
const RefreshCw = (p) => (
  <Icon {...p}>
    <path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8" />
    <path d="M21 3v5h-5" />
    <path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16" />
    <path d="M8 16H3v5" />
  </Icon>
);
const Pencil = (p) => (
  <Icon {...p}>
    <path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z" />
    <path d="m15 5 4 4" />
  </Icon>
);
const Volume2 = (p) => (
  <Icon {...p}>
    <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
    <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
    <path d="M19.07 4.93a10 10 0 0 1 0 14.14" />
  </Icon>
);
const LogOut = (p) => (
  <Icon {...p}>
    <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
    <polyline points="16 17 21 12 16 7" />
    <line x1="21" x2="9" y1="12" y2="12" />
  </Icon>
);
const Building2 = (p) => (
  <Icon {...p}>
    <path d="M6 22V4a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v18Z" />
    <path d="M6 12H4a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h2" />
    <path d="M18 9h2a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-2" />
    <path d="M10 6h4" />
    <path d="M10 10h4" />
    <path d="M10 14h4" />
    <path d="M10 18h4" />
  </Icon>
);
const Users = (p) => (
  <Icon {...p}>
    <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
    <circle cx="9" cy="7" r="4" />
    <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
    <path d="M16 3.13a4 4 0 0 1 0 7.75" />
  </Icon>
);
const Smartphone = (p) => (
  <Icon {...p}>
    <rect width="14" height="20" x="5" y="2" rx="2" ry="2" />
    <path d="M12 18h.01" />
  </Icon>
);
const Sparkles = (p) => (
  <Icon {...p}>
    <path d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L21 12l-5.813-1.912a2 2 0 0 1-1.275-1.275L12 3Z" />
  </Icon>
);
const X = (p) => (
  <Icon {...p}>
    <path d="M18 6 6 18" />
    <path d="m6 6 12 12" />
  </Icon>
);
const KeyRound = (p) => (
  <Icon {...p}>
    <path d="M2 18v3c0 .6.4 1 1 1h4v-3h3v-3h2l1.4-1.4a6.5 6.5 0 1 0-4-4Z" />
    <circle cx="16.5" cy="7.5" r=".5" fill="currentColor" />
  </Icon>
);
const Activity = (p) => (
  <Icon {...p}>
    <polyline points="22 12 18 12 15 21 9 3 6 12 2 12" />
  </Icon>
);
const Server = (p) => (
  <Icon {...p}>
    <rect width="20" height="8" x="2" y="2" rx="2" ry="2" />
    <rect width="20" height="8" x="2" y="14" rx="2" ry="2" />
    <line x1="6" x2="6.01" y1="6" y2="6" />
    <line x1="6" x2="6.01" y1="18" y2="18" />
  </Icon>
);
const FileText = (p) => (
  <Icon {...p}>
    <path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z" />
    <polyline points="14 2 14 8 20 8" />
    <line x1="16" x2="8" y1="13" y2="13" />
    <line x1="16" x2="8" y1="17" y2="17" />
  </Icon>
);
const Wifi = (p) => (
  <Icon {...p}>
    <path d="M5 13a10 10 0 0 1 14 0" />
    <path d="M8.5 16.5a5 5 0 0 1 7 0" />
    <path d="M2 8.82a15 15 0 0 1 20 0" />
    <line x1="12" x2="12.01" y1="20" y2="20" />
  </Icon>
);
const WifiOff = (p) => (
  <Icon {...p}>
    <line x1="2" x2="22" y1="2" y2="22" />
    <path d="M8.5 16.5a5 5 0 0 1 7 0" />
    <path d="M2 8.82a15 15 0 0 1 4.17-2.65" />
    <path d="M10.66 5c4.01-.36 8.14.9 11.34 3.76" />
    <path d="M16.85 11.25a10 10 0 0 1 2.22 1.68" />
    <path d="M5 13a10 10 0 0 1 5.24-2.76" />
    <line x1="12" x2="12.01" y1="20" y2="20" />
  </Icon>
);
const Layers = (p) => (
  <Icon {...p}>
    <polygon points="12 2 2 7 12 12 22 7 12 2" />
    <polyline points="2 17 12 22 22 17" />
    <polyline points="2 12 12 17 22 12" />
  </Icon>
);
const ShieldAlert = (p) => (
  <Icon {...p}>
    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
    <path d="M12 8v4" />
    <path d="M12 16h.01" />
  </Icon>
);
const Download = (p) => (
  <Icon {...p}>
    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
    <polyline points="7 10 12 15 17 10" />
    <line x1="12" x2="12" y1="15" y2="3" />
  </Icon>
);
const Sliders = (p) => (
  <Icon {...p}>
    <line x1="4" x2="4" y1="21" y2="14" />
    <line x1="4" x2="4" y1="10" y2="3" />
    <line x1="12" x2="12" y1="21" y2="12" />
    <line x1="12" x2="12" y1="8" y2="3" />
    <line x1="20" x2="20" y1="21" y2="16" />
    <line x1="20" x2="20" y1="12" y2="3" />
    <line x1="2" x2="6" y1="14" y2="14" />
    <line x1="10" x2="14" y1="8" y2="8" />
    <line x1="18" x2="22" y1="16" y2="16" />
  </Icon>
);
const Search = (p) => (
  <Icon {...p}>
    <circle cx="11" cy="11" r="8" />
    <path d="m21 21-4.3-4.3" />
  </Icon>
);
const Repeat = (p) => (
  <Icon {...p}>
    <path d="m17 2 4 4-4 4" />
    <path d="M3 11v-1a4 4 0 0 1 4-4h14" />
    <path d="m7 22-4-4 4-4" />
    <path d="M21 13v1a4 4 0 0 1-4 4H3" />
  </Icon>
);
const FileCheck2 = (p) => (
  <Icon {...p}>
    <path d="M4 22h14a2 2 0 0 0 2-2V7.5L14.5 2H6a2 2 0 0 0-2 2v4" />
    <polyline points="14 2 14 8 20 8" />
    <path d="m3 15 2 2 4-4" />
  </Icon>
);
const Send = (p) => (
  <Icon {...p}>
    <line x1="22" x2="11" y1="2" y2="13" />
    <polygon points="22 2 15 22 11 13 2 9 22 2" />
  </Icon>
);

// ============================================================================
// CUSTOM BRAND LOGO COMPONENT
// ============================================================================
const TopBrandLogo = ({ className = 'w-16 h-16', withSquircle = true }) => {
  const uid = React.useId().replace(/:/g, '');
  return (
    <div
      className={`${className} relative flex items-center justify-center select-none ${
        withSquircle
          ? 'rounded-[24%] bg-gradient-to-b from-white via-[#F7FAFF] to-[#EBF2FC] p-[18%] shadow-[0_6px_16px_-4px_rgba(11,31,58,0.22),inset_0_1px_1px_rgba(255,255,255,0.95)] ring-1 ring-slate-200/80'
          : ''
      }`}
    >
      <svg
        viewBox="0 0 300 300"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full h-full block shrink-0 drop-shadow-[0_2px_4px_rgba(10,61,145,0.2)]"
      >
        <defs>
          <linearGradient id={`top-grad-arm-${uid}`} x1="0" y1="100" x2="200" y2="0" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#58A6FF" />
            <stop offset="55%" stopColor="#1D6CE0" />
            <stop offset="100%" stopColor="#0A3D91" />
          </linearGradient>
          <linearGradient id={`top-grad-tr-${uid}`} x1="200" y1="0" x2="300" y2="100" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#4DA1FF" />
            <stop offset="60%" stopColor="#155EC9" />
            <stop offset="100%" stopColor="#093887" />
          </linearGradient>
          <linearGradient id={`top-grad-br-${uid}`} x1="300" y1="100" x2="200" y2="200" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#52A3FF" />
            <stop offset="55%" stopColor="#1965D4" />
            <stop offset="100%" stopColor="#0A3D91" />
          </linearGradient>
          <linearGradient id={`top-grad-bl-${uid}`} x1="100" y1="100" x2="200" y2="200" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#0A3D91" />
            <stop offset="50%" stopColor="#1E6EE3" />
            <stop offset="100%" stopColor="#5CA8FF" />
          </linearGradient>
          <linearGradient id={`top-grad-stem-${uid}`} x1="100" y1="100" x2="200" y2="300" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#0C459E" />
            <stop offset="55%" stopColor="#1D6CE0" />
            <stop offset="100%" stopColor="#4EA2FF" />
          </linearGradient>
          <linearGradient id={`top-grad-center-${uid}`} x1="100" y1="100" x2="200" y2="0" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#63AEFF" stopOpacity="0.95" />
            <stop offset="55%" stopColor="#1965D4" stopOpacity="0.95" />
            <stop offset="100%" stopColor="#083580" stopOpacity="0.98" />
          </linearGradient>
        </defs>

        <path
          d="M 100 100 L 200 100 L 200 300 A 100 100 0 0 1 100 200 Z"
          fill={`url(#top-grad-stem-${uid})`}
        />
        <path
          d="M 0 100 A 100 100 0 0 1 100 0 L 200 0 L 200 100 Z"
          fill={`url(#top-grad-arm-${uid})`}
        />
        <path
          d="M 100 100 A 100 100 0 0 1 200 0 L 200 52 A 48 48 0 0 1 152 100 Z"
          fill={`url(#top-grad-center-${uid})`}
        />
        <path
          d="M 200 0 A 100 100 0 0 1 300 100 L 248 100 A 48 48 0 0 1 200 52 Z"
          fill={`url(#top-grad-tr-${uid})`}
        />
        <path
          d="M 300 100 A 100 100 0 0 1 200 200 L 200 148 A 48 48 0 0 1 248 100 Z"
          fill={`url(#top-grad-br-${uid})`}
        />
        <path
          d="M 200 200 A 100 100 0 0 1 100 100 L 152 100 A 48 48 0 0 1 200 148 Z"
          fill={`url(#top-grad-bl-${uid})`}
        />
      </svg>
    </div>
  );
};

// ============================================================================
// UTILITY: WEB AUDIO RINGTONE SYNTHESIZER
// ============================================================================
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
  } catch (err) {
    console.warn('Web Audio API tidak didukung:', err);
  }
};

// ============================================================================
// UTILITY: FORMATTING & HELPERS
// ============================================================================
const formatRupiah = (amount) => {
  if (amount === 0) return 'Tanpa Batas (Unlimited)';
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0
  }).format(amount);
};

const formatRupiahShort = (amount) => {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0
  }).format(amount);
};

const formatCountdown = (seconds) => {
  const safe = Math.max(0, seconds);
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
};

const formatTimeShort = (dateObj) => {
  if (!dateObj) return '-';
  const d = new Date(dateObj);
  return d.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }) + ' WIB';
};

const formatDateTime = (dateObj) => {
  if (!dateObj) return '-';
  const d = new Date(dateObj);
  return (
    d.toLocaleDateString('id-ID', { day: '2-digit', month: 'short' }) +
    ' ' +
    d.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit', second: '2-digit' })
  );
};

const getInitials = (name) => {
  if (!name) return 'U';
  const parts = name.trim().split(' ');
  if (parts.length === 1) return parts[0].substring(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
};

const getLevelLabel = (level) => {
  switch (level) {
    case 1:
      return 'L1 Maker';
    case 4:
      return 'L4 Supervisor';
    case 5:
      return 'L5 Pincab';
    case 6:
      return 'L6 Direksi';
    case 9:
      return 'Admin Sistem';
    default:
      return `Level ${level}`;
  }
};

// ============================================================================
// INITIAL SEED DATA (PRD v1.1 MULTI-TENANT, 21 MODUL, LIMITS, CBS, EOD, AO)
// ============================================================================
const INITIAL_TENANTS = [
  {
    id: 't1',
    companyId: 'BPR-PRIMA',
    name: 'PT BPR Prima Utama Sejahtera',
    shortName: 'BPR Prima Utama',
    isCbsEnabled: true,
    isTopOperatorEnabled: true,
    eodReminderTime: '16:00'
  },
  {
    id: 't2',
    companyId: 'BPR-NUSANTARA',
    name: 'PT BPR Nusantara Mandiri',
    shortName: 'BPR Nusantara',
    isCbsEnabled: true,
    isTopOperatorEnabled: true,
    eodReminderTime: '16:00'
  }
];

const INITIAL_BRANCHES = [
  { id: 'c1', tenantId: 't1', name: 'KC Jakarta Pusat', code: 'JKT-PST' },
  { id: 'c2', tenantId: 't1', name: 'KC Surabaya Timur', code: 'SBY-01' },
  { id: 'c3', tenantId: 't1', name: 'KC Bandung Dago', code: 'BDG-01' },
  { id: 'c4', tenantId: 't2', name: 'KC Medan Utama', code: 'MDN-01' },
  { id: 'c5', tenantId: 't2', name: 'KC Makassar', code: 'MKS-01' }
];

const INITIAL_USERS = [
  {
    id: 'u1',
    nip: '19850101',
    fullName: 'Hendra Wijaya',
    username: 'admin',
    password: 'admin123',
    pin: '112233',
    requires_pin_setup: false,
    role: 'ADMIN',
    level: 9,
    tenantIds: ['t1', 't2'],
    branchIds: ['c1', 'c2', 'c3', 'c4', 'c5'],
    limitPerTrx: 0,
    limitDaily: 0,
    status: 'ACTIVE',
    lockedDevice: false,
    lockReason: '',
    failedAttempts: 0,
    pinFailedAttempts: 0,
    twoFactorEnabled: false,
    biometricEnabled: true,
    ringtone: 'Chime'
  },
  {
    id: 'u2',
    nip: '19900412',
    fullName: 'Budi Santoso',
    username: 'budi',
    password: 'budi123',
    pin: '123456',
    requires_pin_setup: false,
    role: 'SUPERVISOR',
    level: 4,
    tenantIds: ['t1'],
    branchIds: ['c1', 'c2'],
    limitPerTrx: 50000000, // Plafon L4: Rp 50 Juta
    limitDaily: 250000000,
    status: 'ACTIVE',
    lockedDevice: false,
    lockReason: '',
    failedAttempts: 0,
    pinFailedAttempts: 0,
    twoFactorEnabled: false,
    biometricEnabled: true,
    ringtone: 'Bell'
  },
  {
    id: 'u3',
    nip: '19820817',
    fullName: 'Siti Rahmawati',
    username: 'pincab',
    password: 'pincab123',
    pin: '654321',
    requires_pin_setup: false,
    role: 'PINCAB',
    level: 5,
    tenantIds: ['t1'],
    branchIds: ['c1', 'c2', 'c3'],
    limitPerTrx: 500000000, // Plafon L5: Rp 500 Juta
    limitDaily: 2000000000,
    status: 'ACTIVE',
    lockedDevice: false,
    lockReason: '',
    failedAttempts: 0,
    pinFailedAttempts: 0,
    twoFactorEnabled: true,
    biometricEnabled: true,
    ringtone: 'Marimba'
  },
  {
    id: 'u4',
    nip: '19781105',
    fullName: 'Drs. Bambang Sutrisno',
    username: 'direksi',
    password: 'direksi123',
    pin: '998877',
    requires_pin_setup: false,
    role: 'DIREKSI',
    level: 6,
    tenantIds: ['t1', 't2'], // Multi-Tenant Holding Access
    branchIds: ['c1', 'c2', 'c3', 'c4', 'c5'],
    limitPerTrx: 0, // Unlimited
    limitDaily: 0,
    status: 'ACTIVE',
    lockedDevice: false,
    lockReason: '',
    failedAttempts: 0,
    pinFailedAttempts: 0,
    twoFactorEnabled: false,
    biometricEnabled: true,
    ringtone: 'Chime'
  },
  {
    id: 'u5',
    nip: '19950620',
    fullName: 'Rina Marlina',
    username: 'rina',
    password: 'rina123',
    pin: '', // Belum punya PIN -> memicu requires_pin_setup wajib saat login
    requires_pin_setup: true,
    role: 'SUPERVISOR',
    level: 4,
    tenantIds: ['t1'],
    branchIds: ['c1'],
    limitPerTrx: 50000000,
    limitDaily: 200000000,
    status: 'ACTIVE',
    lockedDevice: false,
    lockReason: '',
    failedAttempts: 0,
    pinFailedAttempts: 0,
    twoFactorEnabled: false,
    biometricEnabled: false,
    ringtone: 'Pop'
  }
];

// 21 Katalog Jenis Transaksi Dinamis (Section 5.6 PRD)
const INITIAL_TRANSACTION_TYPES = [
  { id: 'tt1', category: 'Tabungan', source: 'CBS', code: 'TRANSAKSI_TAB', name: 'Penarikan Tunai Overlimit Tabungan', active: true, minThreshold: 10000000, requireBiometric: true, slaValue: 5, slaUnit: 'minutes', slaMinutes: 5 },
  { id: 'tt2', category: 'Tabungan', source: 'CBS', code: 'ECOLLECT_OPEN', name: 'Pembukaan Rekening e-Collect', active: true, minThreshold: 0, requireBiometric: false, slaValue: 10, slaUnit: 'minutes', slaMinutes: 10 },
  { id: 'tt3', category: 'Tabungan', source: 'CBS', code: 'ECOLLECT_TARIK', name: 'Penarikan Agen e-Collect Overlimit', active: true, minThreshold: 5000000, requireBiometric: true, slaValue: 5, slaUnit: 'minutes', slaMinutes: 5 },
  { id: 'tt4', category: 'Deposito', source: 'CBS', code: 'TRANSAKSI_DEP_BREAK', name: 'Break Deposito Sebelum Jatuh Tempo', active: true, minThreshold: 0, requireBiometric: true, slaValue: 10, slaUnit: 'minutes', slaMinutes: 10 },
  { id: 'tt5', category: 'Deposito', source: 'CBS', code: 'TRANSAKSI_DEP_CAIR', name: 'Pencairan Deposito Jatuh Tempo', active: true, minThreshold: 50000000, requireBiometric: false, slaValue: 10, slaUnit: 'minutes', slaMinutes: 10 },
  { id: 'tt6', category: 'Batal transaksi (void)', source: 'CBS', code: 'BATAL_TRANSAKSI_TAB', name: 'Void Transaksi Tabungan', active: true, minThreshold: 0, requireBiometric: true, slaValue: 3, slaUnit: 'minutes', slaMinutes: 3 },
  { id: 'tt7', category: 'Batal transaksi (void)', source: 'CBS', code: 'BATAL_TRANSAKSI_DEP', name: 'Void Transaksi Deposito', active: true, minThreshold: 0, requireBiometric: true, slaValue: 5, slaUnit: 'minutes', slaMinutes: 5 },
  { id: 'tt8', category: 'Batal transaksi (void)', source: 'CBS', code: 'BATAL_TRANSAKSI_KRE', name: 'Void Angsuran Kredit', active: true, minThreshold: 0, requireBiometric: true, slaValue: 5, slaUnit: 'minutes', slaMinutes: 5 },
  { id: 'tt9', category: 'Batal transaksi (void)', source: 'CBS', code: 'BATAL_TRANSAKSI_ABA', name: 'Void Antar Bank Aktiva', active: true, minThreshold: 0, requireBiometric: true, slaValue: 5, slaUnit: 'minutes', slaMinutes: 5 },
  { id: 'tt10', category: 'Batal transaksi (void)', source: 'CBS', code: 'HAPUS_TRANSAKSI_INV', name: 'Hapus Transaksi Inventaris', active: false, minThreshold: 0, requireBiometric: true, slaValue: 15, slaUnit: 'minutes', slaMinutes: 15 },
  { id: 'tt11', category: 'Batal transaksi (void)', source: 'CBS', code: 'REPOSTING_JURNAL_KRE', name: 'Reposting Jurnal Kredit', active: true, minThreshold: 0, requireBiometric: true, slaValue: 10, slaUnit: 'minutes', slaMinutes: 10 },
  { id: 'tt12', category: 'Back date', source: 'CBS', code: 'BACKDATE_TABUNGAN', name: 'Back Date Mutasi Tabungan', active: true, minThreshold: 0, requireBiometric: true, slaValue: 10, slaUnit: 'minutes', slaMinutes: 10 },
  { id: 'tt13', category: 'Back date', source: 'CBS', code: 'BACKDATE_DEPOSITO', name: 'Back Date Valuta Deposito', active: true, minThreshold: 0, requireBiometric: true, slaValue: 10, slaUnit: 'minutes', slaMinutes: 10 },
  { id: 'tt14', category: 'Back date', source: 'CBS', code: 'BACKDATE_KREDIT', name: 'Back Date Transaksi Kredit', active: true, minThreshold: 0, requireBiometric: true, slaValue: 10, slaUnit: 'minutes', slaMinutes: 10 },
  { id: 'tt15', category: 'Back date', source: 'CBS', code: 'BACKDATE_BANK', name: 'Back Date Kas & Bank', active: true, minThreshold: 0, requireBiometric: true, slaValue: 10, slaUnit: 'minutes', slaMinutes: 10 },
  { id: 'tt16', category: 'Back date', source: 'CBS', code: 'BACKDATE_INVENTARIS', name: 'Back Date Penyusutan Inventaris', active: false, minThreshold: 0, requireBiometric: true, slaValue: 15, slaUnit: 'minutes', slaMinutes: 15 },
  { id: 'tt17', category: 'Back date', source: 'CBS', code: 'BACKDATE_JURNAL', name: 'Back Date Jurnal Umum GL', active: true, minThreshold: 0, requireBiometric: true, slaValue: 10, slaUnit: 'minutes', slaMinutes: 10 },
  { id: 'tt18', category: 'Kredit', source: 'TOP Operator', code: 'APPROVAL_MEMORANDUM', name: 'Approval Memorandum Komite Kredit', active: true, minThreshold: 100000000, requireBiometric: true, slaValue: 4, slaUnit: 'hours', slaMinutes: 240 },
  { id: 'tt19', category: 'Kredit', source: 'TOP Operator', code: 'MEMORANDUM_KREDIT', name: 'Usulan Pencairan Kredit Baru', active: true, minThreshold: 50000000, requireBiometric: true, slaValue: 3, slaUnit: 'hours', slaMinutes: 180 },
  { id: 'tt20', category: 'Kredit', source: 'TOP Operator', code: 'PENYIMPANGAN_REJECT', name: 'Deviasi / Penyimpangan Kredit', active: true, minThreshold: 0, requireBiometric: true, slaValue: 2, slaUnit: 'hours', slaMinutes: 120 },
  { id: 'tt21', category: 'Kredit', source: 'TOP Operator', code: 'WAIVE_PELUNASAN', name: 'Waive Diskon Denda & Pelunasan', active: true, minThreshold: 5000000, requireBiometric: true, slaValue: 30, slaUnit: 'minutes', slaMinutes: 30 }
];

const INITIAL_LIMIT_MATRIX = [
  { id: 'lm1', role: 'SUPERVISOR', level: 4, source: 'CBS', maxPerTrx: 50000000, maxDaily: 250000000, dualAuth: false, note: 'Penarikan overlimit & void operasional <= Rp 50 Jt' },
  { id: 'lm2', role: 'PINCAB', level: 5, source: 'CBS', maxPerTrx: 500000000, maxDaily: 2000000000, dualAuth: false, note: 'Break deposito, backdate & transaksi cabang <= Rp 500 Jt' },
  { id: 'lm3', role: 'PINCAB', level: 5, source: 'TOP Operator', maxPerTrx: 500000000, maxDaily: 2500000000, dualAuth: true, note: 'Memorandum kredit komite A (Wajib Dual Auth)' },
  { id: 'lm4', role: 'DIREKSI', level: 6, source: 'TOP Operator', maxPerTrx: 0, maxDaily: 0, dualAuth: true, note: 'Limit puncak > Rp 500 Jt & waive pelunasan (Dual Auth)' }
];

const INITIAL_EOD_STATUS = [
  { branchId: 'c1', tenantId: 't1', status: 'ALERT_RED', pastCutoff: true, cutoffTime: '16.00 WIB', pendingTrxCount: 2, cashBalance: 'Rp 4.820.500.000' },
  { branchId: 'c2', tenantId: 't1', status: 'IN_PROGRESS', pastCutoff: false, cutoffTime: '16.00 WIB', pendingTrxCount: 1, cashBalance: 'Rp 2.150.000.000' },
  { branchId: 'c3', tenantId: 't1', status: 'CLOSED', pastCutoff: false, cutoffTime: '16.00 WIB', pendingTrxCount: 0, cashBalance: 'Rp 1.940.250.000' },
  { branchId: 'c4', tenantId: 't2', status: 'ALERT_RED', pastCutoff: true, cutoffTime: '16.00 WIB', pendingTrxCount: 1, cashBalance: 'Rp 3.110.000.000' },
  { branchId: 'c5', tenantId: 't2', status: 'CLOSED', pastCutoff: false, cutoffTime: '16.00 WIB', pendingTrxCount: 0, cashBalance: 'Rp 1.480.000.000' }
];

const INITIAL_MONITORING_DATA = {
  t1: {
    c1: {
      SERTIFIKAT: {
        aoKpi: { activeAoCount: 8, achievedAmount: 6800000000, targetAmount: 8000000000 },
        pipeline: {
          stages: [
            { name: 'Surveyor', activeCount: 7, overdueCount: 1 },
            { name: 'Kredit Analis Memorandum', activeCount: 5, overdueCount: 1 },
            { name: 'Checking Data', activeCount: 4, overdueCount: 0 },
            { name: 'Approval Memorandum', activeCount: 3, overdueCount: 1 }
          ]
        },
        pastdue: {
          dpd1_30: { debtors: 6, amount: 420000000 },
          dpd31_90: { debtors: 3, amount: 285000000 },
          dpdOver90: { debtors: 2, amount: 195000000 },
          nplRatio: 2.15
        }
      },
      UMI: {
        aoKpi: { activeAoCount: 6, achievedAmount: 2450000000, targetAmount: 2800000000 },
        pipeline: {
          stages: [
            { name: 'Surveyor', activeCount: 14, overdueCount: 2 },
            { name: 'Kredit Analis Memorandum', activeCount: 9, overdueCount: 1 },
            { name: 'Checking Data', activeCount: 6, overdueCount: 0 },
            { name: 'Approval Memorandum', activeCount: 5, overdueCount: 1 }
          ]
        },
        pastdue: {
          dpd1_30: { debtors: 11, amount: 95000000 },
          dpd31_90: { debtors: 5, amount: 48000000 },
          dpdOver90: { debtors: 3, amount: 32000000 },
          nplRatio: 1.85
        }
      }
    },
    c2: {
      SERTIFIKAT: {
        aoKpi: { activeAoCount: 6, achievedAmount: 5100000000, targetAmount: 6000000000 },
        pipeline: {
          stages: [
            { name: 'Surveyor', activeCount: 5, overdueCount: 1 },
            { name: 'Kredit Analis Memorandum', activeCount: 4, overdueCount: 0 },
            { name: 'Checking Data', activeCount: 3, overdueCount: 0 },
            { name: 'Approval Memorandum', activeCount: 2, overdueCount: 1 }
          ]
        },
        pastdue: {
          dpd1_30: { debtors: 4, amount: 310000000 },
          dpd31_90: { debtors: 2, amount: 175000000 },
          dpdOver90: { debtors: 1, amount: 120000000 },
          nplRatio: 2.4
        }
      },
      UMI: {
        aoKpi: { activeAoCount: 4, achievedAmount: 1650000000, targetAmount: 2000000000 },
        pipeline: {
          stages: [
            { name: 'Surveyor', activeCount: 10, overdueCount: 1 },
            { name: 'Kredit Analis Memorandum', activeCount: 7, overdueCount: 1 },
            { name: 'Checking Data', activeCount: 4, overdueCount: 0 },
            { name: 'Approval Memorandum', activeCount: 3, overdueCount: 0 }
          ]
        },
        pastdue: {
          dpd1_30: { debtors: 8, amount: 68000000 },
          dpd31_90: { debtors: 3, amount: 29000000 },
          dpdOver90: { debtors: 2, amount: 21000000 },
          nplRatio: 1.72
        }
      }
    },
    c3: {
      SERTIFIKAT: {
        aoKpi: { activeAoCount: 4, achievedAmount: 3400000000, targetAmount: 4000000000 },
        pipeline: {
          stages: [
            { name: 'Surveyor', activeCount: 3, overdueCount: 0 },
            { name: 'Kredit Analis Memorandum', activeCount: 2, overdueCount: 0 },
            { name: 'Checking Data', activeCount: 2, overdueCount: 0 },
            { name: 'Approval Memorandum', activeCount: 1, overdueCount: 0 }
          ]
        },
        pastdue: {
          dpd1_30: { debtors: 3, amount: 210000000 },
          dpd31_90: { debtors: 1, amount: 95000000 },
          dpdOver90: { debtors: 1, amount: 80000000 },
          nplRatio: 1.65
        }
      },
      UMI: {
        aoKpi: { activeAoCount: 3, achievedAmount: 1200000000, targetAmount: 1500000000 },
        pipeline: {
          stages: [
            { name: 'Surveyor', activeCount: 8, overdueCount: 1 },
            { name: 'Kredit Analis Memorandum', activeCount: 5, overdueCount: 0 },
            { name: 'Checking Data', activeCount: 3, overdueCount: 0 },
            { name: 'Approval Memorandum', activeCount: 2, overdueCount: 0 }
          ]
        },
        pastdue: {
          dpd1_30: { debtors: 5, amount: 42000000 },
          dpd31_90: { debtors: 2, amount: 19000000 },
          dpdOver90: { debtors: 1, amount: 14000000 },
          nplRatio: 1.48
        }
      }
    }
  },
  t2: {
    c4: {
      SERTIFIKAT: {
        aoKpi: { activeAoCount: 6, achievedAmount: 4900000000, targetAmount: 5500000000 },
        pipeline: {
          stages: [
            { name: 'Surveyor', activeCount: 6, overdueCount: 1 },
            { name: 'Kredit Analis Memorandum', activeCount: 4, overdueCount: 1 },
            { name: 'Checking Data', activeCount: 3, overdueCount: 0 },
            { name: 'Approval Memorandum', activeCount: 2, overdueCount: 0 }
          ]
        },
        pastdue: {
          dpd1_30: { debtors: 5, amount: 340000000 },
          dpd31_90: { debtors: 2, amount: 185000000 },
          dpdOver90: { debtors: 1, amount: 110000000 },
          nplRatio: 1.98
        }
      },
      UMI: {
        aoKpi: { activeAoCount: 4, achievedAmount: 1850000000, targetAmount: 2200000000 },
        pipeline: {
          stages: [
            { name: 'Surveyor', activeCount: 11, overdueCount: 2 },
            { name: 'Kredit Analis Memorandum', activeCount: 6, overdueCount: 0 },
            { name: 'Checking Data', activeCount: 4, overdueCount: 0 },
            { name: 'Approval Memorandum', activeCount: 3, overdueCount: 1 }
          ]
        },
        pastdue: {
          dpd1_30: { debtors: 7, amount: 58000000 },
          dpd31_90: { debtors: 3, amount: 26000000 },
          dpdOver90: { debtors: 1, amount: 15000000 },
          nplRatio: 1.62
        }
      }
    },
    c5: {
      SERTIFIKAT: {
        aoKpi: { activeAoCount: 4, achievedAmount: 3100000000, targetAmount: 3800000000 },
        pipeline: {
          stages: [
            { name: 'Surveyor', activeCount: 4, overdueCount: 0 },
            { name: 'Kredit Analis Memorandum', activeCount: 3, overdueCount: 0 },
            { name: 'Checking Data', activeCount: 2, overdueCount: 0 },
            { name: 'Approval Memorandum', activeCount: 1, overdueCount: 0 }
          ]
        },
        pastdue: {
          dpd1_30: { debtors: 3, amount: 190000000 },
          dpd31_90: { debtors: 1, amount: 88000000 },
          dpdOver90: { debtors: 1, amount: 72000000 },
          nplRatio: 1.75
        }
      },
      UMI: {
        aoKpi: { activeAoCount: 2, achievedAmount: 1350000000, targetAmount: 1500000000 },
        pipeline: {
          stages: [
            { name: 'Surveyor', activeCount: 6, overdueCount: 0 },
            { name: 'Kredit Analis Memorandum', activeCount: 4, overdueCount: 0 },
            { name: 'Checking Data', activeCount: 2, overdueCount: 0 },
            { name: 'Approval Memorandum', activeCount: 2, overdueCount: 0 }
          ]
        },
        pastdue: {
          dpd1_30: { debtors: 4, amount: 34000000 },
          dpd31_90: { debtors: 1, amount: 14000000 },
          dpdOver90: { debtors: 1, amount: 11000000 },
          nplRatio: 1.4
        }
      }
    }
  }
};

const createInitialTransactions = () => {
  const now = Date.now();
  return [
    {
      id: 'TRX-9081',
      tenantId: 't1',
      branchId: 'c1',
      source: 'CBS',
      slaPolicy: 'STRICT_EXPIRY',
      moduleCode: 'TRANSAKSI_TAB',
      title: 'Penarikan Tunai Overlimit Tabungan',
      customerName: 'PT Nusantara Digital Sejahtera',
      accountNumber: '101-004-882910',
      amount: 35000000,
      requestedBy: 'Dian Permata (Teller 02)',
      makerNip: '19970311',
      description: 'Penarikan tunai dana operasional lapangan cabang Sudirman melebihi limit kasir Rp 10.000.000.',
      attachments: [
        {
          category: 'Identitas: KTP/KK',
          items: [
            { name: 'KTP Kuasa Direksi', fileName: 'KTP_Kuasa_Direksi_9081.jpg', type: 'IMAGE', size: '1.1 MB', summary: 'NIK: 3173051204880001 • Terverifikasi Dukcapil' }
          ]
        },
        {
          category: 'Memo Pembiayaan',
          items: [
            { name: 'Slip Penarikan Overlimit', fileName: 'Slip_Penarikan_9081.pdf', type: 'PDF', size: '840 KB', summary: 'Slip Penarikan Tunai Cabang Sudirman #9081' }
          ]
        }
      ],
      requiredLevel: 4,
      dualAuth: false,
      firstApproverName: null,
      isEscalated: false,
      isOverdue: false,
      processedViaWeb: false,
      webDecision: null,
      status: 'pending',
      method: null,
      outboxStatus: 'PENDING',
      createdAt: new Date(now - 2 * 60 * 1000).toISOString(),
      expiresAt: now + 35 * 1000,
      totalDurationSec: 180,
      respondedAt: null,
      rejectReason: null,
      expiredNote: null
    },
    {
      id: 'TRX-9082',
      tenantId: 't1',
      branchId: 'c1',
      source: 'CBS',
      slaPolicy: 'STRICT_EXPIRY',
      moduleCode: 'TRANSAKSI_DEP_BREAK',
      title: 'Break Deposito Sebelum Jatuh Tempo',
      customerName: 'Hj. Ratna Kumalasari',
      accountNumber: '202-009-114022',
      amount: 185000000,
      requestedBy: 'Ahmad Fauzi (CS Senior)',
      makerNip: '19940219',
      description: 'Pencairan bilyet deposito #DP-44102 sebelum jatuh tempo dengan pembebasan pinalti 0.5%.',
      attachments: [
        {
          category: 'Identitas: KTP/KK',
          items: [
            { name: 'KTP Nasabah Deposan', fileName: 'KTP_Ratna_Kumalasari.jpg', type: 'IMAGE', size: '1.3 MB', summary: 'NIK: 3174014506700002 • Pemilik Bilyet #DP-44102' }
          ]
        },
        {
          category: 'Memo Pembiayaan',
          items: [
            { name: 'Bilyet Deposito & Permohonan', fileName: 'Bilyet_Deposito_44102.pdf', type: 'PDF', size: '1.6 MB', summary: 'Permohonan Break Deposito & Pembebasan Pinalti 0.5%' }
          ]
        }
      ],
      requiredLevel: 4,
      targetFinalLevel: 5,
      dualAuth: false,
      firstApproverId: null,
      firstApproverName: null,
      firstApproverMethod: null,
      firstApproverAt: null,
      stageHistory: [],
      stagingStopped: false,
      isEscalated: false,
      isOverdue: false,
      processedViaWeb: false,
      webDecision: null,
      status: 'pending',
      method: null,
      outboxStatus: 'PENDING',
      createdAt: new Date(now - 6 * 60 * 1000).toISOString(),
      expiresAt: now + 170 * 1000,
      totalDurationSec: 300,
      respondedAt: null,
      rejectReason: null,
      expiredNote: null
    },
    {
      id: 'TRX-9083',
      tenantId: 't1',
      branchId: 'c2',
      source: 'TOP Operator',
      slaPolicy: 'ESCALATE_AND_PERSIST',
      productBadge: 'Approval Memorandum - Produk Sertifikat (SHM/SHGB)',
      moduleCode: 'MEMORANDUM_KREDIT',
      title: 'Usulan Pencairan Kredit Modal Kerja',
      customerName: 'CV Baja Makmur Sentosa',
      accountNumber: '305-012-776100',
      amount: 420000000,
      creditInfo: {
        requestedAmount: 500000000,
        analystRecommendedAmount: 420000000,
        tenorMonths: 36,
        installmentAmount: 14850000,
        analystNote: 'Layak disetujui sebesar Rp 420.000.000 sesuai kapasitas RPC (Repayment Capacity) 42% dari arus kas bersih bulanan.'
      },
      requestedBy: 'Agus Setiawan (Account Officer)',
      makerNip: '19920904',
      description: 'Pencairan fasilitas kredit modal kerja komersial tahap I dengan agunan sertifikat SHM No. 1182/Gubeng.',
      attachments: [
        {
          category: 'Identitas: KTP/KK',
          items: [
            { name: 'KTP Pemohon (Direktur)', fileName: 'KTP_Pemohon_Bambang_S.jpg', type: 'IMAGE', size: '1.4 MB', summary: 'NIK: 3578041208850002 • Nama: Bambang Setiawan • Status: Valid Dukcapil' },
            { name: 'KTP Pasangan', fileName: 'KTP_Pasangan_Rina_W.jpg', type: 'IMAGE', size: '1.2 MB', summary: 'NIK: 3578045503880004 • Nama: Rina Wijaya (Persetujuan Pasangan)' },
            { name: 'Kartu Keluarga (KK)', fileName: 'Kartu_Keluarga_357804.pdf', type: 'PDF', size: '2.1 MB', summary: 'No. KK: 3578041009120045 • Alamat: Jl. Raya Gubeng No. 84, Surabaya' }
          ]
        },
        {
          category: 'Agunan Sertifikat: SHM/SHGB',
          items: [
            { name: 'Sertifikat Hak Milik (SHM)', fileName: 'SHM_No_1182_Gubeng.pdf', type: 'PDF', size: '4.2 MB', summary: 'SHM No. 1182/Gubeng • LT 240 m² / LB 180 m² • Nilai Taksasi KJPP: Rp 850.000.000' },
            { name: 'Foto Fisik Agunan & Lokasi', fileName: 'Foto_Agunan_SHM_1182.jpg', type: 'IMAGE', size: '3.6 MB', summary: 'Hasil Appraisal & Geotagging Agunan Ruko Komersial Gubeng' }
          ]
        },
        {
          category: 'Hasil SLIK',
          items: [
            { name: 'Laporan SLIK OJK Debitur & Pengurus', fileName: 'SLIK_OJK_CV_Baja_Makmur.pdf', type: 'PDF', size: '1.9 MB', summary: 'Kolektibilitas 1 (Lancar) pada 3 Bank • Tidak ada tunggakan kredit aktif' }
          ]
        },
        {
          category: 'Memo Pembiayaan',
          items: [
            { name: 'Memorandum Komite Kredit (MAK)', fileName: 'Memo_Komite_Kredit_9083.pdf', type: 'PDF', size: '2.8 MB', summary: 'Rekomendasi Credit Analyst Rp 420.000.000 • Tenor 36 Bln • RPC 42%' },
            { name: 'Foto Survei Usaha Debitur', fileName: 'Foto_Lokasi_Usaha_CV_Baja.jpg', type: 'IMAGE', size: '3.8 MB', summary: 'Workshop Konstruksi Baja • Omzet Rata-rata Rp 380 Jt/bulan' }
          ]
        }
      ],
      requiredLevel: 5,
      targetFinalLevel: 5,
      dualAuth: true,
      firstApproverId: 'u1',
      firstApproverName: 'Hendra Wijaya (Plt. Komite)',
      firstApproverMethod: 'FINGERPRINT',
      firstApproverAt: new Date(now - 3 * 60 * 1000).toISOString(),
      stageHistory: [],
      stagingStopped: false,
      isEscalated: false,
      isOverdue: false,
      processedViaWeb: false,
      webDecision: null,
      status: 'awaiting_second_approver',
      method: null,
      outboxStatus: 'AWAITING_2ND_APPROVER',
      createdAt: new Date(now - 4 * 60 * 1000).toISOString(),
      expiresAt: now + 90 * 1000,
      totalDurationSec: 300,
      respondedAt: null,
      rejectReason: null,
      expiredNote: null
    },
    {
      id: 'TRX-9086',
      tenantId: 't1',
      branchId: 'c1',
      source: 'TOP Operator',
      slaPolicy: 'ESCALATE_AND_PERSIST',
      productBadge: 'Approval Memorandum - Produk Sertifikat (SHM/SHGB)',
      moduleCode: 'APPROVAL_MEMORANDUM',
      title: 'Approval Memorandum Komite Kredit (Tahap 1)',
      customerName: 'PT Sentosa Abadi Properti',
      accountNumber: '305-015-882310',
      amount: 320000000,
      creditInfo: {
        requestedAmount: 350000000,
        analystRecommendedAmount: 320000000,
        tenorMonths: 24,
        installmentAmount: 15600000,
        analystNote: 'Direkomendasikan Rp 320.000.000 dengan agunan SHGB ruko 3 lantai.'
      },
      requestedBy: 'Agus Setiawan (Account Officer)',
      makerNip: '19920904',
      description: 'Pengajuan kredit investasi komersial yang memerlukan Dual Authorization (Approver 1 & Approver 2).',
      attachments: [
        {
          category: 'Identitas: KTP/KK',
          items: [
            { name: 'KTP & KK Direksi', fileName: 'KTP_KK_Sentosa_9086.pdf', type: 'PDF', size: '1.5 MB', summary: 'NIK: 3173012204810009 • Terverifikasi Dukcapil' }
          ]
        },
        {
          category: 'Agunan Sertifikat: SHM/SHGB',
          items: [
            { name: 'Sertifikat SHGB No. 409', fileName: 'SHGB_409_Sentosa.pdf', type: 'PDF', size: '3.2 MB', summary: 'SHGB No. 409 • Nilai Taksasi Rp 620.000.000' }
          ]
        },
        {
          category: 'Hasil SLIK',
          items: [
            { name: 'Hasil SLIK OJK Debitur', fileName: 'SLIK_Sentosa_9086.pdf', type: 'PDF', size: '1.1 MB', summary: 'Kolektibilitas 1 (Lancar)' }
          ]
        },
        {
          category: 'Memo Pembiayaan',
          items: [
            { name: 'Memo Komite Kredit #9086', fileName: 'Memo_Komite_9086.pdf', type: 'PDF', size: '2.4 MB', summary: 'Wajib Dual Authorization (Four-Eyes)' }
          ]
        }
      ],
      requiredLevel: 4,
      targetFinalLevel: 5,
      dualAuth: true,
      firstApproverId: null,
      firstApproverName: null,
      firstApproverMethod: null,
      firstApproverAt: null,
      stageHistory: [],
      stagingStopped: false,
      isEscalated: false,
      isOverdue: false,
      processedViaWeb: false,
      webDecision: null,
      status: 'pending',
      method: null,
      outboxStatus: 'PENDING',
      createdAt: new Date(now - 2 * 60 * 1000).toISOString(),
      expiresAt: now + 220 * 1000,
      totalDurationSec: 300,
      respondedAt: null,
      rejectReason: null,
      expiredNote: null
    },
    {
      id: 'TRX-9085',
      tenantId: 't1',
      branchId: 'c1',
      source: 'CBS',
      slaPolicy: 'STRICT_EXPIRY',
      moduleCode: 'BACKDATE_TABUNGAN',
      title: 'Koreksi Valuta Setoran Kliring (Self-Maker)',
      customerName: 'PT Sinar Abadi Logistik',
      accountNumber: '101-007-994120',
      amount: 28000000,
      requestedBy: 'Budi Santoso (Supervisor)',
      makerNip: '19900412',
      description: 'Koreksi tanggal valuta setoran kliring nasabah korporasi (diinput oleh NIP 19900412).',
      attachments: [
        {
          category: 'Identitas: KTP/KK',
          items: [
            { name: 'KTP PIC Perusahaan', fileName: 'KTP_PIC_Sinar_Abadi.jpg', type: 'IMAGE', size: '1.1 MB', summary: 'NIK: 3171021809820005 • PIC Keuangan PT Sinar Abadi Logistik' }
          ]
        },
        {
          category: 'Memo Pembiayaan',
          items: [
            { name: 'Berita Acara Koreksi Valuta', fileName: 'BA_Koreksi_9085.pdf', type: 'PDF', size: '950 KB', summary: 'Berita Acara Koreksi Valuta Kliring Cabang Jakarta Pusat' }
          ]
        }
      ],
      requiredLevel: 4,
      dualAuth: false,
      firstApproverName: null,
      isEscalated: false,
      isOverdue: false,
      processedViaWeb: false,
      webDecision: null,
      status: 'pending',
      method: null,
      outboxStatus: 'PENDING',
      createdAt: new Date(now - 3 * 60 * 1000).toISOString(),
      expiresAt: now + 240 * 1000,
      totalDurationSec: 300,
      respondedAt: null,
      rejectReason: null,
      expiredNote: null
    },
    {
      id: 'TRX-9084',
      tenantId: 't2',
      branchId: 'c4',
      source: 'CBS',
      slaPolicy: 'STRICT_EXPIRY',
      moduleCode: 'BACKDATE_TABUNGAN',
      title: 'Back Date Mutasi Tabungan Korporasi',
      customerName: 'PT Medan Agro Lestari',
      accountNumber: '401-002-559120',
      amount: 95000000,
      requestedBy: 'Taufik Hidayat (Head Teller)',
      makerNip: '19910514',
      description: 'Koreksi tanggal valuta setoran kliring H-1 akibat gangguan jaringan komunikasi cabang.',
      attachments: [
        {
          category: 'Memo Pembiayaan',
          items: [
            { name: 'Berita Acara Gangguan IT', fileName: 'Berita_Acara_Gangguan_IT.pdf', type: 'PDF', size: '1.2 MB', summary: 'Laporan Gangguan Jaringan Komunikasi Cabang Medan' }
          ]
        }
      ],
      requiredLevel: 5,
      dualAuth: false,
      firstApproverName: null,
      isEscalated: false,
      isOverdue: false,
      processedViaWeb: false,
      webDecision: null,
      status: 'pending',
      method: null,
      outboxStatus: 'PENDING',
      createdAt: new Date(now - 1 * 60 * 1000).toISOString(),
      expiresAt: now + 210 * 1000,
      totalDurationSec: 300,
      respondedAt: null,
      rejectReason: null,
      expiredNote: null
    },
    {
      id: 'TRX-9079',
      tenantId: 't1',
      branchId: 'c1',
      source: 'CBS',
      slaPolicy: 'STRICT_EXPIRY',
      moduleCode: 'BATAL_TRANSAKSI_TAB',
      title: 'Void Transaksi Setoran Tunai',
      customerName: 'Koperasi Karyawan Sejahtera',
      accountNumber: '101-008-331900',
      amount: 22500000,
      requestedBy: 'Dian Permata (Teller 02)',
      makerNip: '19970311',
      description: 'Pembatalan salah input nominal digit setoran tunai pada slip nasabah.',
      attachments: ['Slip_Koreksi_9079.pdf'],
      requiredLevel: 4,
      dualAuth: false,
      firstApproverName: null,
      isEscalated: false,
      isOverdue: false,
      processedViaWeb: false,
      webDecision: null,
      status: 'approved',
      method: 'BIOMETRIC',
      outboxStatus: 'DELIVERED (flg_otorisasi=1)',
      createdAt: new Date(now - 55 * 60 * 1000).toISOString(),
      expiresAt: now - 50 * 60 * 1000,
      totalDurationSec: 300,
      respondedAt: new Date(now - 52 * 60 * 1000).toISOString(),
      rejectReason: null,
      expiredNote: null
    },
    {
      id: 'TRX-9078',
      tenantId: 't1',
      branchId: 'c3',
      source: 'TOP Operator',
      slaPolicy: 'ESCALATE_AND_PERSIST',
      productBadge: 'Approval Memorandum - Produk Sertifikat (SHM/SHGB)',
      moduleCode: 'WAIVE_PELUNASAN',
      title: 'Waive Diskon Denda Pelunasan Dipercepat',
      customerName: 'UD Sumber Rejeki Bandung',
      accountNumber: '305-003-990112',
      amount: 14500000,
      creditInfo: {
        requestedAmount: 18500000,
        analystRecommendedAmount: 14500000,
        tenorMonths: 24,
        installmentAmount: 4250000,
        analystNote: 'Rekomendasi keringanan denda maksimal Rp 14.500.000 karena debitur melunasi pokok sekaligus sebelum jatuh tempo.'
      },
      requestedBy: 'Fajar Nugroho (AO Remedial)',
      makerNip: '19931201',
      description: 'Permohonan penghapusan denda keterlambatan 100% untuk pelunasan pokok sekaligus.',
      attachments: ['Surat_Permohonan_Debitur.pdf'],
      requiredLevel: 5,
      dualAuth: false,
      firstApproverName: null,
      isEscalated: false,
      isOverdue: false,
      processedViaWeb: false,
      webDecision: null,
      status: 'rejected',
      method: 'SECURITY_PIN',
      outboxStatus: 'REJECTED (flg=2)',
      stagingStopped: true,
      createdAt: new Date(now - 120 * 60 * 1000).toISOString(),
      expiresAt: now - 115 * 60 * 1000,
      totalDurationSec: 300,
      respondedAt: new Date(now - 117 * 60 * 1000).toISOString(),
      rejectReason: 'Dokumen bukti pembayaran pokok belum dilampirkan pada berkas pengajuan.',
      expiredNote: null
    }
  ];
};

const INITIAL_AUDIT_LOGS = [
  {
    id: 'AUD-1001',
    timestamp: new Date(Date.now() - 52 * 60 * 1000).toISOString(),
    nip: '19900412',
    actorName: 'Budi Santoso',
    role: 'SUPERVISOR',
    action: 'APPROVE',
    requestId: 'TRX-9079',
    amount: 22500000,
    device: 'Android Keystore TEE',
    ipAddress: '10.14.20.88',
    note: 'Disetujui via Sidik Jari (flg_otorisasi=1)'
  },
  {
    id: 'AUD-1002',
    timestamp: new Date(Date.now() - 117 * 60 * 1000).toISOString(),
    nip: '19820817',
    actorName: 'Siti Rahmawati',
    role: 'PINCAB',
    action: 'REJECT',
    requestId: 'TRX-9078',
    amount: 14500000,
    device: 'iOS Secure Enclave',
    ipAddress: '10.14.22.41',
    note: 'Ditolak via PIN: Dokumen bukti pembayaran pokok belum dilampirkan.'
  },
  {
    id: 'AUD-1003',
    timestamp: new Date(Date.now() - 6 * 60 * 1000).toISOString(),
    nip: 'SYSTEM',
    actorName: 'SLA Evaluator Service',
    role: 'SYSTEM',
    action: 'ESCALATE',
    requestId: 'TRX-9082',
    amount: 185000000,
    device: 'SaaS Gateway Node-01',
    ipAddress: '172.16.0.10',
    note: 'Eskalasi otomatis SLA terlampaui dari L4 Supervisor ke L5 Pincab'
  }
];

const INITIAL_OUTBOX_LOGS = [
  {
    id: 'OBX-5001',
    tenantId: 't1',
    requestId: 'TRX-9079',
    source: 'CBS',
    endpoint: 'POST /cbs/callback/otorisasi',
    payloadSummary: 'flg_otorisasi=1 • APPROVED • Budi Santoso',
    status: 'SENT',
    attempts: 1,
    maxAttempts: 3,
    httpCode: '200 OK',
    lastError: null,
    updatedAt: new Date(Date.now() - 52 * 60 * 1000).toISOString()
  },
  {
    id: 'OBX-5002',
    tenantId: 't1',
    requestId: 'TRX-9078',
    source: 'TOP Operator',
    endpoint: 'POST /top-op/webhook/decision',
    payloadSummary: 'flg_otorisasi=2 • REJECTED • Siti Rahmawati',
    status: 'SENT',
    attempts: 1,
    maxAttempts: 3,
    httpCode: '200 OK',
    lastError: null,
    updatedAt: new Date(Date.now() - 117 * 60 * 1000).toISOString()
  },
  {
    id: 'OBX-5003',
    tenantId: 't1',
    requestId: 'TRX-9075',
    source: 'CBS',
    endpoint: 'POST /cbs/callback/otorisasi',
    payloadSummary: 'flg_otorisasi=1 • APPROVED • Siti Rahmawati',
    status: 'RETRYING',
    attempts: 2,
    maxAttempts: 3,
    httpCode: '504 Gateway Timeout',
    lastError: 'Koneksi ke CBS Bridge SBY-01 timeout (percobaan ke-2/3)',
    updatedAt: new Date(Date.now() - 2 * 60 * 1000).toISOString()
  },
  {
    id: 'OBX-5004',
    tenantId: 't1',
    requestId: 'TRX-9071',
    source: 'CBS',
    endpoint: 'POST /cbs/callback/otorisasi',
    payloadSummary: 'flg_otorisasi=1 • APPROVED • Budi Santoso',
    status: 'NEEDS_REVIEW',
    attempts: 3,
    maxAttempts: 3,
    httpCode: '503 Service Unavailable',
    lastError: 'Batas retry 3x terlampaui: Host CBS JKT-PST menolak koneksi socket.',
    updatedAt: new Date(Date.now() - 18 * 60 * 1000).toISOString()
  },
  {
    id: 'OBX-5005',
    tenantId: 't1',
    requestId: 'TRX-9068',
    source: 'TOP Operator',
    endpoint: 'POST /top-op/webhook/decision',
    payloadSummary: 'flg_otorisasi=2 • REJECTED • Drs. Bambang Sutrisno',
    status: 'NEEDS_REVIEW',
    attempts: 3,
    maxAttempts: 3,
    httpCode: '500 Internal Server Error',
    lastError: 'Webhook TOP Operator mengembalikan error validasi token sesi.',
    updatedAt: new Date(Date.now() - 34 * 60 * 1000).toISOString()
  }
];

const SIMULATED_CBS_POOL = [
  {
    source: 'CBS',
    slaPolicy: 'STRICT_EXPIRY',
    moduleCode: 'TRANSAKSI_TAB',
    title: 'Penarikan Tunai Overlimit Tabungan',
    customerName: 'PT Karya Mandiri Sejahtera',
    accountNumber: '101-002-661920',
    amount: 42000000,
    requestedBy: 'Dian Permata (Teller 02)',
    makerNip: '19970311',
    description: 'Penarikan tunai kas besar untuk pembayaran vendor proyek cabang.',
    requiredLevel: 4,
    dualAuth: false
  },
  {
    source: 'CBS',
    slaPolicy: 'STRICT_EXPIRY',
    moduleCode: 'TRANSAKSI_DEP_BREAK',
    title: 'Break Deposito Sebelum Jatuh Tempo',
    customerName: 'Ir. Gunawan Wibisono',
    accountNumber: '202-005-881209',
    amount: 275000000,
    requestedBy: 'Ahmad Fauzi (CS Senior)',
    makerNip: '19940219',
    description: 'Pencairan deposito sebelum jatuh tempo karena kebutuhan medis mendesak.',
    requiredLevel: 5,
    dualAuth: false
  },
  {
    source: 'TOP Operator',
    slaPolicy: 'ESCALATE_AND_PERSIST',
    productBadge: 'Approval Memorandum - Produk Sertifikat (SHM/SHGB)',
    moduleCode: 'APPROVAL_MEMORANDUM',
    title: 'Approval Memorandum Komite Kredit',
    customerName: 'PT Logistik Nusantara Jaya',
    accountNumber: '305-019-440192',
    amount: 650000000,
    creditInfo: {
      requestedAmount: 750000000,
      analystRecommendedAmount: 650000000,
      tenorMonths: 48,
      installmentAmount: 18420000,
      analystNote: 'Rekomendasi plafon Rp 650.000.000 (LTV 56,5%) berdasarkan penilaian agunan SHGB dan kontrak angkut aktif.'
    },
    requestedBy: 'Agus Setiawan (Account Officer)',
    makerNip: '19920904',
    description: 'Fasilitas kredit investasi armada distribusi (Wajib Dual Authorization).',
    requiredLevel: 6,
    dualAuth: true,
    attachments: [
      {
        category: 'Identitas: KTP/KK',
        items: [
          { name: 'KTP & KK Direksi Utama', fileName: 'KTP_KK_Logistik.pdf', type: 'PDF', size: '1.5 MB', summary: 'NIK: 3171031405790003 • Direktur Utama PT Logistik Nusantara Jaya • Terverifikasi Dukcapil' }
        ]
      },
      {
        category: 'Agunan Sertifikat: SHM/SHGB',
        items: [
          { name: 'Sertifikat SHGB Gudang Industri', fileName: 'Foto_Agunan_SHGB_Gudang.jpg', type: 'IMAGE', size: '4.5 MB', summary: 'SHGB Kawasan Industri • Nilai Likuidasi Agunan Rp 1.150.000.000' }
        ]
      },
      {
        category: 'Hasil SLIK',
        items: [
          { name: 'Hasil SLIK OJK Debitur', fileName: 'SLIK_Logistik_Nusantara.pdf', type: 'PDF', size: '1.3 MB', summary: 'Kolektibilitas 1 (Lancar) pada seluruh fasilitas perbankan.' }
        ]
      },
      {
        category: 'Memo Pembiayaan',
        items: [
          { name: 'Memorandum Komite Kredit #650', fileName: 'Memo_Komite_Logistik.pdf', type: 'PDF', size: '2.6 MB', summary: 'Rekomendasi Credit Analyst Rp 650.000.000 • Tenor 48 Bulan' }
        ]
      }
    ]
  }
];

// ============================================================================
// MAIN APPLICATION COMPONENT
// ============================================================================
export default function App() {
  // Theme & Offline Resilience State (FR-RES-01 / FR-RES-02)
  const [darkMode, setDarkMode] = useState(false);
  const [isOfflineMode, setIsOfflineMode] = useState(false);

  // Multi-Tenant & Master Data State
  const [tenants, setTenants] = useState(INITIAL_TENANTS);
  const [boundTenantId, setBoundTenantId] = useState(null);
  const [activeTenantId, setActiveTenantId] = useState('t1');
  const [branches] = useState(INITIAL_BRANCHES);
  const [users, setUsers] = useState(INITIAL_USERS);
  const [transactionTypes, setTransactionTypes] = useState(INITIAL_TRANSACTION_TYPES);
  const [limitMatrix, setLimitMatrix] = useState(INITIAL_LIMIT_MATRIX);
  const [eodStatuses] = useState(INITIAL_EOD_STATUS);
  const [monitoringData] = useState(INITIAL_MONITORING_DATA);
  const [auditLogs, setAuditLogs] = useState(INITIAL_AUDIT_LOGS);
  const [outboxLogs, setOutboxLogs] = useState(INITIAL_OUTBOX_LOGS);

  // Delegations & Emergency Overrides (FR-ADM-10, FR-ADM-11)
  const [delegations, setDelegations] = useState([
    {
      id: 'DEL-01',
      fromUserId: 'u3',
      toUserId: 'u4',
      startDate: '2026-11-25',
      endDate: '2026-11-28',
      reason: 'Rapat Kerja Nasional Perbarindo di Bali',
      active: true
    }
  ]);
  const [overrideCodes, setOverrideCodes] = useState([
    {
      id: 'OVR-01',
      branchId: 'c1',
      code: 'OVR-884920',
      reason: 'Gangguan jaringan serat optik cabang Sudirman',
      expiresAt: Date.now() + 3600 * 1000,
      used: false
    }
  ]);

  // Auth & Session State (FR-AUTH-01 to FR-AUTH-06)
  // authStep: 'binding' | 'login' | 'otp' | 'setup_pin' | 'locked' | 'authenticated'
  const [authStep, setAuthStep] = useState('binding');
  const [lockedAccountInfo, setLockedAccountInfo] = useState(null);
  const [companyIdInput, setCompanyIdInput] = useState('');
  const [bindingError, setBindingError] = useState('');

  const [currentUserId, setCurrentUserId] = useState(null);
  const [pendingUser, setPendingUser] = useState(null);
  const [appMode, setAppMode] = useState('approver');
  const [hasPasswordLoggedInThisSession, setHasPasswordLoggedInThisSession] = useState(false);

  // Login Form State
  const [loginIdentifier, setLoginIdentifier] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loginError, setLoginError] = useState('');

  // OTP State
  const [otpDigits, setOtpDigits] = useState(['', '', '', '', '', '']);
  const [otpError, setOtpError] = useState('');
  const [otpAttempts, setOtpAttempts] = useState(0);
  const [otpLockedUntil, setOtpLockedUntil] = useState(null);
  const [otpResendTimer, setOtpResendTimer] = useState(30);
  const otpInputRefs = useRef([]);

  // Mandatory 6-Digit Security PIN Setup State (FR-AUTH-03 / requires_pin_setup)
  const [newPinInput, setNewPinInput] = useState('');
  const [confirmPinInput, setConfirmPinInput] = useState('');
  const [setupPinError, setSetupPinError] = useState('');

  // Fingerprint & 6-Digit Security PIN Verification Modal (FR-APR-06, FR-APR-07)
  const [authVerifyModal, setAuthVerifyModal] = useState({
    open: false,
    mode: 'biometric', // 'biometric' (Sidik Jari) | 'pin' (Security PIN 6-Digit)
    allowFingerprint: true,
    title: '',
    subtitle: '',
    onSuccess: null
  });
  const [pinEntryInput, setPinEntryInput] = useState('');
  const [pinEntryError, setPinEntryError] = useState('');
  const [biometricScanning, setBiometricScanning] = useState(false);

  // Transactions & Real-Time SLA Ticker State
  const [transactions, setTransactions] = useState(createInitialTransactions);
  const [nowMs, setNowMs] = useState(Date.now());

  // Navigation State
  const [activeTab, setActiveTab] = useState('home');
  const [subScreen, setSubScreen] = useState(null);
  const [queueSourceFilter, setQueueSourceFilter] = useState('ALL');
  const [historyFilter, setHistoryFilter] = useState('all');
  const [monitorProductFilter, setMonitorProductFilter] = useState('ALL'); // 'ALL' | 'SERTIFIKAT' | 'UMI'
  const [monitorBranchFilter, setMonitorBranchFilter] = useState('ALL');
  const [selectedTrxId, setSelectedTrxId] = useState(null);
  const [attachmentCategoryTab, setAttachmentCategoryTab] = useState('Identitas: KTP/KK');
  const [previewAttachment, setPreviewAttachment] = useState(null);
  const [rejectModalOpen, setRejectModalOpen] = useState(false);
  const [rejectReasonInput, setRejectReasonInput] = useState('');
  const [rejectReasonError, setRejectReasonError] = useState('');

  // Two-Tier Logout Modal (FR-AUTH-06)
  const [logoutModalOpen, setLogoutModalOpen] = useState(false);

  // Toast Banner
  const [toastBanner, setToastBanner] = useState(null);

  // Derived Objects
  const boundTenant = useMemo(
    () => tenants.find((t) => t.id === boundTenantId) || null,
    [tenants, boundTenantId]
  );

  const activeTenant = useMemo(
    () => tenants.find((t) => t.id === activeTenantId) || boundTenant || tenants[0],
    [tenants, activeTenantId, boundTenant]
  );

  const currentUser = useMemo(
    () => users.find((u) => u.id === currentUserId) || null,
    [users, currentUserId]
  );

  const showToast = (message, type = 'info') => {
    setToastBanner({ id: Date.now(), message, type });
  };

  useEffect(() => {
    if (!toastBanner) return;
    const t = setTimeout(() => setToastBanner(null), 3800);
    return () => clearTimeout(t);
  }, [toastBanner]);

  // Helper: Append Immutable Audit Log (NFR-AUD-01, NFR-AUD-02)
  const appendAuditLog = ({ actor, action, requestId = '-', amount = 0, device = 'Mobile App', note }) => {
    const newEntry = {
      id: `AUD-${Math.floor(1000 + Math.random() * 9000)}`,
      timestamp: new Date().toISOString(),
      nip: actor?.nip || 'SYSTEM',
      actorName: actor?.fullName || 'System Gateway',
      role: actor?.role || 'SYSTEM',
      action,
      requestId,
      amount,
      device,
      ipAddress: '10.14.20.95',
      note
    };
    setAuditLogs((prev) => [newEntry, ...prev]);
  };

  const appendOutboxLog = ({ tenantId, requestId, source, payloadSummary }) => {
    const newObx = {
      id: `OBX-${Math.floor(5000 + Math.random() * 4999)}`,
      tenantId: tenantId || activeTenant.id,
      requestId,
      source,
      endpoint:
        source === 'CBS'
          ? 'POST /cbs/callback/otorisasi'
          : 'POST /top-op/webhook/decision',
      payloadSummary,
      status: 'SENT',
      attempts: 1,
      maxAttempts: 3,
      httpCode: '200 OK',
      lastError: null,
      updatedAt: new Date().toISOString()
    };
    setOutboxLogs((prev) => [newObx, ...prev]);
  };

  // ============================================================================
  // GLOBAL 1-SECOND TICKER: SLA COUNTDOWN (CBS STRICT_EXPIRY vs TOP OP PERSIST)
  // ============================================================================
  useEffect(() => {
    const interval = setInterval(() => {
      const current = Date.now();
      setNowMs(current);

      if (otpLockedUntil && current >= otpLockedUntil) {
        setOtpLockedUntil(null);
        setOtpAttempts(0);
        setOtpError('');
      }

      if (authStep === 'otp') {
        setOtpResendTimer((prev) => (prev > 0 ? prev - 1 : 0));
      }

      setTransactions((prevList) => {
        let changed = false;
        const updated = prevList.map((trx) => {
          const isActiveItem =
            trx.status === 'pending' || trx.status === 'awaiting_second_approver';
          if (isActiveItem && !trx.processedViaWeb && trx.expiresAt <= current) {
            if (trx.source === 'CBS' || trx.slaPolicy === 'STRICT_EXPIRY') {
              changed = true;
              return {
                ...trx,
                status: 'expired',
                outboxStatus: 'EXPIRED (flg=3)',
                expiredNote: 'Waktu tunggu habis, layar Teller dibuka untuk input ulang.',
                respondedAt: new Date(current).toISOString()
              };
            }
            if (!trx.isOverdue) {
              changed = true;
              const nextLevel = Math.min(6, trx.requiredLevel + 1);
              return {
                ...trx,
                requiredLevel: nextLevel,
                isEscalated: true,
                isOverdue: true
              };
            }
          }
          return trx;
        });
        return changed ? updated : prevList;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [authStep, otpLockedUntil]);

  // ============================================================================
  // MODULE 1 HANDLERS: COMPANY BINDING, LOGIN, BRUTE-FORCE & SETUP PIN
  // ============================================================================
  const handleBindCompany = (e) => {
    e.preventDefault();
    setBindingError('');
    const code = companyIdInput.trim().toUpperCase();
    if (!code) {
      setBindingError('Company ID tidak boleh kosong.');
      return;
    }
    const found = tenants.find((t) => t.companyId.toUpperCase() === code);
    if (!found) {
      setBindingError('Company ID tidak dikenali. Periksa kembali kode perusahaan Anda.');
      return;
    }
    setBoundTenantId(found.id);
    setActiveTenantId(found.id);
    setAuthStep('login');
    setLoginError('');
    showToast(`Perangkat terikat ke ${found.shortName}`, 'success');
  };

  const handleUnbindCompany = () => {
    setBoundTenantId(null);
    setCompanyIdInput('');
    setBindingError('');
    setLoginIdentifier('');
    setLoginPassword('');
    setLoginError('');
    setAuthStep('binding');
    showToast('Ikatan Company ID dilepas dari perangkat.', 'info');
  };

  const completeUserSessionEntry = (userObj) => {
    // Validasi requires_pin_setup: Paksa buat Security PIN 6-Digit sebelum masuk Beranda (FR-AUTH-03)
    if (userObj.requires_pin_setup || !userObj.pin || userObj.pin.length !== 6) {
      setPendingUser(userObj);
      setNewPinInput('');
      setConfirmPinInput('');
      setSetupPinError('');
      setAuthStep('setup_pin');
      return;
    }

    setCurrentUserId(userObj.id);
    const defaultTenant = userObj.tenantIds.includes(boundTenantId)
      ? boundTenantId
      : userObj.tenantIds[0];
    setActiveTenantId(defaultTenant);

    // Role-based routing (FR-AUTH-04)
    if (userObj.role === 'ADMIN') {
      setAppMode('admin');
      setActiveTab('admin_dash');
    } else {
      setAppMode('approver');
      setActiveTab('home');
    }
    setSubScreen(null);
    setAuthStep('authenticated');
    showToast(`Selamat datang, ${userObj.fullName}`, 'success');
  };

  const handleLoginSubmit = (e) => {
    e.preventDefault();
    setLoginError('');

    const idInput = loginIdentifier.trim().toLowerCase();
    if (!idInput || !loginPassword) {
      setLoginError('NIP/Username atau password salah.');
      return;
    }

    const candidate = users.find(
      (u) => u.username.toLowerCase() === idInput || u.nip === idInput
    );

    if (!candidate) {
      setLoginError('NIP/Username atau password salah.');
      return;
    }

    if (candidate.status !== 'ACTIVE') {
      setLoginError('Akun Anda berstatus NONAKTIF. Hubungi Administrator.');
      return;
    }

    if (candidate.lockedDevice) {
      setLockedAccountInfo({
        fullName: candidate.fullName,
        nip: candidate.nip,
        username: candidate.username,
        reason:
          candidate.lockReason ||
          'Akun & perangkat terkunci oleh sistem proteksi brute-force.'
      });
      setAuthStep('locked');
      return;
    }

    if (!candidate.tenantIds.includes(boundTenantId)) {
      setLoginError('Akun tidak terdaftar pada Company ID yang terikat di perangkat ini.');
      return;
    }

    // Proteksi Brute-Force Login: 5x gagal berturut-turut mengunci akun & perangkat
    if (candidate.password !== loginPassword) {
      const nextFails = (candidate.failedAttempts || 0) + 1;
      const shouldLock = nextFails >= 5;
      const lockReasonMsg =
        'Gagal login 5 kali berturut-turut (Proteksi Brute-Force Login).';

      setUsers((prev) =>
        prev.map((u) =>
          u.id === candidate.id
            ? {
                ...u,
                failedAttempts: nextFails,
                lockedDevice: shouldLock,
                lockReason: shouldLock ? lockReasonMsg : u.lockReason
              }
            : u
        )
      );

      if (shouldLock) {
        appendAuditLog({
          actor: candidate,
          action: 'ACCOUNT_LOCKED',
          note: `Akun & perangkat dikunci otomatis: ${lockReasonMsg}`
        });
        setLockedAccountInfo({
          fullName: candidate.fullName,
          nip: candidate.nip,
          username: candidate.username,
          reason: lockReasonMsg
        });
        setLoginPassword('');
        setAuthStep('locked');
      } else {
        setLoginError(
          `NIP/Username atau password salah. Sisa percobaan sebelum akun dikunci: ${
            5 - nextFails
          }x.`
        );
      }
      return;
    }

    // Reset failed attempts on valid password
    setUsers((prev) =>
      prev.map((u) => (u.id === candidate.id ? { ...u, failedAttempts: 0 } : u))
    );
    setHasPasswordLoggedInThisSession(true);

    if (candidate.twoFactorEnabled) {
      setPendingUser(candidate);
      setOtpDigits(['', '', '', '', '', '']);
      setOtpError('');
      setOtpAttempts(0);
      setOtpResendTimer(30);
      setAuthStep('otp');
    } else {
      completeUserSessionEntry(candidate);
    }
  };

  const handleOtpChange = (index, val) => {
    if (otpLockedUntil && Date.now() < otpLockedUntil) return;
    const clean = val.replace(/\D/g, '').slice(-1);
    const next = [...otpDigits];
    next[index] = clean;
    setOtpDigits(next);
    setOtpError('');
    if (clean && index < 5) otpInputRefs.current[index + 1]?.focus();
  };

  const handleOtpKeyDown = (index, e) => {
    if (e.key === 'Backspace' && !otpDigits[index] && index > 0) {
      otpInputRefs.current[index - 1]?.focus();
    }
  };

  const handleVerifyOtp = (e) => {
    e?.preventDefault();
    if (otpLockedUntil && Date.now() < otpLockedUntil) return;

    const code = otpDigits.join('');
    if (code.length < 6) {
      setOtpError('Masukkan 6 digit kode OTP.');
      return;
    }

    if (code === '123456' && pendingUser) {
      const userObj = pendingUser;
      setPendingUser(null);
      completeUserSessionEntry(userObj);
    } else {
      const nextAtt = otpAttempts + 1;
      setOtpAttempts(nextAtt);
      setOtpDigits(['', '', '', '', '', '']);
      otpInputRefs.current[0]?.focus();
      if (nextAtt >= 3) {
        setOtpLockedUntil(Date.now() + 30 * 1000);
        setOtpError('3x salah OTP. Sesi dikunci sementara selama 30 detik.');
      } else {
        setOtpError(`Kode OTP salah. Sisa percobaan: ${3 - nextAtt}x.`);
      }
    }
  };

  const handleCompletePinSetup = (e) => {
    e.preventDefault();
    setSetupPinError('');
    if (!/^\d{6}$/.test(newPinInput)) {
      setSetupPinError('Security PIN harus terdiri dari tepat 6 digit angka.');
      return;
    }
    if (newPinInput !== confirmPinInput) {
      setSetupPinError('Konfirmasi Security PIN 6-Digit tidak cocok.');
      return;
    }
    if (!pendingUser) return;

    const updatedUser = {
      ...pendingUser,
      pin: newPinInput,
      requires_pin_setup: false,
      pinFailedAttempts: 0
    };
    setUsers((prev) => prev.map((u) => (u.id === updatedUser.id ? updatedUser : u)));
    setPendingUser(null);
    showToast('Security PIN Transaksi 6-Digit berhasil disimpan.', 'success');
    completeUserSessionEntry(updatedUser);
  };

  // ============================================================================
  // FINGERPRINT & 6-DIGIT SECURITY PIN VERIFICATION GATE
  // ============================================================================
  const openAuthGate = ({
    preferredMode = 'biometric',
    allowFingerprint = true,
    title,
    subtitle,
    onSuccess
  }) => {
    setPinEntryInput('');
    setPinEntryError('');
    setBiometricScanning(false);
    setAuthVerifyModal({
      open: true,
      mode: preferredMode,
      allowFingerprint,
      title,
      subtitle,
      onSuccess
    });
  };

  const handleBiometricTouchSuccess = () => {
    setBiometricScanning(true);
    setTimeout(() => {
      setBiometricScanning(false);
      const cb = authVerifyModal.onSuccess;
      setAuthVerifyModal((prev) => ({ ...prev, open: false }));
      if (cb) cb('FINGERPRINT');
    }, 500);
  };

  const handlePinGateSubmit = (e) => {
    e.preventDefault();
    if (!currentUser) return;
    if (pinEntryInput === currentUser.pin) {
      setUsers((prev) =>
        prev.map((u) =>
          u.id === currentUser.id ? { ...u, pinFailedAttempts: 0 } : u
        )
      );
      const cb = authVerifyModal.onSuccess;
      setAuthVerifyModal((prev) => ({ ...prev, open: false }));
      if (cb) cb('SECURITY_PIN');
    } else {
      const nextPinFails = (currentUser.pinFailedAttempts || 0) + 1;
      // Proteksi Brute-Force Security PIN 6-Digit: 3x salah berturut-turut kunci sesi/akun & hentikan transaksi
      if (nextPinFails >= 3) {
        const lockReasonMsg =
          'Salah input Security PIN 6-Digit 3 kali berturut-turut saat otorisasi transaksi.';

        setUsers((prev) =>
          prev.map((u) =>
            u.id === currentUser.id
              ? {
                  ...u,
                  pinFailedAttempts: nextPinFails,
                  lockedDevice: true,
                  lockReason: lockReasonMsg
                }
              : u
          )
        );
        appendAuditLog({
          actor: currentUser,
          action: 'ACCOUNT_LOCKED',
          requestId: selectedTrxId || '-',
          note: `Sesi & akun dikunci, transaksi dihentikan: ${lockReasonMsg}`
        });

        setAuthVerifyModal((prev) => ({ ...prev, open: false }));
        setSelectedTrxId(null);
        setRejectModalOpen(false);
        setPreviewAttachment(null);
        setLockedAccountInfo({
          fullName: currentUser.fullName,
          nip: currentUser.nip,
          username: currentUser.username,
          reason: lockReasonMsg
        });
        setCurrentUserId(null);
        setAuthStep('locked');
        return;
      }

      setUsers((prev) =>
        prev.map((u) =>
          u.id === currentUser.id ? { ...u, pinFailedAttempts: nextPinFails } : u
        )
      );
      setPinEntryError(
        `Security PIN 6-Digit salah. Sisa percobaan: ${
          3 - nextPinFails
        }x sebelum akun dikunci.`
      );
    }
  };

  // ============================================================================
  // TENANT-SCOPED & SOURCE-FILTERED DATA DERIVATIONS
  // ============================================================================
  const tenantBranches = useMemo(
    () => branches.filter((b) => b.tenantId === activeTenant.id),
    [branches, activeTenant]
  );

  const tenantEodList = useMemo(
    () => eodStatuses.filter((e) => e.tenantId === activeTenant.id),
    [eodStatuses, activeTenant]
  );

  // Sinkronisasi otomatis Dropdown Cabang Monitoring sesuai Hierarki Jabatan (Sub-Bab 6.5 PRD)
  useEffect(() => {
    if (!currentUser || !activeTenant) return;
    const accessibleBranches = branches.filter(
      (b) => b.tenantId === activeTenant.id && currentUser.branchIds.includes(b.id)
    );
    const primaryBranchId = accessibleBranches[0]?.id || tenantBranches[0]?.id || 'c1';

    if (currentUser.level >= 6) {
      setMonitorBranchFilter('ALL');
    } else {
      setMonitorBranchFilter(primaryBranchId);
    }
  }, [currentUser?.id, currentUser?.level, activeTenant?.id]);

  // Sinkronisasi filter antrean Mode Pejabat ketika Admin mematikan saklar CBS / TOP Operator
  useEffect(() => {
    if (!activeTenant) return;
    if (queueSourceFilter === 'CBS' && !activeTenant.isCbsEnabled) {
      setQueueSourceFilter('ALL');
    }
    if (queueSourceFilter === 'TOP Operator' && !activeTenant.isTopOperatorEnabled) {
      setQueueSourceFilter('ALL');
    }
  }, [activeTenant?.isCbsEnabled, activeTenant?.isTopOperatorEnabled, queueSourceFilter]);

  const unclosedEodBranches = useMemo(() => {
    if (!activeTenant?.isCbsEnabled) return [];
    return tenantEodList.filter((e) => e.status !== 'CLOSED');
  }, [activeTenant, tenantEodList]);

  const visibleTransactions = useMemo(() => {
    if (!currentUser || !activeTenant) return [];
    return transactions.filter((t) => {
      if (t.tenantId !== activeTenant.id) return false;
      if (!currentUser.branchIds.includes(t.branchId)) return false;
      if (t.source === 'CBS' && !activeTenant.isCbsEnabled) return false;
      if (t.source === 'TOP Operator' && !activeTenant.isTopOperatorEnabled) return false;
      return true;
    });
  }, [transactions, currentUser, activeTenant]);

  const pendingTransactions = useMemo(() => {
    return visibleTransactions
      .filter(
        (t) =>
          t.status === 'pending' ||
          t.status === 'awaiting_second_approver' ||
          t.status === 'expired'
      )
      .sort((a, b) => {
        const aActive = a.status === 'pending' || a.status === 'awaiting_second_approver';
        const bActive = b.status === 'pending' || b.status === 'awaiting_second_approver';
        if (aActive !== bActive) return aActive ? -1 : 1;
        return a.expiresAt - b.expiresAt;
      });
  }, [visibleTransactions]);

  const completedTransactions = useMemo(() => {
    return visibleTransactions
      .filter((t) => t.status !== 'pending' && t.status !== 'awaiting_second_approver')
      .sort((a, b) => new Date(b.respondedAt || b.createdAt) - new Date(a.respondedAt || a.createdAt));
  }, [visibleTransactions]);

  const stats = useMemo(
    () => ({
      pending: pendingTransactions.filter(
        (t) => t.status === 'pending' || t.status === 'awaiting_second_approver'
      ).length,
      approved: completedTransactions.filter((t) => t.status === 'approved').length,
      rejected: completedTransactions.filter((t) => t.status === 'rejected').length,
      timeout: completedTransactions.filter(
        (t) => t.status === 'timeout' || t.status === 'expired'
      ).length
    }),
    [pendingTransactions, completedTransactions]
  );

  const selectedTransaction = useMemo(
    () => transactions.find((t) => t.id === selectedTrxId) || null,
    [transactions, selectedTrxId]
  );

  const openTransactionDetail = (trxId) => {
    setSelectedTrxId(trxId);
    setAttachmentCategoryTab('Identitas: KTP/KK');
  };

  // Simulasi SLA Habis (00:00) untuk demonstrasi perilaku STRICT_EXPIRY vs ESCALATE_AND_PERSIST
  const handleSimulateSlaBreach = (trx) => {
    const now = Date.now();
    if (trx.source === 'CBS' || trx.slaPolicy === 'STRICT_EXPIRY') {
      setTransactions((prev) =>
        prev.map((t) =>
          t.id === trx.id
            ? {
                ...t,
                expiresAt: now,
                status: 'expired',
                outboxStatus: 'EXPIRED (flg=3)',
                expiredNote: 'Waktu tunggu habis, layar Teller dibuka untuk input ulang.',
                respondedAt: new Date(now).toISOString()
              }
            : t
        )
      );
      showToast(`CBS ${trx.id} berstatus EXPIRED (flg=3). Layar Teller dibuka kembali.`, 'error');
    } else {
      const nextLevel = Math.min(6, trx.requiredLevel + 1);
      setTransactions((prev) =>
        prev.map((t) =>
          t.id === trx.id
            ? {
                ...t,
                expiresAt: now - 1000,
                requiredLevel: nextLevel,
                isEscalated: true,
                isOverdue: true
              }
            : t
        )
      );
      appendAuditLog({
        actor: currentUser,
        action: 'ESCALATE',
        requestId: trx.id,
        amount: trx.amount,
        note: `TOP Operator melewati batas SLA -> Status OVERDUE / ESCALATED ke ${getLevelLabel(nextLevel)}`
      });
      showToast(`TOP Operator ${trx.id} melewati SLA: OVERDUE / ESCALATED (tetap di antrean).`, 'incoming');
    }
  };

  // Simulasi Sinkronisasi Dua Kanal (Backoffice Web TOP Operator -> Mobile Read-Only)
  const handleSimulateWebChannelProcess = (trx, decision) => {
    const now = new Date().toISOString();
    const isApprove = decision === 'APPROVED';
    setTransactions((prev) =>
      prev.map((t) =>
        t.id === trx.id
          ? {
              ...t,
              status: 'web_processed',
              processedViaWeb: true,
              webDecision: decision,
              method: 'BACKOFFICE_WEB',
              outboxStatus: isApprove
                ? 'WEB_APPROVED (flg_otorisasi=1)'
                : 'WEB_REJECTED (flg_otorisasi=2)',
              respondedAt: now
            }
          : t
      )
    );
    appendAuditLog({
      actor: currentUser,
      action: isApprove ? 'APPROVE' : 'REJECT',
      requestId: trx.id,
      amount: trx.amount,
      device: 'TOP Operator Backoffice Web',
      note: `Sinkronisasi Dua Kanal: Sudah ${isApprove ? 'disetujui' : 'ditolak'} melalui Backoffice Web TOP Operator`
    });
    showToast(
      `Sinkronisasi Web: Tiket ${trx.id} telah ${isApprove ? 'disetujui' : 'ditolak'} di Backoffice Web.`,
      'info'
    );
  };

  const getBranchLabel = (branchId) => {
    const b = branches.find((item) => item.id === branchId);
    return b ? `${b.name} (${b.code})` : 'Cabang Umum';
  };

  // ============================================================================
  // SYNC CBS (`POST /cbs/sync`)
  // ============================================================================
  const handleSyncFromCbs = () => {
    if (isOfflineMode) {
      showToast('Gagal sinkronisasi: Perangkat dalam Mode Luring.', 'error');
      return;
    }
    if (!activeTenant?.isCbsEnabled) {
      showToast('Sistem sumber CBS nonaktif pada tenant ini.', 'error');
      return;
    }

    const pool = SIMULATED_CBS_POOL.filter((item) =>
      item.source === 'CBS' ? activeTenant.isCbsEnabled : activeTenant.isTopOperatorEnabled
    );
    const sample = pool[Math.floor(Math.random() * pool.length)];
    const userBranchesForTenant = tenantBranches.filter((b) =>
      currentUser?.branchIds.includes(b.id)
    );
    const chosenBranch =
      userBranchesForTenant[0] || tenantBranches[0] || branches[0];

    const now = Date.now();
    const newTrx = {
      id: `TRX-${Math.floor(1000 + Math.random() * 9000)}`,
      tenantId: activeTenant.id,
      branchId: chosenBranch.id,
      source: sample.source,
      slaPolicy: sample.slaPolicy || (sample.source === 'TOP Operator' ? 'ESCALATE_AND_PERSIST' : 'STRICT_EXPIRY'),
      productBadge: sample.productBadge || null,
      moduleCode: sample.moduleCode,
      title: sample.title,
      customerName: sample.customerName,
      accountNumber: sample.accountNumber,
      amount: sample.amount,
      requestedBy: sample.requestedBy,
      makerNip: sample.makerNip,
      description: sample.description,
      creditInfo: sample.creditInfo || null,
      attachments: sample.attachments || ['Slip_Otorisasi_CBS.pdf'],
      requiredLevel: sample.requiredLevel,
      targetFinalLevel: sample.requiredLevel,
      dualAuth: sample.dualAuth,
      firstApproverId: null,
      firstApproverName: null,
      firstApproverMethod: null,
      firstApproverAt: null,
      stageHistory: [],
      stagingStopped: false,
      isEscalated: false,
      isOverdue: false,
      processedViaWeb: false,
      webDecision: null,
      status: 'pending',
      method: null,
      outboxStatus: 'PENDING',
      createdAt: new Date(now).toISOString(),
      expiresAt: now + 150 * 1000,
      totalDurationSec: 180,
      respondedAt: null,
      rejectReason: null,
      expiredNote: null
    };

    setTransactions((prev) => [newTrx, ...prev]);
    playRingtoneSound(currentUser?.ringtone || 'Chime');
    showToast(`Tarik CBS sukses: 1 permintaan baru (${newTrx.id}) masuk antrean.`, 'incoming');
  };

  // ============================================================================
  // APPROVE WORKFLOW (FLOW 4.2: DUAL AUTH, STAGING & FINAL APPROVAL)
  // ============================================================================
  const handleInitiateApprove = (trx) => {
    if (isOfflineMode) {
      showToast('Mode Luring aktif: Keputusan tidak dapat dikirim.', 'error');
      return;
    }
    if (!currentUser) return;

    if (currentUser.nip === trx.makerNip) {
      showToast(
        'Self-Approval Dilarang: Anda adalah penginput transaksi ini.',
        'error'
      );
      return;
    }

    if (trx.dualAuth && trx.firstApproverId && trx.firstApproverId === currentUser.id) {
      showToast(
        'Four-Eyes Dual Auth: Anda adalah Approver ke-1. Menunggu Pejabat ke-2 yang berbeda.',
        'error'
      );
      return;
    }

    // Autentikasi Persetujuan: Selalu gunakan modal Fingerprint dengan fallback PIN 6-Digit
    openAuthGate({
      preferredMode: 'biometric',
      allowFingerprint: true,
      title: 'Konfirmasi Persetujuan',
      subtitle: `${trx.title} • ${formatRupiahShort(trx.amount)}`,
      onSuccess: (authMethodUsed) => {
        const approverLabel = `${currentUser.fullName} (${getLevelLabel(currentUser.level)})`;
        const nowIso = new Date().toISOString();

        // A. Dual Authorization (Four-Eyes): Baru disetujui 1 pejabat -> Menunggu Approver ke-2
        if (trx.dualAuth && !trx.firstApproverName) {
          setTransactions((prev) =>
            prev.map((t) =>
              t.id === trx.id
                ? {
                    ...t,
                    status: 'awaiting_second_approver',
                    firstApproverId: currentUser.id,
                    firstApproverName: approverLabel,
                    firstApproverMethod: authMethodUsed,
                    firstApproverAt: nowIso,
                    outboxStatus: 'AWAITING_2ND_APPROVER'
                  }
                : t
            )
          );
          appendAuditLog({
            actor: currentUser,
            action: 'APPROVE',
            requestId: trx.id,
            amount: trx.amount,
            note: `Persetujuan Approver ke-1 (${authMethodUsed}) -> Status: Menunggu Approver ke-2`
          });
          setSelectedTrxId(null);
          showToast(
            'Disetujui Approver ke-1. Status berubah menjadi Menunggu Approver ke-2.',
            'info'
          );
          return;
        }

        // B. Persetujuan Berjenjang (Staging): Perlu diteruskan ke level berikutnya (mis. L4 -> L5 atau L5 -> L6)
        const exceedsCurrentUserLimit =
          currentUser.limitPerTrx > 0 && trx.amount > currentUser.limitPerTrx;
        const belowTargetFinalLevel =
          Boolean(trx.targetFinalLevel) && currentUser.level < trx.targetFinalLevel;
        const needsNextStage =
          (exceedsCurrentUserLimit || belowTargetFinalLevel) && currentUser.level < 6;

        if (needsNextStage) {
          const nextLevel = Math.min(
            6,
            Math.max(currentUser.level + 1, (trx.requiredLevel || currentUser.level) + 1)
          );
          setTransactions((prev) =>
            prev.map((t) =>
              t.id === trx.id
                ? {
                    ...t,
                    requiredLevel: nextLevel,
                    isEscalated: true,
                    status: 'pending',
                    stageHistory: [
                      ...(t.stageHistory || []),
                      {
                        level: currentUser.level,
                        approverName: approverLabel,
                        method: authMethodUsed,
                        approvedAt: nowIso
                      }
                    ]
                  }
                : t
            )
          );
          appendAuditLog({
            actor: currentUser,
            action: 'APPROVE',
            requestId: trx.id,
            amount: trx.amount,
            note: `Disetujui pada Stage ${getLevelLabel(currentUser.level)} (${authMethodUsed}) & Diteruskan ke ${getLevelLabel(nextLevel)}`
          });
          setSelectedTrxId(null);
          showToast(
            'Disetujui pada Stage ini & Diteruskan ke Level Berikutnya.',
            'success'
          );
          return;
        }

        // C. Stage Final: Ubah status menjadi APPROVED (flg=1)
        setTransactions((prev) =>
          prev.map((t) =>
            t.id === trx.id
              ? {
                  ...t,
                  status: 'approved',
                  method: authMethodUsed,
                  outboxStatus: 'APPROVED (flg=1)',
                  respondedAt: nowIso,
                  stageHistory: [
                    ...(t.stageHistory || []),
                    {
                      level: currentUser.level,
                      approverName: approverLabel,
                      method: authMethodUsed,
                      approvedAt: nowIso
                    }
                  ]
                }
              : t
          )
        );
        appendAuditLog({
          actor: currentUser,
          action: 'APPROVE',
          requestId: trx.id,
          amount: trx.amount,
          note: `Disetujui Stage Final via ${authMethodUsed} -> APPROVED (flg=1)`
        });
        appendOutboxLog({
          tenantId: trx.tenantId,
          requestId: trx.id,
          source: trx.source,
          payloadSummary: `flg_otorisasi=1 • APPROVED • ${currentUser.fullName}`
        });
        setSelectedTrxId(null);
        showToast('Transaksi APPROVED (flg=1) & write-back terkirim.', 'success');
      }
    });
  };

  // ============================================================================
  // REJECT WORKFLOW (FLOW 4.3: MIN 10 CHARS, PIN ONLY, REJECTED flg=2 & STOP STAGING)
  // ============================================================================
  const handleProceedRejectToPin = (e) => {
    e.preventDefault();
    const cleanReason = rejectReasonInput.trim();
    if (cleanReason.length < 10) {
      setRejectReasonError(
        `Alasan penolakan minimal 10 karakter (saat ini ${cleanReason.length} karakter).`
      );
      return;
    }
    if (!selectedTransaction || !currentUser) return;

    const targetTrx = selectedTransaction;
    setRejectModalOpen(false);

    // Autentikasi Penolakan: Hanya tampilkan input Security PIN 6-Digit (tanpa opsi Fingerprint)
    openAuthGate({
      preferredMode: 'pin',
      allowFingerprint: false,
      title: 'Konfirmasi Security PIN 6-Digit',
      subtitle: 'Masukkan Security PIN 6-Digit untuk mengesahkan penolakan transaksi',
      onSuccess: () => {
        setTransactions((prev) =>
          prev.map((t) =>
            t.id === targetTrx.id
              ? {
                  ...t,
                  status: 'rejected',
                  method: 'SECURITY_PIN',
                  outboxStatus: 'REJECTED (flg=2)',
                  stagingStopped: true,
                  respondedAt: new Date().toISOString(),
                  rejectReason: cleanReason
                }
              : t
          )
        );
        appendAuditLog({
          actor: currentUser,
          action: 'REJECT',
          requestId: targetTrx.id,
          amount: targetTrx.amount,
          note: `REJECTED (flg=2) via Security PIN 6-Digit (Stop Staging): ${cleanReason}`
        });
        appendOutboxLog({
          tenantId: targetTrx.tenantId,
          requestId: targetTrx.id,
          source: targetTrx.source,
          payloadSummary: `flg_otorisasi=2 • REJECTED • ${currentUser.fullName}`
        });
        setSelectedTrxId(null);
        showToast('Transaksi REJECTED (flg=2). Seluruh sisa jenjang dihentikan.', 'error');
      }
    });
  };

  // ============================================================================
  // TWO-TIER LOGOUT HANDLER
  // ============================================================================
  const handleLogoutOption = (unbindCompanyToo) => {
    setLogoutModalOpen(false);
    setCurrentUserId(null);
    setSubScreen(null);
    setLoginPassword('');
    if (unbindCompanyToo) {
      setBoundTenantId(null);
      setCompanyIdInput('');
      setAuthStep('binding');
      showToast('Keluar sesi dan ikatan Company ID dilepas.', 'info');
    } else {
      setAuthStep('login');
      showToast('Berhasil keluar dari sesi akun.', 'info');
    }
  };

  // ============================================================================
  // STYLING TOKENS
  // ============================================================================
  const themeClasses = darkMode
    ? 'bg-slate-950 text-slate-100 border-slate-800'
    : 'bg-slate-50 text-slate-900 border-slate-200';

  const cardSurface = darkMode
    ? 'bg-slate-900 border-slate-800 text-slate-100'
    : 'bg-white border-slate-200/90 text-slate-900';

  const mutedText = darkMode ? 'text-slate-400' : 'text-slate-500';

  return (
    <div
      className={`min-h-screen w-full flex flex-col lg:flex-row items-center justify-center p-0 sm:p-4 lg:p-6 transition-colors duration-300 ${
        darkMode
          ? 'bg-gradient-to-br from-slate-950 via-slate-900 to-indigo-950'
          : 'bg-gradient-to-br from-slate-200 via-blue-50 to-slate-200'
      }`}
    >
      <style>{`
        .no-scrollbar::-webkit-scrollbar {
          display: none;
        }
        .no-scrollbar {
          -ms-overflow-style: none;
          scrollbar-width: none;
        }
      `}</style>

      {/* ========================================================================
          SMARTPHONE DEVICE FRAME (412 x 844)
      ======================================================================== */}
      <div
        className={`relative w-full sm:w-[412px] h-screen sm:h-[844px] sm:max-h-[92vh] sm:rounded-[44px] sm:border-[10px] shadow-2xl overflow-hidden flex flex-col transition-colors duration-300 ${
          darkMode ? 'sm:border-slate-800 bg-slate-950' : 'sm:border-slate-900 bg-slate-50'
        }`}
      >
        {/* Decorative Mobile Status Bar */}
        <div
          className={`hidden sm:flex items-center justify-between px-7 pt-2.5 pb-1.5 text-[11px] font-semibold select-none z-20 ${
            authStep !== 'authenticated'
              ? 'bg-[#0B1F3A] text-white'
              : darkMode
              ? 'bg-slate-950 text-slate-300'
              : 'bg-white text-slate-700'
          }`}
        >
          <span>
            {new Date(nowMs).toLocaleTimeString('id-ID', {
              hour: '2-digit',
              minute: '2-digit'
            })}
          </span>
          <div className="w-24 h-4 bg-black rounded-full mx-auto" />
          <div className="flex items-center gap-1.5">
            <span>{isOfflineMode ? 'OFFLINE' : 'TLS 1.3'}</span>
            <div className="w-5 h-2.5 border border-current rounded-sm p-[1px] flex items-center">
              <div className="w-full h-full bg-current rounded-[1px]" />
            </div>
          </div>
        </div>

        {/* In-App Floating Push Notification Banner */}
        {toastBanner && (
          <div className="absolute top-3 sm:top-10 left-3 right-3 z-50">
            <div
              className={`rounded-2xl px-4 py-3 shadow-xl border flex items-center gap-3 text-xs font-medium ${
                toastBanner.type === 'incoming'
                  ? 'bg-[#0B1F3A] text-white border-amber-400/70'
                  : toastBanner.type === 'success'
                  ? 'bg-emerald-600 text-white border-emerald-400'
                  : toastBanner.type === 'error'
                  ? 'bg-rose-600 text-white border-rose-400'
                  : darkMode
                  ? 'bg-slate-800 text-white border-slate-700'
                  : 'bg-slate-900 text-white border-slate-700'
              }`}
            >
              <Bell className="w-4 h-4 shrink-0 text-amber-400" />
              <span className="flex-1 leading-snug">{toastBanner.message}</span>
              <button
                type="button"
                onClick={() => setToastBanner(null)}
                className="opacity-75 hover:opacity-100"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* ======================================================================
            MAIN VIEWPORT CONTAINER
        ====================================================================== */}
        <div className={`flex-1 flex flex-col overflow-hidden ${themeClasses}`}>
          {/* --------------------------------------------------------------------
              STEP 0 (FR-AUTH-01): COMPANY BINDING SCREEN
          -------------------------------------------------------------------- */}
          {authStep === 'binding' && (
            <div className="flex-1 flex flex-col overflow-y-auto no-scrollbar relative">
              <div className="relative overflow-hidden bg-gradient-to-br from-[#07152B] via-[#0D274D] to-[#143D75] text-white px-6 pt-9 pb-12 rounded-b-[36px] shadow-[0_12px_32px_-8px_rgba(11,31,58,0.45)] text-center shrink-0">
                <div className="pointer-events-none absolute -top-16 -right-16 w-48 h-48 rounded-full bg-blue-400/20 blur-2xl" />
                <div className="pointer-events-none absolute -bottom-20 -left-14 w-44 h-44 rounded-full bg-sky-300/15 blur-2xl" />
                <div
                  className="pointer-events-none absolute inset-0 opacity-[0.07]"
                  style={{
                    backgroundImage:
                      'radial-gradient(circle at 1px 1px, rgba(255,255,255,0.85) 1px, transparent 0)',
                    backgroundSize: '18px 18px'
                  }}
                />

                <div className="relative z-10">
                  <div className="mx-auto mb-4 inline-block">
                    <TopBrandLogo className="w-[74px] h-[74px]" />
                  </div>
                  <h1 className="text-[22px] font-extrabold tracking-tight bg-gradient-to-r from-white via-blue-50 to-sky-200 bg-clip-text text-transparent">
                    TOP Authorization
                  </h1>
                  <p className="text-xs text-blue-200/90 mt-1 font-medium">
                    Aktivasi Perangkat & Registrasi
                  </p>
                </div>
              </div>

              <div className="px-5 -mt-6 pb-6 flex-1 flex flex-col justify-between relative z-20">
                <form
                  onSubmit={handleBindCompany}
                  className={`p-5 rounded-3xl border shadow-lg space-y-4 backdrop-blur-md ${
                    darkMode
                      ? 'bg-slate-900/95 border-slate-800 shadow-black/40'
                      : 'bg-white border-slate-200/80 shadow-slate-900/5'
                  }`}
                >
                  <div className="flex items-start gap-2.5">
                    <div className="w-8 h-8 rounded-xl bg-blue-500/10 text-blue-600 dark:text-sky-400 flex items-center justify-center shrink-0 mt-0.5">
                      <Building2 className="w-4 h-4" />
                    </div>
                    <div>
                      <h2 className="text-xs font-bold">Identifikasi Institusi</h2>
                      <p className={`text-[11px] leading-relaxed mt-0.5 ${mutedText}`}>
                        Masukkan <strong>Company ID</strong> bank mitra untuk mengikat
                        perangkat ini secara aman.
                      </p>
                    </div>
                  </div>

                  {bindingError && (
                    <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-600 dark:text-rose-400 text-xs flex items-start gap-2">
                      <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                      <span>{bindingError}</span>
                    </div>
                  )}

                  <div>
                    <label className="block text-[11px] font-bold uppercase tracking-wider mb-1.5 opacity-75">
                      Company ID Institusi
                    </label>
                    <div className="relative">
                      <Building2 className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                      <input
                        type="text"
                        value={companyIdInput}
                        onChange={(e) => setCompanyIdInput(e.target.value)}
                        placeholder="Contoh: BPR-PRIMA"
                        className={`w-full pl-10 pr-3.5 py-3 rounded-xl border text-sm font-mono font-bold tracking-wider uppercase outline-none transition ${
                          darkMode
                            ? 'bg-slate-950 border-slate-700 focus:border-sky-400 focus:ring-2 focus:ring-sky-400/20 text-white'
                            : 'bg-slate-50/70 border-slate-300 focus:bg-white focus:border-[#155EC9] focus:ring-2 focus:ring-blue-500/15 text-slate-900'
                        }`}
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="w-full py-3.5 rounded-xl bg-gradient-to-r from-[#0B1F3A] via-[#123666] to-[#1956B3] hover:brightness-110 active:scale-[0.99] text-white font-bold text-sm shadow-lg shadow-blue-950/25 transition flex items-center justify-center gap-2"
                  >
                    <ShieldCheck className="w-4 h-4 text-sky-300" />
                    <span>Hubungkan Perangkat</span>
                  </button>
                </form>

                <div
                  className={`mt-4 p-4 rounded-2xl border text-xs ${
                    darkMode
                      ? 'bg-slate-900/80 border-slate-800/90'
                      : 'bg-white/85 border-slate-200/80 shadow-sm'
                  }`}
                >
                  <div className="font-bold text-[10px] uppercase tracking-wider text-blue-600 dark:text-sky-400 mb-2.5 flex items-center justify-between">
                    <span>Institusi Terdaftar</span>
                    <span className="text-[9px] font-medium opacity-70">Tap untuk pilih</span>
                  </div>
                  <div className="space-y-2">
                    {tenants.map((t) => {
                      const isSelected = companyIdInput.toUpperCase() === t.companyId;
                      return (
                        <button
                          key={t.id}
                          type="button"
                          onClick={() => {
                            setCompanyIdInput(t.companyId);
                            setBindingError('');
                          }}
                          className={`w-full p-2.5 rounded-xl border text-left flex items-center justify-between transition ${
                            isSelected
                              ? darkMode
                                ? 'bg-sky-500/15 border-sky-400/70'
                                : 'bg-blue-50/90 border-blue-500/60 shadow-xs'
                              : darkMode
                              ? 'bg-slate-950/70 border-slate-800 hover:border-slate-700'
                              : 'bg-slate-50/70 border-slate-200/80 hover:border-blue-300'
                          }`}
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-[#0D274D] to-[#1956B3] text-white text-[10px] font-extrabold flex items-center justify-center shrink-0">
                              {t.shortName.slice(4, 6).toUpperCase()}
                            </div>
                            <div className="min-w-0">
                              <div className="font-bold text-xs truncate">{t.shortName}</div>
                              <div className={`text-[10px] truncate ${mutedText}`}>{t.name}</div>
                            </div>
                          </div>
                          <span className="font-mono text-[10px] font-bold px-2 py-1 rounded-lg bg-blue-600/10 text-blue-700 dark:bg-sky-400/15 dark:text-sky-300 shrink-0 ml-2">
                            {t.companyId}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* --------------------------------------------------------------------
              STEP 1 (FR-AUTH-02): LOGIN SCREEN (BOUND TO TENANT)
          -------------------------------------------------------------------- */}
          {authStep === 'login' && boundTenant && (
            <div className="flex-1 flex flex-col overflow-y-auto no-scrollbar relative">
              <div className="relative overflow-hidden bg-gradient-to-br from-[#07152B] via-[#0D274D] to-[#143D75] text-white px-6 pt-6 pb-11 rounded-b-[36px] shadow-[0_12px_32px_-8px_rgba(11,31,58,0.45)] text-center shrink-0">
                <div className="pointer-events-none absolute -top-16 -left-16 w-44 h-44 rounded-full bg-sky-400/20 blur-2xl" />
                <div className="pointer-events-none absolute -bottom-16 -right-12 w-44 h-44 rounded-full bg-blue-500/20 blur-2xl" />

                <div className="relative z-10">
                  <div className="flex items-center justify-between mb-4">
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/10 backdrop-blur-md border border-white/15 text-[10px] font-mono font-bold text-sky-200">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                      {boundTenant.companyId}
                    </span>
                    <button
                      type="button"
                      onClick={handleUnbindCompany}
                      className="px-2.5 py-1 rounded-full bg-white/5 hover:bg-white/15 border border-white/10 text-[10px] font-semibold text-blue-200 hover:text-white transition"
                    >
                      Ganti Institusi
                    </button>
                  </div>

                  <div className="mx-auto mb-3 inline-block">
                    <TopBrandLogo className="w-[66px] h-[66px]" />
                  </div>
                  <h1 className="text-xl font-extrabold tracking-tight text-white">
                    TOP Authorization
                  </h1>
                  <p className="text-xs text-sky-200/90 mt-0.5 font-medium">
                    {boundTenant.name}
                  </p>
                </div>
              </div>

              <div className="px-5 -mt-6 pb-5 flex-1 flex flex-col justify-between relative z-20">
                <form
                  onSubmit={handleLoginSubmit}
                  className={`p-5 rounded-3xl border shadow-lg space-y-3.5 backdrop-blur-md ${
                    darkMode
                      ? 'bg-slate-900/95 border-slate-800 shadow-black/40'
                      : 'bg-white border-slate-200/80 shadow-slate-900/5'
                  }`}
                >
                  <div className="pb-1">
                    <h2 className="text-sm font-bold">Masuk ke Akun Otorisasi</h2>
                    <p className={`text-[11px] ${mutedText}`}>
                      Gunakan kredensial NIP atau username pejabat terdaftar
                    </p>
                  </div>

                  {loginError && (
                    <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-600 dark:text-rose-400 text-xs flex items-start gap-2">
                      <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                      <span>{loginError}</span>
                    </div>
                  )}

                  <div>
                    <label className="block text-[11px] font-bold uppercase tracking-wider mb-1 opacity-75">
                      NIP atau Username
                    </label>
                    <div className="relative">
                      <Users className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                      <input
                        type="text"
                        value={loginIdentifier}
                        onChange={(e) => setLoginIdentifier(e.target.value)}
                        placeholder="Masukkan NIP atau username"
                        className={`w-full pl-10 pr-3.5 py-2.5 rounded-xl border text-sm outline-none transition ${
                          darkMode
                            ? 'bg-slate-950 border-slate-700 focus:border-sky-400 focus:ring-2 focus:ring-sky-400/20 text-white'
                            : 'bg-slate-50/70 border-slate-300 focus:bg-white focus:border-[#155EC9] focus:ring-2 focus:ring-blue-500/15 text-slate-900'
                        }`}
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold uppercase tracking-wider mb-1 opacity-75">
                      Password
                    </label>
                    <div className="relative">
                      <Lock className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                      <input
                        type={showPassword ? 'text' : 'password'}
                        value={loginPassword}
                        onChange={(e) => setLoginPassword(e.target.value)}
                        placeholder="Masukkan password"
                        className={`w-full pl-10 pr-11 py-2.5 rounded-xl border text-sm outline-none transition ${
                          darkMode
                            ? 'bg-slate-950 border-slate-700 focus:border-sky-400 focus:ring-2 focus:ring-sky-400/20 text-white'
                            : 'bg-slate-50/70 border-slate-300 focus:bg-white focus:border-[#155EC9] focus:ring-2 focus:ring-blue-500/15 text-slate-900'
                        }`}
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                      >
                        {showPassword ? (
                          <EyeOff className="w-4 h-4" />
                        ) : (
                          <Eye className="w-4 h-4" />
                        )}
                      </button>
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="w-full py-3 rounded-xl bg-gradient-to-r from-[#0B1F3A] via-[#123666] to-[#1956B3] hover:brightness-110 active:scale-[0.99] text-white font-bold text-sm shadow-lg shadow-blue-950/25 transition flex items-center justify-center gap-2 mt-1"
                  >
                    <Lock className="w-4 h-4 text-sky-300" />
                    <span>Masuk</span>
                  </button>

                  {hasPasswordLoggedInThisSession && (
                    <button
                      type="button"
                      onClick={() => {
                        const candidate =
                          users.find(
                            (u) => u.tenantIds.includes(boundTenantId) && !u.lockedDevice
                          ) || users[0];
                        openAuthGate({
                          preferredMode: 'biometric',
                          title: 'Login Sidik Jari Cepat',
                          subtitle: `Masuk kembali sebagai ${candidate.fullName}`,
                          onSuccess: () => completeUserSessionEntry(candidate)
                        });
                      }}
                      className={`w-full py-2.5 rounded-xl border text-xs font-bold flex items-center justify-center gap-2 transition ${
                        darkMode
                          ? 'border-slate-700 bg-slate-950 text-sky-400 hover:border-sky-500/50'
                          : 'border-blue-200 bg-blue-50/60 text-[#0B1F3A] hover:bg-blue-100/70'
                      }`}
                    >
                      <Fingerprint className="w-4 h-4 text-blue-600 dark:text-sky-400" />
                      <span>Login Cepat dengan Sidik Jari</span>
                    </button>
                  )}
                </form>

                {/* Role Persona Testing Helper */}
                <div
                  className={`mt-3.5 p-3 rounded-2xl border text-[11px] ${
                    darkMode
                      ? 'bg-slate-900/85 border-slate-800'
                      : 'bg-white/85 border-slate-200/80 shadow-xs'
                  }`}
                >
                  <div className="font-bold text-[10px] uppercase tracking-wider text-blue-600 dark:text-sky-400 mb-2 flex items-center gap-1">
                    <Sparkles className="w-3 h-3" /> Persona Pengujian PRD
                  </div>
                  <div className="grid grid-cols-2 gap-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        setLoginIdentifier('admin');
                        setLoginPassword('admin123');
                        setLoginError('');
                      }}
                      className={`p-2 rounded-xl border text-left transition ${
                        darkMode
                          ? 'bg-slate-950/70 border-slate-800 hover:border-sky-400/50'
                          : 'bg-slate-50/80 border-slate-200 hover:border-blue-400'
                      }`}
                    >
                      <div className="font-bold text-[11px]">Admin Konsol</div>
                      <div className="text-[10px] opacity-70 font-mono">admin / admin123</div>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setLoginIdentifier('budi');
                        setLoginPassword('budi123');
                        setLoginError('');
                      }}
                      className={`p-2 rounded-xl border text-left transition ${
                        darkMode
                          ? 'bg-slate-950/70 border-slate-800 hover:border-sky-400/50'
                          : 'bg-slate-50/80 border-slate-200 hover:border-blue-400'
                      }`}
                    >
                      <div className="font-bold text-[11px]">L4 Supervisor</div>
                      <div className="text-[10px] opacity-70 font-mono">budi / budi123</div>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setLoginIdentifier('pincab');
                        setLoginPassword('pincab123');
                        setLoginError('');
                      }}
                      className={`p-2 rounded-xl border text-left transition ${
                        darkMode
                          ? 'bg-slate-950/70 border-slate-800 hover:border-sky-400/50'
                          : 'bg-slate-50/80 border-slate-200 hover:border-blue-400'
                      }`}
                    >
                      <div className="font-bold text-[11px]">L5 Pincab (2FA)</div>
                      <div className="text-[10px] opacity-70 font-mono">pincab / pincab123</div>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setLoginIdentifier('rina');
                        setLoginPassword('rina123');
                        setLoginError('');
                      }}
                      className={`p-2 rounded-xl border text-left transition ${
                        darkMode
                          ? 'bg-slate-950/70 border-slate-800 hover:border-amber-400/60'
                          : 'bg-amber-50/70 border-amber-200 hover:border-amber-400'
                      }`}
                    >
                      <div className="font-bold text-[11px] text-amber-700 dark:text-amber-400">
                        User Baru (Setup PIN)
                      </div>
                      <div className="text-[10px] opacity-75 font-mono">rina / rina123</div>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* --------------------------------------------------------------------
              STEP 2: OTP VERIFICATION SCREEN (2FA)
          -------------------------------------------------------------------- */}
          {authStep === 'otp' && (
            <div className="flex-1 flex flex-col overflow-y-auto no-scrollbar">
              <div className="bg-[#0B1F3A] text-white px-6 pt-8 pb-8 rounded-b-[28px] text-center">
                <div className="w-14 h-14 mx-auto mb-3 rounded-2xl bg-amber-400/15 border border-amber-400/40 flex items-center justify-center">
                  <KeyRound className="w-7 h-7 text-amber-400" />
                </div>
                <h2 className="text-lg font-bold">Verifikasi OTP (2FA)</h2>
                <p className="text-xs text-blue-200 mt-1">
                  Autentikasi Dua Faktor Perangkat
                </p>
              </div>

              <form onSubmit={handleVerifyOtp} className="p-6 flex-1 flex flex-col justify-between">
                <div className="space-y-5">
                  <div
                    className={`p-3.5 rounded-2xl border text-xs leading-relaxed ${
                      darkMode
                        ? 'bg-slate-900 border-slate-800 text-slate-300'
                        : 'bg-amber-50 border-amber-200 text-slate-700'
                    }`}
                  >
                    Kode OTP 6 digit telah dikirim melalui SMS/Email ke nomor terdaftar.
                    <div className="mt-1 font-mono font-bold text-amber-600 dark:text-amber-400">
                      Kode OTP Simulasi: 123456
                    </div>
                  </div>

                  {otpError && (
                    <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-600 dark:text-rose-400 text-xs flex items-start gap-2">
                      <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                      <span>{otpError}</span>
                    </div>
                  )}

                  <div className="flex justify-between gap-2">
                    {otpDigits.map((digit, idx) => (
                      <input
                        key={idx}
                        ref={(el) => (otpInputRefs.current[idx] = el)}
                        type="text"
                        inputMode="numeric"
                        maxLength={1}
                        disabled={Boolean(otpLockedUntil && nowMs < otpLockedUntil)}
                        value={digit}
                        onChange={(e) => handleOtpChange(idx, e.target.value)}
                        onKeyDown={(e) => handleOtpKeyDown(idx, e)}
                        className={`w-11 h-12 text-center text-lg font-bold rounded-xl border outline-none transition ${
                          darkMode
                            ? 'bg-slate-900 border-slate-700 focus:border-amber-400 text-white'
                            : 'bg-white border-slate-300 focus:border-[#0B1F3A] text-slate-900'
                        }`}
                      />
                    ))}
                  </div>

                  <button
                    type="submit"
                    disabled={Boolean(otpLockedUntil && nowMs < otpLockedUntil)}
                    className="w-full py-3.5 rounded-xl bg-[#0B1F3A] hover:bg-[#132f54] disabled:opacity-50 text-white font-semibold text-sm shadow-md transition"
                  >
                    Verifikasi OTP
                  </button>

                  <div className="text-center">
                    <button
                      type="button"
                      onClick={() => {
                        if (otpResendTimer === 0) {
                          setOtpResendTimer(30);
                          showToast('Kode OTP baru (123456) dikirim.', 'info');
                        }
                      }}
                      disabled={otpResendTimer > 0}
                      className={`text-xs font-semibold ${
                        otpResendTimer > 0
                          ? 'text-slate-400'
                          : 'text-amber-600 dark:text-amber-400 hover:underline'
                      }`}
                    >
                      {otpResendTimer > 0
                        ? `Kirim Ulang OTP (${otpResendTimer}d)`
                        : 'Kirim Ulang OTP'}
                    </button>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setAuthStep('login');
                    setPendingUser(null);
                  }}
                  className={`w-full py-3 rounded-xl border text-xs font-semibold flex items-center justify-center gap-1.5 ${
                    darkMode
                      ? 'border-slate-800 text-slate-300'
                      : 'border-slate-300 text-slate-600'
                  }`}
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>Kembali ke Login</span>
                </button>
              </form>
            </div>
          )}

          {/* --------------------------------------------------------------------
              STEP 3 (FR-AUTH-03): MANDATORY 6-DIGIT SECURITY PIN SETUP
          -------------------------------------------------------------------- */}
          {authStep === 'setup_pin' && pendingUser && (
            <div className="flex-1 flex flex-col overflow-y-auto no-scrollbar">
              <div className="bg-gradient-to-br from-[#07152B] via-[#0D274D] to-[#143D75] text-white px-6 pt-8 pb-8 rounded-b-[28px] text-center">
                <div className="w-14 h-14 mx-auto mb-3 rounded-2xl bg-amber-400/15 border border-amber-400/40 flex items-center justify-center">
                  <Lock className="w-7 h-7 text-amber-400" />
                </div>
                <h2 className="text-lg font-bold">Buat PIN Transaksi 6-Digit Baru</h2>
                <p className="text-xs text-blue-200 mt-1">
                  Wajib diselesaikan sebelum mengakses Beranda & Otorisasi
                </p>
              </div>

              <form onSubmit={handleCompletePinSetup} className="p-6 space-y-4">
                <div
                  className={`p-3.5 rounded-2xl border text-xs leading-relaxed ${
                    darkMode
                      ? 'bg-slate-900 border-slate-800 text-slate-300'
                      : 'bg-blue-50 border-blue-200 text-slate-700'
                  }`}
                >
                  Halo <strong>{pendingUser.fullName}</strong> (<code>requires_pin_setup</code>{' '}
                  aktif). Anda adalah pengguna baru atau PIN Anda baru saja di-reset oleh
                  Administrator. Buat <strong>Security PIN 6-Digit</strong> baru dan konfirmasi
                  untuk melanjutkan ke Beranda.
                </div>

                {setupPinError && (
                  <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-600 dark:text-rose-400 text-xs flex items-start gap-2">
                    <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>{setupPinError}</span>
                  </div>
                )}

                <div>
                  <label className="block text-xs font-semibold mb-1">
                    PIN Transaksi 6-Digit Baru
                  </label>
                  <input
                    type="password"
                    inputMode="numeric"
                    maxLength={6}
                    value={newPinInput}
                    onChange={(e) => setNewPinInput(e.target.value.replace(/\D/g, ''))}
                    placeholder="••••••"
                    className={`w-full px-4 py-3 rounded-xl border text-center tracking-[0.5em] text-lg font-bold outline-none ${
                      darkMode
                        ? 'bg-slate-900 border-slate-700 text-white'
                        : 'bg-white border-slate-300 text-slate-900'
                    }`}
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold mb-1">
                    Konfirmasi PIN Transaksi 6-Digit
                  </label>
                  <input
                    type="password"
                    inputMode="numeric"
                    maxLength={6}
                    value={confirmPinInput}
                    onChange={(e) => setConfirmPinInput(e.target.value.replace(/\D/g, ''))}
                    placeholder="••••••"
                    className={`w-full px-4 py-3 rounded-xl border text-center tracking-[0.5em] text-lg font-bold outline-none ${
                      darkMode
                        ? 'bg-slate-900 border-slate-700 text-white'
                        : 'bg-white border-slate-300 text-slate-900'
                    }`}
                  />
                </div>

                <button
                  type="submit"
                  className="w-full py-3.5 rounded-xl bg-gradient-to-r from-[#0B1F3A] to-[#1956B3] text-white font-bold text-sm shadow-md"
                >
                  Simpan PIN & Masuk Beranda
                </button>
              </form>
            </div>
          )}

          {/* --------------------------------------------------------------------
              STEP 3B: ACCOUNT & DEVICE LOCKED WARNING SCREEN (BRUTE-FORCE)
          -------------------------------------------------------------------- */}
          {authStep === 'locked' && (
            <div className="flex-1 flex flex-col overflow-y-auto no-scrollbar">
              <div className="bg-gradient-to-br from-rose-950 via-rose-800 to-rose-700 text-white px-6 pt-10 pb-10 rounded-b-[32px] text-center shadow-lg">
                <div className="w-16 h-16 mx-auto mb-3.5 rounded-2xl bg-white/15 border border-white/25 flex items-center justify-center">
                  <ShieldAlert className="w-9 h-9 text-amber-300" />
                </div>
                <span className="px-2.5 py-0.5 rounded-full bg-black/25 text-[10px] font-mono font-bold tracking-wider uppercase text-rose-100">
                  Account & Device Locked
                </span>
                <h2 className="text-xl font-extrabold mt-2">Akun & Perangkat Terkunci</h2>
                <p className="text-xs text-rose-100/90 mt-1">
                  Proteksi Keamanan Brute-Force Aktif
                </p>
              </div>

              <div className="p-6 flex-1 flex flex-col justify-between space-y-5">
                <div className="space-y-3.5">
                  <div
                    className={`p-4 rounded-2xl border space-y-2 text-xs ${
                      darkMode
                        ? 'bg-rose-950/30 border-rose-800/70 text-rose-200'
                        : 'bg-rose-50 border-rose-200 text-rose-950'
                    }`}
                  >
                    <div className="font-bold text-rose-600 dark:text-rose-400 uppercase text-[10px] tracking-wider">
                      Penyebab Penguncian
                    </div>
                    <p className="font-semibold leading-relaxed">
                      {lockedAccountInfo?.reason ||
                        'Terdeteksi percobaan otentikasi gagal melebihi batas keamanan.'}
                    </p>
                    {lockedAccountInfo && (
                      <div className="pt-2 border-t border-rose-500/20 text-[11px] opacity-85">
                        Akun: <strong>{lockedAccountInfo.fullName}</strong> (NIP:{' '}
                        {lockedAccountInfo.nip} / @{lockedAccountInfo.username})
                      </div>
                    )}
                  </div>

                  <div
                    className={`p-4 rounded-2xl border text-xs leading-relaxed space-y-1.5 ${
                      darkMode
                        ? 'bg-slate-900 border-slate-800 text-slate-300'
                        : 'bg-white border-slate-200 text-slate-700'
                    }`}
                  >
                    <div className="font-bold text-[#0B1F3A] dark:text-sky-400">
                      Tindakan yang Diperlukan
                    </div>
                    <p>
                      Seluruh proses sesi dan otorisasi transaksi telah dihentikan demi keamanan
                      institusi. Silakan hubungi <strong>Administrator Sistem</strong> untuk
                      melakukan verifikasi identitas dan membuka kunci akun/perangkat Anda.
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setLockedAccountInfo(null);
                    setLoginPassword('');
                    setLoginError('');
                    setAuthStep('login');
                  }}
                  className="w-full py-3.5 rounded-xl bg-[#0B1F3A] hover:bg-[#132f54] text-white font-bold text-sm shadow-md flex items-center justify-center gap-2 transition"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>Kembali ke Layar Login</span>
                </button>
              </div>
            </div>
          )}

          {/* --------------------------------------------------------------------
              STEP 4: AUTHENTICATED APPLICATION SHELL
          -------------------------------------------------------------------- */}
          {authStep === 'authenticated' && currentUser && (
            <>
              {isOfflineMode && (
                <div className="bg-amber-600 text-white px-4 py-2 text-[11px] font-semibold flex items-center justify-between shrink-0">
                  <div className="flex items-center gap-1.5">
                    <WifiOff className="w-3.5 h-3.5 shrink-0" />
                    <span>Mode Luring (Cache Lokal) — Tombol otorisasi dinonaktifkan</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setIsOfflineMode(false)}
                    className="underline font-bold ml-2"
                  >
                    Sambungkan
                  </button>
                </div>
              )}

              {subScreen === 'profile' ? (
                <ProfileScreen
                  user={currentUser}
                  activeTenant={activeTenant}
                  branches={branches}
                  darkMode={darkMode}
                  setDarkMode={setDarkMode}
                  appMode={appMode}
                  onSwitchMode={(nextMode) => {
                    setAppMode(nextMode);
                    setActiveTab(nextMode === 'admin' ? 'admin_dash' : 'home');
                    setSubScreen(null);
                  }}
                  onBack={() => setSubScreen(null)}
                  onUpdateUser={(updates) => {
                    setUsers((prev) =>
                      prev.map((u) => (u.id === currentUser.id ? { ...u, ...updates } : u))
                    );
                    showToast('Pengaturan profil & keamanan tersimpan.', 'success');
                  }}
                  onRequestLogout={() => setLogoutModalOpen(true)}
                />
              ) : subScreen === 'admin_governance' && currentUser.role === 'ADMIN' ? (
                <GovernanceAndLimitsScreen
                  limitMatrix={limitMatrix}
                  setLimitMatrix={setLimitMatrix}
                  delegations={delegations}
                  setDelegations={setDelegations}
                  overrideCodes={overrideCodes}
                  setOverrideCodes={setOverrideCodes}
                  users={users}
                  branches={tenantBranches}
                  darkMode={darkMode}
                  onBack={() => setSubScreen(null)}
                  showToast={showToast}
                  onAudit={(action, note) =>
                    appendAuditLog({
                      actor: currentUser,
                      action,
                      note
                    })
                  }
                />
              ) : (
                <>
                  {/* TOPBAR HEADER */}
                  <div
                    className={`px-4 pt-3.5 pb-3 shrink-0 transition-colors ${
                      darkMode
                        ? 'bg-slate-950/90 border-b border-slate-800/60'
                        : 'bg-white/90 border-b border-slate-200/60 backdrop-blur-md'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <h1 className="text-[15px] font-extrabold tracking-tight whitespace-nowrap">
                            {appMode === 'admin'
                              ? 'Konsol Admin'
                              : `Halo, ${currentUser.fullName.split(' ')[0]}`}
                          </h1>
                          <span className="px-1.5 py-0.5 rounded-md text-[9px] font-bold tracking-wide bg-blue-600/10 text-blue-700 dark:bg-sky-400/15 dark:text-sky-300 shrink-0">
                            {getLevelLabel(currentUser.level)}
                          </span>
                        </div>

                        {currentUser.tenantIds.length > 1 ? (
                          <div className="flex items-center gap-1 mt-0.5">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0" />
                            <select
                              value={activeTenant.id}
                              onChange={(e) => {
                                setActiveTenantId(e.target.value);
                                showToast('Berpindah entitas bank mitra (User Federation).', 'info');
                              }}
                              className={`text-[11px] font-medium bg-transparent outline-none cursor-pointer truncate ${
                                darkMode ? 'text-slate-400 hover:text-slate-200' : 'text-slate-500 hover:text-slate-800'
                              }`}
                            >
                              {currentUser.tenantIds.map((tid) => {
                                const tObj = tenants.find((item) => item.id === tid);
                                return tObj ? (
                                  <option
                                    key={tObj.id}
                                    value={tObj.id}
                                    className="text-slate-900"
                                  >
                                    {tObj.shortName} • {tObj.companyId}
                                  </option>
                                ) : null;
                              })}
                            </select>
                          </div>
                        ) : (
                          <div className="flex items-center gap-1.5 mt-0.5">
                            <span
                              className={`w-1.5 h-1.5 rounded-full shrink-0 ${
                                isOfflineMode ? 'bg-amber-500' : 'bg-emerald-500'
                              }`}
                            />
                            <span className={`text-[11px] font-medium truncate ${mutedText}`}>
                              {activeTenant.shortName}
                            </span>
                          </div>
                        )}
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <div
                          className={`flex items-center p-1 rounded-2xl border ${
                            darkMode
                              ? 'bg-slate-900/90 border-slate-800'
                              : 'bg-slate-100/80 border-slate-200/70'
                          }`}
                        >
                          {currentUser.role === 'ADMIN' && (
                            <button
                              type="button"
                              onClick={() => {
                                const next = appMode === 'admin' ? 'approver' : 'admin';
                                setAppMode(next);
                                setActiveTab(next === 'admin' ? 'admin_dash' : 'home');
                                showToast(
                                  next === 'admin'
                                    ? 'Beralih ke Konsol Administrator'
                                    : 'Beralih ke Mode Pejabat Approver',
                                  'info'
                                );
                              }}
                              title="Beralih Mode Admin / Pejabat"
                              className={`px-2 py-1 rounded-xl text-[10px] font-bold flex items-center gap-1 transition ${
                                darkMode
                                  ? 'text-sky-400 hover:bg-slate-800'
                                  : 'text-[#0B1F3A] hover:bg-white shadow-2xs'
                              }`}
                            >
                              <Repeat className="w-3 h-3" />
                              <span>{appMode === 'admin' ? 'Pejabat' : 'Admin'}</span>
                            </button>
                          )}

                          <button
                            type="button"
                            onClick={() => setIsOfflineMode(!isOfflineMode)}
                            title={isOfflineMode ? 'Mode Luring Aktif' : 'Koneksi Online'}
                            className={`p-1.5 rounded-xl transition ${
                              isOfflineMode
                                ? 'bg-amber-500/20 text-amber-500'
                                : darkMode
                                ? 'text-emerald-400 hover:bg-slate-800'
                                : 'text-emerald-600 hover:bg-white'
                            }`}
                          >
                            {isOfflineMode ? (
                              <WifiOff className="w-3.5 h-3.5" />
                            ) : (
                              <Wifi className="w-3.5 h-3.5" />
                            )}
                          </button>

                          <button
                            type="button"
                            onClick={() => setDarkMode(!darkMode)}
                            title={darkMode ? 'Mode Terang' : 'Mode Gelap'}
                            className={`p-1.5 rounded-xl transition ${
                              darkMode
                                ? 'text-amber-400 hover:bg-slate-800'
                                : 'text-slate-600 hover:bg-white'
                            }`}
                          >
                            {darkMode ? (
                              <Sun className="w-3.5 h-3.5" />
                            ) : (
                              <Moon className="w-3.5 h-3.5" />
                            )}
                          </button>
                        </div>

                        <button
                          type="button"
                          onClick={() => setSubScreen('profile')}
                          title="Profil & Pengaturan"
                          className="w-9 h-9 rounded-2xl bg-gradient-to-br from-[#0B1F3A] to-[#1956B3] text-white font-bold text-xs flex items-center justify-center shadow-sm ring-1 ring-black/10 dark:ring-white/15 hover:brightness-110 active:scale-95 transition"
                        >
                          {getInitials(currentUser.fullName)}
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* SCROLLABLE MAIN CONTENT BODY */}
                  <div className="flex-1 overflow-y-auto no-scrollbar px-4 py-4 space-y-5">
                    {unclosedEodBranches.length > 0 && (
                      <div
                        className={`p-3 rounded-2xl border flex items-center justify-between gap-2.5 transition ${
                          darkMode
                            ? 'bg-rose-950/50 border-rose-800/70 text-rose-200'
                            : 'bg-rose-50/95 border-rose-200 text-rose-900'
                        }`}
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <div className="w-8 h-8 rounded-xl bg-rose-600 text-white flex items-center justify-center shrink-0 shadow-xs">
                            <ShieldAlert className="w-4 h-4" />
                          </div>
                          <div className="min-w-0">
                            <div className="text-[11px] font-extrabold tracking-tight text-rose-700 dark:text-rose-300">
                              Cut-Off EOD ({activeTenant.eodReminderTime} WIB)
                            </div>
                            <p className="text-[11px] opacity-85 truncate">
                              {unclosedEodBranches.length} cabang belum tutup kas harian
                            </p>
                          </div>
                        </div>
                        {appMode === 'approver' && (
                          <button
                            type="button"
                            onClick={() => setActiveTab('monitoring')}
                            className="px-2.5 py-1.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-[10px] font-bold shrink-0 shadow-xs transition"
                          >
                            Detail
                          </button>
                        )}
                      </div>
                    )}

                    {/* ==========================================================
                        APPROVER MODE: HOME TAB
                    ========================================================== */}
                    {appMode === 'approver' && activeTab === 'home' && (
                      <>
                        <div className="space-y-2.5">
                          <div
                            onClick={() => setActiveTab('queue')}
                            className="relative overflow-hidden cursor-pointer rounded-3xl p-4 bg-gradient-to-br from-[#081A33] via-[#0F2C56] to-[#174891] text-white shadow-[0_12px_28px_-8px_rgba(11,31,58,0.45)] active:scale-[0.99] transition group"
                          >
                            <div className="pointer-events-none absolute -right-10 -top-10 w-36 h-36 rounded-full bg-sky-400/20 blur-2xl" />
                            <div className="relative z-10 flex items-center justify-between">
                              <div>
                                <div className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-white/10 border border-white/10 text-[10px] font-semibold text-sky-200">
                                  <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-pulse" />
                                  <span>Antrean Aktif</span>
                                </div>
                                <div className="flex items-baseline gap-2.5 mt-2">
                                  <span className="text-3xl font-extrabold tracking-tight">
                                    {stats.pending}
                                  </span>
                                  <span className="text-xs font-medium text-blue-200">
                                    Menunggu Otorisasi
                                  </span>
                                </div>
                                <div className="text-[11px] text-sky-200/80 mt-1">
                                  Limit Wewenang:{' '}
                                  <span className="font-semibold text-white">
                                    {formatRupiah(currentUser.limitPerTrx)}
                                  </span>
                                </div>
                              </div>

                              <div className="w-11 h-11 rounded-2xl bg-white/10 border border-white/15 flex items-center justify-center group-hover:bg-white/20 transition">
                                <ChevronRight className="w-5 h-5 text-sky-200" />
                              </div>
                            </div>
                          </div>

                          <div className="grid grid-cols-3 gap-2">
                            <button
                              type="button"
                              onClick={() => {
                                setHistoryFilter('approved');
                                setActiveTab('history');
                              }}
                              className={`p-3 rounded-2xl border text-left transition active:scale-[0.98] ${
                                darkMode
                                  ? 'bg-slate-900/90 border-slate-800 hover:border-emerald-500/40'
                                  : 'bg-white border-slate-200/80 shadow-2xs hover:border-emerald-300'
                              }`}
                            >
                              <div className="flex items-center justify-between">
                                <span className="w-6 h-6 rounded-lg bg-emerald-500/12 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
                                  <CheckCircle2 className="w-3.5 h-3.5" />
                                </span>
                                <span className="text-lg font-extrabold text-emerald-600 dark:text-emerald-400">
                                  {stats.approved}
                                </span>
                              </div>
                              <div className="text-[11px] font-bold mt-2">Disetujui</div>
                              <div className={`text-[9px] ${mutedText}`}>APPROVED (flg=1)</div>
                            </button>

                            <button
                              type="button"
                              onClick={() => {
                                setHistoryFilter('rejected');
                                setActiveTab('history');
                              }}
                              className={`p-3 rounded-2xl border text-left transition active:scale-[0.98] ${
                                darkMode
                                  ? 'bg-slate-900/90 border-slate-800 hover:border-rose-500/40'
                                  : 'bg-white border-slate-200/80 shadow-2xs hover:border-rose-300'
                              }`}
                            >
                              <div className="flex items-center justify-between">
                                <span className="w-6 h-6 rounded-lg bg-rose-500/12 text-rose-600 dark:text-rose-400 flex items-center justify-center">
                                  <XCircle className="w-3.5 h-3.5" />
                                </span>
                                <span className="text-lg font-extrabold text-rose-600 dark:text-rose-400">
                                  {stats.rejected}
                                </span>
                              </div>
                              <div className="text-[11px] font-bold mt-2">Ditolak</div>
                              <div className={`text-[9px] ${mutedText}`}>REJECTED (flg=2)</div>
                            </button>

                            <button
                              type="button"
                              onClick={() => {
                                setHistoryFilter('expired');
                                setActiveTab('history');
                              }}
                              className={`p-3 rounded-2xl border text-left transition active:scale-[0.98] ${
                                darkMode
                                  ? 'bg-slate-900/90 border-slate-800 hover:border-amber-500/40'
                                  : 'bg-white border-slate-200/80 shadow-2xs hover:border-amber-300'
                              }`}
                            >
                              <div className="flex items-center justify-between">
                                <span className="w-6 h-6 rounded-lg bg-amber-500/12 text-amber-600 dark:text-amber-400 flex items-center justify-center">
                                  <AlertTriangle className="w-3.5 h-3.5" />
                                </span>
                                <span className="text-lg font-extrabold text-amber-600 dark:text-amber-400">
                                  {stats.timeout}
                                </span>
                              </div>
                              <div className="text-[11px] font-bold mt-2">Expired</div>
                              <div className={`text-[9px] ${mutedText}`}>EXPIRED (flg=3)</div>
                            </button>
                          </div>
                        </div>

                        {activeTenant.isCbsEnabled && (
                          <button
                            type="button"
                            onClick={handleSyncFromCbs}
                            className={`w-full py-2.5 px-3.5 rounded-2xl border flex items-center justify-between text-xs font-bold transition active:scale-[0.99] ${
                              darkMode
                                ? 'border-slate-800 bg-slate-900/90 text-slate-200 hover:border-sky-500/50'
                                : 'border-slate-200/90 bg-white text-[#0B1F3A] shadow-2xs hover:border-blue-300'
                            }`}
                          >
                            <div className="flex items-center gap-2.5">
                              <div className="w-7 h-7 rounded-xl bg-blue-600/10 text-blue-600 dark:bg-sky-400/15 dark:text-sky-400 flex items-center justify-center">
                                <RefreshCw className="w-3.5 h-3.5" />
                              </div>
                              <div className="text-left">
                                <div className="text-xs font-bold">Tarik Data dari CBS</div>
                                <div className={`text-[10px] font-normal ${mutedText}`}>
                                  Sinkronisasi manual antrean terbaru
                                </div>
                              </div>
                            </div>
                            <span className="text-[10px] font-bold px-2.5 py-1 rounded-lg bg-blue-600/10 text-blue-700 dark:bg-sky-400/15 dark:text-sky-300">
                              Sync
                            </span>
                          </button>
                        )}

                        <div>
                          <div className="flex items-center justify-between mb-2.5 px-0.5">
                            <h2 className="text-[13px] font-extrabold tracking-tight">
                              Antrian Otorisasi
                            </h2>
                            {pendingTransactions.length > 0 && (
                              <button
                                type="button"
                                onClick={() => setActiveTab('queue')}
                                className="text-[11px] font-bold text-blue-600 dark:text-sky-400 flex items-center gap-0.5 hover:underline"
                              >
                                <span>Lihat semua ({pendingTransactions.length})</span>
                                <ChevronRight className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </div>

                          {pendingTransactions.length === 0 ? (
                            <div className={`p-6 rounded-2xl border text-center ${cardSurface}`}>
                              <div className="w-10 h-10 rounded-2xl bg-emerald-500/10 text-emerald-500 flex items-center justify-center mx-auto mb-2">
                                <CheckCircle2 className="w-5 h-5" />
                              </div>
                              <p className="text-xs font-bold">Semua Antrean Selesai</p>
                              <p className={`text-[11px] mt-0.5 ${mutedText}`}>
                                Tidak ada transaksi yang menunggu otorisasi
                              </p>
                            </div>
                          ) : (
                            <div className="space-y-2.5">
                              {pendingTransactions.slice(0, 3).map((trx) => (
                                <TransactionCard
                                  key={trx.id}
                                  trx={trx}
                                  nowMs={nowMs}
                                  branchLabel={getBranchLabel(trx.branchId)}
                                  cardSurface={cardSurface}
                                  mutedText={mutedText}
                                  onClick={() => openTransactionDetail(trx.id)}
                                />
                              ))}
                            </div>
                          )}
                        </div>

                        <div>
                          <div className="flex items-center justify-between mb-2.5 px-0.5">
                            <h2 className="text-[13px] font-extrabold tracking-tight">
                              Aktivitas Terbaru
                            </h2>
                            {completedTransactions.length > 0 && (
                              <button
                                type="button"
                                onClick={() => setActiveTab('history')}
                                className="text-[11px] font-bold text-blue-600 dark:text-sky-400 flex items-center gap-0.5 hover:underline"
                              >
                                <span>Riwayat</span>
                                <ChevronRight className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </div>

                          {completedTransactions.length === 0 ? (
                            <div className={`p-5 rounded-2xl border text-center ${cardSurface}`}>
                              <p className={`text-xs ${mutedText}`}>Belum ada aktivitas selesai.</p>
                            </div>
                          ) : (
                            <div className="space-y-2">
                              {completedTransactions.slice(0, 3).map((trx) => {
                                const isApproved = trx.status === 'approved';
                                const isRejected = trx.status === 'rejected';
                                return (
                                  <div
                                    key={trx.id}
                                    onClick={() => openTransactionDetail(trx.id)}
                                    className={`p-3 rounded-2xl border cursor-pointer flex items-center justify-between gap-2.5 transition active:scale-[0.99] ${cardSurface}`}
                                  >
                                    <div className="flex items-center gap-2.5 min-w-0">
                                      <div
                                        className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${
                                          isApproved
                                            ? 'bg-emerald-500/12 text-emerald-600 dark:text-emerald-400'
                                            : isRejected
                                            ? 'bg-rose-500/12 text-rose-600 dark:text-rose-400'
                                            : 'bg-amber-500/12 text-amber-600 dark:text-amber-400'
                                        }`}
                                      >
                                        {isApproved ? (
                                          <CheckCircle2 className="w-4 h-4" />
                                        ) : isRejected ? (
                                          <XCircle className="w-4 h-4" />
                                        ) : (
                                          <Clock className="w-4 h-4" />
                                        )}
                                      </div>
                                      <div className="min-w-0">
                                        <div className="text-xs font-bold truncate">{trx.title}</div>
                                        <div className={`text-[10px] truncate ${mutedText}`}>
                                          {trx.customerName} • {formatRupiahShort(trx.amount)}
                                        </div>
                                      </div>
                                    </div>
                                    <StatusChip status={trx.status} />
                                  </div>
                                );
                              })}
                            </div>
                          )}
                        </div>
                      </>
                    )}

                    {/* ==========================================================
                        APPROVER MODE: QUEUE TAB
                    ========================================================== */}
                    {appMode === 'approver' && activeTab === 'queue' && (
                      <div className="space-y-3">
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex gap-1.5">
                            <button
                              type="button"
                              onClick={() => setQueueSourceFilter('ALL')}
                              className={`px-2.5 py-1 rounded-full text-[11px] font-semibold ${
                                queueSourceFilter === 'ALL'
                                  ? 'bg-[#0B1F3A] text-white'
                                  : darkMode
                                  ? 'bg-slate-900 text-slate-400'
                                  : 'bg-white text-slate-600 border'
                              }`}
                            >
                              Semua
                            </button>
                            {activeTenant.isCbsEnabled && (
                              <button
                                type="button"
                                onClick={() => setQueueSourceFilter('CBS')}
                                className={`px-2.5 py-1 rounded-full text-[11px] font-semibold ${
                                  queueSourceFilter === 'CBS'
                                    ? 'bg-[#0B1F3A] text-white'
                                    : darkMode
                                    ? 'bg-slate-900 text-slate-400'
                                    : 'bg-white text-slate-600 border'
                                }`}
                              >
                                CBS
                              </button>
                            )}
                            {activeTenant.isTopOperatorEnabled && (
                              <button
                                type="button"
                                onClick={() => setQueueSourceFilter('TOP Operator')}
                                className={`px-2.5 py-1 rounded-full text-[11px] font-semibold ${
                                  queueSourceFilter === 'TOP Operator'
                                    ? 'bg-[#0B1F3A] text-white'
                                    : darkMode
                                    ? 'bg-slate-900 text-slate-400'
                                    : 'bg-white text-slate-600 border'
                                }`}
                              >
                                TOP Operator
                              </button>
                            )}
                          </div>

                          {activeTenant.isCbsEnabled && (
                            <button
                              type="button"
                              onClick={handleSyncFromCbs}
                              className="px-2.5 py-1 rounded-xl bg-amber-500/15 text-amber-600 dark:text-amber-400 text-[11px] font-bold flex items-center gap-1"
                            >
                              <RefreshCw className="w-3 h-3" />
                              <span>Tarik CBS</span>
                            </button>
                          )}
                        </div>

                        {(() => {
                          const list = pendingTransactions.filter((t) =>
                            queueSourceFilter === 'ALL' ? true : t.source === queueSourceFilter
                          );
                          if (list.length === 0) {
                            return (
                              <div className={`p-8 rounded-2xl border text-center ${cardSurface}`}>
                                <CheckCircle2 className="w-10 h-10 mx-auto text-emerald-500 mb-2" />
                                <div className="text-sm font-bold">Tidak ada antrean aktif</div>
                              </div>
                            );
                          }
                          return list.map((trx) => (
                            <TransactionCard
                              key={trx.id}
                              trx={trx}
                              nowMs={nowMs}
                              branchLabel={getBranchLabel(trx.branchId)}
                              cardSurface={cardSurface}
                              mutedText={mutedText}
                              onClick={() => openTransactionDetail(trx.id)}
                            />
                          ));
                        })()}
                      </div>
                    )}

                    {/* ==========================================================
                        APPROVER MODE: HISTORY TAB
                    ========================================================== */}
                    {appMode === 'approver' && activeTab === 'history' && (
                      <div className="space-y-3">
                        <div className="flex gap-1.5 overflow-x-auto no-scrollbar pb-1">
                          {[
                            { id: 'all', label: 'Semua' },
                            { id: 'approved', label: 'Disetujui' },
                            { id: 'rejected', label: 'Ditolak' },
                            { id: 'expired', label: 'Expired (flg=3)' },
                            { id: 'web_processed', label: 'Proses Web' }
                          ].map((tab) => (
                            <button
                              key={tab.id}
                              type="button"
                              onClick={() => setHistoryFilter(tab.id)}
                              className={`px-3 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap ${
                                historyFilter === tab.id
                                  ? 'bg-[#0B1F3A] text-white'
                                  : darkMode
                                  ? 'bg-slate-900 text-slate-400 border border-slate-800'
                                  : 'bg-white text-slate-600 border border-slate-200'
                              }`}
                            >
                              {tab.label}
                            </button>
                          ))}
                        </div>

                        {(() => {
                          const filtered = completedTransactions.filter((t) =>
                            historyFilter === 'all' ? true : t.status === historyFilter
                          );
                          if (filtered.length === 0) {
                            return (
                              <div className={`p-8 rounded-2xl border text-center ${cardSurface}`}>
                                <History className="w-8 h-8 mx-auto opacity-40 mb-1" />
                                <div className="text-xs font-semibold">Belum ada riwayat</div>
                              </div>
                            );
                          }
                          return filtered.map((trx) => (
                            <div
                              key={trx.id}
                              onClick={() => openTransactionDetail(trx.id)}
                              className={`p-3.5 rounded-2xl border cursor-pointer space-y-2 ${cardSurface}`}
                            >
                              <div className="flex items-start justify-between gap-2">
                                <div className="min-w-0">
                                  <div className="flex items-center gap-1.5 flex-wrap">
                                    <span className="text-[10px] font-mono opacity-60">
                                      {trx.id}
                                    </span>
                                    <span className="px-1.5 py-0.2 rounded bg-blue-500/12 text-blue-600 dark:text-sky-300 text-[9px] font-bold">
                                      {trx.source}
                                    </span>
                                    {trx.stagingStopped && (
                                      <span className="px-1.5 py-0.2 rounded bg-rose-500/15 text-rose-600 dark:text-rose-400 text-[9px] font-bold">
                                        STOP STAGING
                                      </span>
                                    )}
                                  </div>
                                  <div className="text-xs font-bold truncate mt-0.5">{trx.title}</div>
                                  <div className={`text-[11px] ${mutedText}`}>
                                    {trx.customerName} • {getBranchLabel(trx.branchId)}
                                  </div>
                                </div>
                                <StatusChip status={trx.status} />
                              </div>

                              {trx.rejectReason && (
                                <div className="p-2 rounded-xl bg-rose-500/10 border border-rose-500/25 text-[11px] text-rose-700 dark:text-rose-300">
                                  <strong>Alasan Penolakan:</strong> {trx.rejectReason}
                                </div>
                              )}

                              {trx.expiredNote && (
                                <div className="p-2 rounded-xl bg-amber-500/10 border border-amber-500/25 text-[11px] text-amber-800 dark:text-amber-300">
                                  {trx.expiredNote}
                                </div>
                              )}

                              <div className="flex items-center justify-between pt-2 border-t border-slate-200/60 dark:border-slate-800 text-[11px]">
                                <span className="font-bold">{formatRupiahShort(trx.amount)}</span>
                                <span className={mutedText}>
                                  Metode: <strong>{trx.method || '-'}</strong> •{' '}
                                  {formatTimeShort(trx.respondedAt)}
                                </span>
                              </div>
                            </div>
                          ));
                        })()}
                      </div>
                    )}

                    {/* ==========================================================
                        APPROVER MODE: EXECUTIVE MONITORING (SUB-BAB 6.5 PRD)
                    ========================================================== */}
                    {appMode === 'approver' && activeTab === 'monitoring' && (() => {
                      const isDireksi = currentUser.level >= 6;
                      const isPincab = currentUser.level === 5;
                      const accessibleTenantBranches = tenantBranches.filter((b) =>
                        currentUser.branchIds.includes(b.id)
                      );
                      const effectiveBranchId = isDireksi
                        ? monitorBranchFilter
                        : accessibleTenantBranches[0]?.id || tenantBranches[0]?.id || 'c1';

                      const filteredEodList = tenantEodList.filter((e) =>
                        effectiveBranchId === 'ALL' ? true : e.branchId === effectiveBranchId
                      );

                      const tenantMon = monitoringData[activeTenant.id] || monitoringData.t1;
                      const targetBranchIds =
                        effectiveBranchId === 'ALL'
                          ? Object.keys(tenantMon)
                          : tenantMon[effectiveBranchId]
                          ? [effectiveBranchId]
                          : Object.keys(tenantMon).slice(0, 1);

                      const targetProducts =
                        monitorProductFilter === 'ALL'
                          ? ['SERTIFIKAT', 'UMI']
                          : [monitorProductFilter];

                      let totalAoCount = 0;
                      let totalAchieved = 0;
                      let totalTarget = 0;

                      const stageOrder = [
                        'Surveyor',
                        'Kredit Analis Memorandum',
                        'Checking Data',
                        'Approval Memorandum'
                      ];
                      const stageSummary = stageOrder.map((stageName) => ({
                        name: stageName,
                        activeCount: 0,
                        overdueCount: 0,
                        slaThreshold:
                          monitorProductFilter === 'SERTIFIKAT'
                            ? stageName === 'Surveyor' || stageName === 'Kredit Analis Memorandum'
                              ? 'Maks. 2 Hari'
                              : 'Maks. 1 Hari'
                            : monitorProductFilter === 'UMI'
                            ? stageName === 'Surveyor'
                              ? 'Maks. 4 Jam'
                              : stageName === 'Kredit Analis Memorandum'
                              ? 'Maks. 3 Jam'
                              : 'Maks. 2 Jam'
                            : 'Hari (Sertifikat) / Jam (UMI)'
                      }));

                      const pastdueAgg = {
                        dpd1_30: { debtors: 0, amount: 0 },
                        dpd31_90: { debtors: 0, amount: 0 },
                        dpdOver90: { debtors: 0, amount: 0 },
                        nplSum: 0,
                        nplCount: 0
                      };

                      targetBranchIds.forEach((bId) => {
                        const branchNode = tenantMon[bId];
                        if (!branchNode) return;
                        targetProducts.forEach((prodKey) => {
                          const item = branchNode[prodKey];
                          if (!item) return;

                          totalAoCount += item.aoKpi.activeAoCount;
                          totalAchieved += item.aoKpi.achievedAmount;
                          totalTarget += item.aoKpi.targetAmount;

                          item.pipeline.stages.forEach((st, idx) => {
                            if (stageSummary[idx]) {
                              stageSummary[idx].activeCount += st.activeCount;
                              stageSummary[idx].overdueCount += st.overdueCount;
                            }
                          });

                          pastdueAgg.dpd1_30.debtors += item.pastdue.dpd1_30.debtors;
                          pastdueAgg.dpd1_30.amount += item.pastdue.dpd1_30.amount;
                          pastdueAgg.dpd31_90.debtors += item.pastdue.dpd31_90.debtors;
                          pastdueAgg.dpd31_90.amount += item.pastdue.dpd31_90.amount;
                          pastdueAgg.dpdOver90.debtors += item.pastdue.dpdOver90.debtors;
                          pastdueAgg.dpdOver90.amount += item.pastdue.dpdOver90.amount;
                          pastdueAgg.nplSum += item.pastdue.nplRatio;
                          pastdueAgg.nplCount += 1;
                        });
                      });

                      const achievementPct =
                        totalTarget > 0
                          ? ((totalAchieved / totalTarget) * 100).toFixed(1)
                          : '0.0';
                      const totalPipelineActive = stageSummary.reduce(
                        (s, st) => s + st.activeCount,
                        0
                      );
                      const totalPipelineOverdue = stageSummary.reduce(
                        (s, st) => s + st.overdueCount,
                        0
                      );
                      const avgNplRatio =
                        pastdueAgg.nplCount > 0
                          ? (pastdueAgg.nplSum / pastdueAgg.nplCount).toFixed(2)
                          : '0.00';

                      return (
                        <div className="space-y-4">
                          {/* 1. FILTER BAR DI BAGIAN ATAS LAYAR MONITORING */}
                          <div className={`p-3.5 rounded-2xl border space-y-3 ${cardSurface}`}>
                            <div>
                              <div className="text-[10px] font-bold uppercase tracking-wider text-blue-600 dark:text-sky-400 mb-2">
                                Filter Kategori Produk
                              </div>
                              <div className="flex gap-1.5 overflow-x-auto no-scrollbar">
                                {[
                                  { id: 'ALL', label: 'Semua Produk' },
                                  { id: 'SERTIFIKAT', label: 'Produk Sertifikat' },
                                  { id: 'UMI', label: 'Produk UMI' }
                                ].map((chip) => (
                                  <button
                                    key={chip.id}
                                    type="button"
                                    onClick={() => setMonitorProductFilter(chip.id)}
                                    className={`px-3 py-1.5 rounded-full text-[11px] font-bold whitespace-nowrap transition ${
                                      monitorProductFilter === chip.id
                                        ? 'bg-[#0B1F3A] text-white dark:bg-amber-400 dark:text-slate-950 shadow-xs'
                                        : darkMode
                                        ? 'bg-slate-950 text-slate-400 border border-slate-800 hover:border-slate-700'
                                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200/70'
                                    }`}
                                  >
                                    {chip.label}
                                  </button>
                                ))}
                              </div>
                            </div>

                            <div className="pt-2.5 border-t border-slate-200/70 dark:border-slate-800">
                              <div className="flex items-center justify-between mb-1.5">
                                <span className="text-[10px] font-bold uppercase tracking-wider opacity-75">
                                  Cakupan Kantor Cabang
                                </span>
                                <span
                                  className={`px-2 py-0.5 rounded-md text-[9px] font-bold ${
                                    isDireksi
                                      ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-400'
                                      : isPincab
                                      ? 'bg-blue-500/15 text-blue-700 dark:text-sky-300'
                                      : 'bg-amber-500/15 text-amber-700 dark:text-amber-300'
                                  }`}
                                >
                                  {isDireksi
                                    ? 'L6 Direksi • Konsolidasi & Drill-Down'
                                    : isPincab
                                    ? 'L5 Pincab • 1 Cabang Penuh'
                                    : 'L4 Supervisor • Terkunci 1 Cabang'}
                                </span>
                              </div>

                              <div className="relative">
                                <Building2 className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
                                <select
                                  value={effectiveBranchId}
                                  disabled={!isDireksi}
                                  onChange={(e) => setMonitorBranchFilter(e.target.value)}
                                  className={`w-full pl-9 pr-8 py-2.5 rounded-xl border text-xs font-bold outline-none transition ${
                                    !isDireksi
                                      ? darkMode
                                        ? 'bg-slate-950/60 border-slate-800 text-slate-300 cursor-not-allowed opacity-90'
                                        : 'bg-slate-100 border-slate-200 text-slate-700 cursor-not-allowed'
                                      : darkMode
                                      ? 'bg-slate-950 border-slate-700 text-white focus:border-sky-400 cursor-pointer'
                                      : 'bg-white border-slate-300 text-slate-900 focus:border-[#0B1F3A] cursor-pointer'
                                  }`}
                                >
                                  {isDireksi && (
                                    <option value="ALL">Konsolidasi Semua Cabang</option>
                                  )}
                                  {(isDireksi
                                    ? tenantBranches
                                    : accessibleTenantBranches.slice(0, 1)
                                  ).map((b) => (
                                    <option key={b.id} value={b.id}>
                                      {b.name} ({b.code})
                                    </option>
                                  ))}
                                </select>
                                {!isDireksi && (
                                  <Lock className="w-3.5 h-3.5 absolute right-3 top-1/2 -translate-y-1/2 text-amber-500 pointer-events-none" />
                                )}
                              </div>
                            </div>
                          </div>

                          {/* 2A. KARTU STATUS EOD CBS */}
                          {activeTenant.isCbsEnabled && (
                            <div className={`p-4 rounded-2xl border space-y-3 ${cardSurface}`}>
                              <div className="flex items-center justify-between">
                                <div>
                                  <h3 className="text-xs font-bold uppercase tracking-wider text-amber-600 dark:text-amber-400">
                                    Status EOD CBS Cabang
                                  </h3>
                                  <p className={`text-[11px] ${mutedText}`}>
                                    Jam Cut-Off Harian: <strong>16.00 WIB</strong>
                                  </p>
                                </div>
                                <Server className="w-4 h-4 text-amber-500" />
                              </div>

                              {filteredEodList.some(
                                (e) => e.status === 'ALERT_RED' || (e.pastCutoff && e.status !== 'CLOSED')
                              ) && (
                                <div className="p-3 rounded-xl bg-rose-600 text-white text-xs flex items-start gap-2.5 shadow-sm">
                                  <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5 text-amber-200" />
                                  <div>
                                    <div className="font-extrabold">
                                      ALERT_RED: Melewati Cut-Off 16.00 WIB — Kas Belum Tutup!
                                    </div>
                                    <div className="text-[11px] text-rose-100 mt-0.5">
                                      Segera selesaikan seluruh transaksi PENDING agar proses End-of-Day (EOD) CBS dapat ditutup.
                                    </div>
                                  </div>
                                </div>
                              )}

                              <div className="space-y-2">
                                {filteredEodList.map((eod) => {
                                  const b = branches.find((item) => item.id === eod.branchId);
                                  const isClosed = eod.status === 'CLOSED';
                                  const isAlertRed = eod.status === 'ALERT_RED';
                                  return (
                                    <div
                                      key={eod.branchId}
                                      className={`p-3 rounded-xl border flex items-center justify-between gap-2 ${
                                        isAlertRed
                                          ? 'border-rose-500/70 bg-rose-500/10'
                                          : !isClosed
                                          ? 'border-amber-500/50 bg-amber-500/5'
                                          : darkMode
                                          ? 'border-slate-800 bg-slate-950/50'
                                          : 'border-slate-200 bg-slate-50'
                                      }`}
                                    >
                                      <div className="min-w-0">
                                        <div className="text-xs font-bold truncate">
                                          {b?.name} ({b?.code})
                                        </div>
                                        <div className={`text-[10px] mt-0.5 ${mutedText}`}>
                                          Cut-off: <strong>{eod.cutoffTime}</strong> • Transaksi{' '}
                                          <strong>PENDING: {eod.pendingTrxCount}</strong>
                                        </div>
                                        <div className={`text-[10px] ${mutedText}`}>
                                          Posisi Kas: {eod.cashBalance}
                                        </div>
                                      </div>
                                      <span
                                        className={`px-2 py-0.5 rounded-full text-[9px] font-extrabold shrink-0 ${
                                          isClosed
                                            ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400'
                                            : isAlertRed
                                            ? 'bg-rose-600 text-white'
                                            : 'bg-amber-500/20 text-amber-700 dark:text-amber-300'
                                        }`}
                                      >
                                        {eod.status}
                                      </span>
                                    </div>
                                  );
                                })}
                              </div>
                            </div>
                          )}

                          {/* 2B. KARTU KPI & REALISASI PENCAIRAN AO */}
                          {activeTenant.isTopOperatorEnabled && (
                            <div className={`p-4 rounded-2xl border space-y-3 ${cardSurface}`}>
                              <div className="flex items-center justify-between">
                                <div>
                                  <h3 className="text-xs font-bold uppercase tracking-wider text-amber-600 dark:text-amber-400">
                                    KPI & Realisasi Pencairan AO
                                  </h3>
                                  <p className={`text-[11px] ${mutedText}`}>
                                    {monitorProductFilter === 'ALL'
                                      ? 'Semua Produk (Sertifikat + UMI)'
                                      : monitorProductFilter === 'SERTIFIKAT'
                                      ? 'Produk Sertifikat (SHM/SHGB)'
                                      : 'Produk UMI (Ultra Mikro)'}{' '}
                                    • {totalAoCount} AO Aktif
                                  </p>
                                </div>
                                <Activity className="w-4 h-4 text-emerald-500" />
                              </div>

                              <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/25 space-y-2">
                                <div className="flex items-baseline justify-between">
                                  <div>
                                    <div className={`text-[10px] font-semibold ${mutedText}`}>
                                      Realisasi Pencairan Bulanan
                                    </div>
                                    <div className="text-base font-extrabold text-emerald-600 dark:text-emerald-400">
                                      {formatRupiahShort(totalAchieved)}
                                    </div>
                                  </div>
                                  <div className="text-right">
                                    <div className="text-lg font-extrabold text-[#0B1F3A] dark:text-white">
                                      {achievementPct}%
                                    </div>
                                    <div className={`text-[10px] ${mutedText}`}>
                                      Target: {formatRupiahShort(totalTarget)}
                                    </div>
                                  </div>
                                </div>

                                <div className="w-full h-2.5 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                                  <div
                                    className="h-full rounded-full bg-gradient-to-r from-[#0B1F3A] via-blue-600 to-emerald-500 transition-all duration-300"
                                    style={{
                                      width: `${Math.min(100, Number(achievementPct))}%`
                                    }}
                                  />
                                </div>
                              </div>
                            </div>
                          )}

                          {/* 2C. KARTU MONITORING SLA PIPELINE KREDIT (4 TAHAPAN) */}
                          {activeTenant.isTopOperatorEnabled && (
                            <div className={`p-4 rounded-2xl border space-y-3 ${cardSurface}`}>
                              <div className="flex items-start justify-between gap-2">
                                <div>
                                  <h3 className="text-xs font-bold uppercase tracking-wider text-blue-600 dark:text-sky-400">
                                    Monitoring SLA Pipeline Kredit
                                  </h3>
                                  <p className={`text-[11px] mt-0.5 ${mutedText}`}>
                                    Ambang SLA:{' '}
                                    <strong>
                                      {monitorProductFilter === 'SERTIFIKAT'
                                        ? 'Produk Sertifikat (Hitungan Hari)'
                                        : monitorProductFilter === 'UMI'
                                        ? 'Produk UMI (Hitungan Jam)'
                                        : 'Sertifikat (Hari) • UMI (Jam)'}
                                    </strong>
                                  </p>
                                </div>
                                <span
                                  className={`px-2 py-0.5 rounded-md text-[10px] font-extrabold shrink-0 ${
                                    monitorProductFilter === 'UMI'
                                      ? 'bg-amber-500/15 text-amber-700 dark:text-amber-300'
                                      : 'bg-indigo-500/15 text-indigo-700 dark:text-indigo-300'
                                  }`}
                                >
                                  {monitorProductFilter === 'UMI'
                                    ? 'SLA JAM'
                                    : monitorProductFilter === 'SERTIFIKAT'
                                    ? 'SLA HARI'
                                    : 'HARI / JAM'}
                                </span>
                              </div>

                              <div className="grid grid-cols-2 gap-2">
                                <div
                                  className={`p-2.5 rounded-xl border ${
                                    darkMode
                                      ? 'bg-slate-950/70 border-slate-800'
                                      : 'bg-slate-50 border-slate-200'
                                  }`}
                                >
                                  <div className={`text-[10px] ${mutedText}`}>
                                    Total Berkas Aktif
                                  </div>
                                  <div className="text-base font-extrabold mt-0.5">
                                    {totalPipelineActive} Berkas
                                  </div>
                                </div>
                                <div className="p-2.5 rounded-xl border border-rose-500/30 bg-rose-500/10">
                                  <div className="text-[10px] font-bold text-rose-700 dark:text-rose-300">
                                    Berkas OVERDUE
                                  </div>
                                  <div className="text-base font-extrabold text-rose-600 dark:text-rose-400 mt-0.5">
                                    {totalPipelineOverdue} Berkas
                                  </div>
                                </div>
                              </div>

                              <div className="space-y-2">
                                {stageSummary.map((st, idx) => (
                                  <div
                                    key={st.name}
                                    className={`p-2.5 rounded-xl border flex items-center justify-between gap-2 ${
                                      st.overdueCount > 0
                                        ? 'border-rose-500/40 bg-rose-500/5'
                                        : darkMode
                                        ? 'border-slate-800 bg-slate-950/50'
                                        : 'border-slate-200/80 bg-white'
                                    }`}
                                  >
                                    <div className="min-w-0">
                                      <div className="text-xs font-bold truncate">
                                        {idx + 1}. {st.name}
                                      </div>
                                      <div className={`text-[10px] ${mutedText}`}>
                                        Ambang SLA: {st.slaThreshold}
                                      </div>
                                    </div>
                                    <div className="flex items-center gap-1.5 shrink-0">
                                      <span className="px-2 py-0.5 rounded-md bg-blue-600/10 text-blue-700 dark:bg-sky-400/15 dark:text-sky-300 text-[10px] font-bold">
                                        Aktif: {st.activeCount}
                                      </span>
                                      <span
                                        className={`px-2 py-0.5 rounded-md text-[10px] font-extrabold ${
                                          st.overdueCount > 0
                                            ? 'bg-rose-600 text-white'
                                            : 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400'
                                        }`}
                                      >
                                        OVERDUE: {st.overdueCount}
                                      </span>
                                    </div>
                                  </div>
                                ))}
                              </div>
                            </div>
                          )}

                          {/* 2D. KARTU KOLEKTIBILITAS & PASTDUE (DPD BUCKETS) */}
                          {activeTenant.isTopOperatorEnabled && (
                            <div className={`p-4 rounded-2xl border space-y-3 ${cardSurface}`}>
                              <div className="flex items-center justify-between">
                                <div>
                                  <h3 className="text-xs font-bold uppercase tracking-wider text-rose-600 dark:text-rose-400">
                                    Kolektibilitas & Pastdue
                                  </h3>
                                  <p className={`text-[11px] ${mutedText}`}>
                                    Ringkasan tunggakan berdasarkan bucket DPD
                                  </p>
                                </div>
                                <span className="px-2 py-0.5 rounded-md bg-rose-500/15 text-rose-600 dark:text-rose-400 text-[10px] font-extrabold">
                                  NPL: {avgNplRatio}%
                                </span>
                              </div>

                              <div className="space-y-2">
                                <div
                                  className={`p-3 rounded-xl border flex items-center justify-between ${
                                    darkMode
                                      ? 'bg-amber-950/20 border-amber-800/50'
                                      : 'bg-amber-50/80 border-amber-200'
                                  }`}
                                >
                                  <div>
                                    <div className="text-[11px] font-extrabold text-amber-800 dark:text-amber-300">
                                      DPD 1–30 (Dalam Perhatian Khusus)
                                    </div>
                                    <div className={`text-[10px] ${mutedText}`}>
                                      {pastdueAgg.dpd1_30.debtors} Debitur menunggak
                                    </div>
                                  </div>
                                  <div className="text-xs font-extrabold text-amber-700 dark:text-amber-300">
                                    {formatRupiahShort(pastdueAgg.dpd1_30.amount)}
                                  </div>
                                </div>

                                <div
                                  className={`p-3 rounded-xl border flex items-center justify-between ${
                                    darkMode
                                      ? 'bg-orange-950/25 border-orange-800/50'
                                      : 'bg-orange-50/80 border-orange-200'
                                  }`}
                                >
                                  <div>
                                    <div className="text-[11px] font-extrabold text-orange-800 dark:text-orange-300">
                                      DPD 31–90 (Kurang Lancar)
                                    </div>
                                    <div className={`text-[10px] ${mutedText}`}>
                                      {pastdueAgg.dpd31_90.debtors} Debitur menunggak
                                    </div>
                                  </div>
                                  <div className="text-xs font-extrabold text-orange-700 dark:text-orange-300">
                                    {formatRupiahShort(pastdueAgg.dpd31_90.amount)}
                                  </div>
                                </div>

                                <div
                                  className={`p-3 rounded-xl border flex items-center justify-between ${
                                    darkMode
                                      ? 'bg-rose-950/30 border-rose-800/60'
                                      : 'bg-rose-50/90 border-rose-200'
                                  }`}
                                >
                                  <div>
                                    <div className="text-[11px] font-extrabold text-rose-700 dark:text-rose-300">
                                      DPD &gt; 90 / NPL (Diragukan &amp; Macet)
                                    </div>
                                    <div className={`text-[10px] ${mutedText}`}>
                                      {pastdueAgg.dpdOver90.debtors} Debitur NPL
                                    </div>
                                  </div>
                                  <div className="text-xs font-extrabold text-rose-600 dark:text-rose-400">
                                    {formatRupiahShort(pastdueAgg.dpdOver90.amount)}
                                  </div>
                                </div>
                              </div>
                            </div>
                          )}
                        </div>
                      );
                    })()}

                    {/* ==========================================================
                        ADMIN CONSOLE SCREENS (FR-ADM-01 to FR-ADM-11)
                    ========================================================== */}
                    {appMode === 'admin' && activeTab === 'admin_dash' && (
                      <AdminDashboardTab
                        activeTenant={activeTenant}
                        setTenants={setTenants}
                        pendingCount={pendingTransactions.filter((t) => t.status === 'pending').length}
                        branchCount={tenantBranches.length}
                        outboxLogs={outboxLogs.filter((o) => o.tenantId === activeTenant.id)}
                        onOpenGovernance={() => setSubScreen('admin_governance')}
                        onOpenOutbox={() => setActiveTab('admin_outbox')}
                        darkMode={darkMode}
                        cardSurface={cardSurface}
                        mutedText={mutedText}
                        showToast={showToast}
                        onAudit={(note) =>
                          appendAuditLog({
                            actor: currentUser,
                            action: 'CONFIG_UPDATE',
                            note
                          })
                        }
                      />
                    )}

                    {appMode === 'admin' && activeTab === 'admin_trx' && (
                      <MasterTransactionTypesTab
                        transactionTypes={transactionTypes}
                        setTransactionTypes={setTransactionTypes}
                        darkMode={darkMode}
                        cardSurface={cardSurface}
                        mutedText={mutedText}
                        showToast={showToast}
                        onAudit={(note) =>
                          appendAuditLog({
                            actor: currentUser,
                            action: 'CONFIG_UPDATE',
                            note
                          })
                        }
                      />
                    )}

                    {appMode === 'admin' && activeTab === 'admin_users' && (
                      <AdminUserDirectoryTab
                        users={users}
                        setUsers={setUsers}
                        branches={tenantBranches}
                        activeTenantId={activeTenant.id}
                        currentUserId={currentUser.id}
                        darkMode={darkMode}
                        cardSurface={cardSurface}
                        mutedText={mutedText}
                        showToast={showToast}
                        onAudit={(note) =>
                          appendAuditLog({
                            actor: currentUser,
                            action: 'CONFIG_UPDATE',
                            note
                          })
                        }
                      />
                    )}

                    {appMode === 'admin' && activeTab === 'admin_outbox' && (
                      <OutboxMonitorTab
                        outboxLogs={outboxLogs.filter((o) => o.tenantId === activeTenant.id)}
                        setOutboxLogs={setOutboxLogs}
                        darkMode={darkMode}
                        cardSurface={cardSurface}
                        mutedText={mutedText}
                        showToast={showToast}
                        onAudit={(action, requestId, note) =>
                          appendAuditLog({
                            actor: currentUser,
                            action,
                            requestId,
                            note
                          })
                        }
                      />
                    )}

                    {appMode === 'admin' && activeTab === 'admin_audit' && (
                      <AuditTrailTab
                        auditLogs={auditLogs}
                        darkMode={darkMode}
                        cardSurface={cardSurface}
                        mutedText={mutedText}
                        showToast={showToast}
                      />
                    )}
                  </div>

                  {/* ============================================================
                      BOTTOM NAVIGATION BAR (ROLE-AWARE)
                  ============================================================ */}
                  {appMode === 'approver' ? (
                    <div
                      className={`border-t px-2 py-2 flex items-center justify-around shrink-0 ${
                        darkMode
                          ? 'bg-slate-950 border-slate-800'
                          : 'bg-white border-slate-200'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => setActiveTab('home')}
                        className={`flex flex-col items-center gap-1 px-3 py-1 rounded-xl ${
                          activeTab === 'home'
                            ? 'text-[#0B1F3A] dark:text-amber-400 font-bold'
                            : mutedText
                        }`}
                      >
                        <Home className="w-5 h-5" />
                        <span className="text-[10px]">Beranda</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setActiveTab('queue')}
                        className={`relative flex flex-col items-center gap-1 px-3 py-1 rounded-xl ${
                          activeTab === 'queue'
                            ? 'text-[#0B1F3A] dark:text-amber-400 font-bold'
                            : mutedText
                        }`}
                      >
                        <div className="relative">
                          <ListChecks className="w-5 h-5" />
                          {pendingTransactions.length > 0 && (
                            <span className="absolute -top-1.5 -right-2.5 min-w-[16px] h-4 px-1 rounded-full bg-rose-600 text-white text-[9px] font-bold flex items-center justify-center">
                              {pendingTransactions.length}
                            </span>
                          )}
                        </div>
                        <span className="text-[10px]">Antrian</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setActiveTab('history')}
                        className={`flex flex-col items-center gap-1 px-3 py-1 rounded-xl ${
                          activeTab === 'history'
                            ? 'text-[#0B1F3A] dark:text-amber-400 font-bold'
                            : mutedText
                        }`}
                      >
                        <History className="w-5 h-5" />
                        <span className="text-[10px]">Riwayat</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setActiveTab('monitoring')}
                        className={`flex flex-col items-center gap-1 px-3 py-1 rounded-xl ${
                          activeTab === 'monitoring'
                            ? 'text-[#0B1F3A] dark:text-amber-400 font-bold'
                            : mutedText
                        }`}
                      >
                        <Activity className="w-5 h-5" />
                        <span className="text-[10px]">Monitoring</span>
                      </button>
                    </div>
                  ) : (
                    <div
                      className={`border-t px-1.5 py-2 flex items-center justify-around shrink-0 ${
                        darkMode
                          ? 'bg-slate-950 border-slate-800'
                          : 'bg-white border-slate-200'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => setActiveTab('admin_dash')}
                        className={`flex flex-col items-center gap-1 px-2 py-1 rounded-xl ${
                          activeTab === 'admin_dash'
                            ? 'text-[#0B1F3A] dark:text-amber-400 font-bold'
                            : mutedText
                        }`}
                      >
                        <Sliders className="w-4 h-4" />
                        <span className="text-[10px]">Dasbor</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setActiveTab('admin_trx')}
                        className={`flex flex-col items-center gap-1 px-2 py-1 rounded-xl ${
                          activeTab === 'admin_trx'
                            ? 'text-[#0B1F3A] dark:text-amber-400 font-bold'
                            : mutedText
                        }`}
                      >
                        <Layers className="w-4 h-4" />
                        <span className="text-[10px]">Transaksi</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setActiveTab('admin_users')}
                        className={`flex flex-col items-center gap-1 px-2 py-1 rounded-xl ${
                          activeTab === 'admin_users'
                            ? 'text-[#0B1F3A] dark:text-amber-400 font-bold'
                            : mutedText
                        }`}
                      >
                        <Users className="w-4 h-4" />
                        <span className="text-[10px]">Pengguna</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setActiveTab('admin_outbox')}
                        className={`relative flex flex-col items-center gap-1 px-2 py-1 rounded-xl ${
                          activeTab === 'admin_outbox'
                            ? 'text-[#0B1F3A] dark:text-amber-400 font-bold'
                            : mutedText
                        }`}
                      >
                        <div className="relative">
                          <Send className="w-4 h-4" />
                          {outboxLogs.filter(
                            (o) =>
                              o.tenantId === activeTenant.id && o.status === 'NEEDS_REVIEW'
                          ).length > 0 && (
                            <span className="absolute -top-1.5 -right-2 min-w-[14px] h-3.5 px-1 rounded-full bg-rose-600 text-white text-[8px] font-bold flex items-center justify-center">
                              {
                                outboxLogs.filter(
                                  (o) =>
                                    o.tenantId === activeTenant.id &&
                                    o.status === 'NEEDS_REVIEW'
                                ).length
                              }
                            </span>
                          )}
                        </div>
                        <span className="text-[10px]">Outbox</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setActiveTab('admin_audit')}
                        className={`flex flex-col items-center gap-1 px-2 py-1 rounded-xl ${
                          activeTab === 'admin_audit'
                            ? 'text-[#0B1F3A] dark:text-amber-400 font-bold'
                            : mutedText
                        }`}
                      >
                        <FileCheck2 className="w-4 h-4" />
                        <span className="text-[10px]">Audit</span>
                      </button>
                    </div>
                  )}
                </>
              )}
            </>
          )}
        </div>

        {/* ======================================================================
            DETAIL TRANSACTION & AUTHORIZATION MODAL (CBS vs TOP OPERATOR)
        ====================================================================== */}
        {selectedTransaction && (() => {
          const isTopOperator = selectedTransaction.source === 'TOP Operator';
          const isExpiredCbs = selectedTransaction.status === 'expired';
          const isAwaitingSecond = selectedTransaction.status === 'awaiting_second_approver';
          const isActiveQueueItem =
            selectedTransaction.status === 'pending' || isAwaitingSecond;
          const isWebProcessed =
            selectedTransaction.processedViaWeb || selectedTransaction.status === 'web_processed';
          const isSelfApproval =
            Boolean(currentUser && currentUser.nip === selectedTransaction.makerNip);
          const isSameFirstApprover =
            Boolean(
              selectedTransaction.dualAuth &&
                selectedTransaction.firstApproverId &&
                currentUser &&
                selectedTransaction.firstApproverId === currentUser.id
            );
          const remSecDetail = Math.max(
            0,
            Math.ceil((selectedTransaction.expiresAt - nowMs) / 1000)
          );
          const isOverdueTopOp =
            isTopOperator &&
            isActiveQueueItem &&
            (selectedTransaction.isOverdue || remSecDetail === 0);

          const canActOnTicket =
            isActiveQueueItem &&
            !isOfflineMode &&
            !isWebProcessed &&
            !isSelfApproval &&
            !isSameFirstApprover;

          const ATTACHMENT_TABS = [
            'Identitas: KTP/KK',
            'Agunan Sertifikat: SHM/SHGB',
            'Hasil SLIK',
            'Memo Pembiayaan'
          ];

          const normalizedAttachmentsByTab = ATTACHMENT_TABS.reduce((acc, tabName) => {
            acc[tabName] = [];
            return acc;
          }, {});

          if (Array.isArray(selectedTransaction.attachments)) {
            if (typeof selectedTransaction.attachments[0] === 'string') {
              selectedTransaction.attachments.forEach((attName) => {
                const lower = attName.toLowerCase();
                const targetTab =
                  lower.includes('ktp') || lower.includes('kk')
                    ? 'Identitas: KTP/KK'
                    : lower.includes('shm') || lower.includes('shgb') || lower.includes('agunan')
                    ? 'Agunan Sertifikat: SHM/SHGB'
                    : lower.includes('slik')
                    ? 'Hasil SLIK'
                    : 'Memo Pembiayaan';
                normalizedAttachmentsByTab[targetTab].push({
                  name: attName,
                  fileName: attName,
                  type: lower.endsWith('.pdf') ? 'PDF' : 'IMAGE',
                  size: '1.2 MB',
                  summary: `Dokumen pendukung resmi transaksi ${selectedTransaction.id} (${selectedTransaction.customerName}).`
                });
              });
            } else {
              selectedTransaction.attachments.forEach((grp) => {
                if (normalizedAttachmentsByTab[grp.category]) {
                  normalizedAttachmentsByTab[grp.category].push(...grp.items);
                } else {
                  normalizedAttachmentsByTab['Memo Pembiayaan'].push(...grp.items);
                }
              });
            }
          }

          return (
            <div className="absolute inset-0 z-40 bg-black/60 backdrop-blur-[2px] flex items-end sm:items-center justify-center p-0 sm:p-3">
              <div
                className={`w-full rounded-t-3xl sm:rounded-3xl p-5 shadow-2xl max-h-[92%] overflow-y-auto no-scrollbar border ${
                  darkMode
                    ? 'bg-slate-900 border-slate-700 text-slate-100'
                    : 'bg-white border-slate-200 text-slate-900'
                }`}
              >
                <div className="flex items-start justify-between gap-2 pb-3 border-b border-slate-200 dark:border-slate-800">
                  <div>
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className="text-[10px] font-mono font-bold opacity-70">
                        {selectedTransaction.id}
                      </span>
                      <span
                        className={`px-1.5 py-0.5 rounded text-[9px] font-bold ${
                          isTopOperator
                            ? 'bg-indigo-600/15 text-indigo-700 dark:bg-indigo-400/20 dark:text-indigo-200'
                            : 'bg-blue-500/15 text-blue-600 dark:text-blue-400'
                        }`}
                      >
                        {selectedTransaction.source}
                      </span>
                      <span className="px-1.5 py-0.5 rounded bg-slate-500/15 font-mono text-[9px]">
                        {selectedTransaction.moduleCode}
                      </span>
                    </div>

                    {isTopOperator && (
                      <div className="mt-1.5">
                        <span
                          className={`inline-block px-2 py-0.5 rounded-md text-[10px] font-bold ${
                            isOverdueTopOp
                              ? 'bg-rose-600 text-white'
                              : 'bg-indigo-500/15 text-indigo-700 dark:text-indigo-300'
                          }`}
                        >
                          {selectedTransaction.productBadge ||
                            'Approval Memorandum - Produk Sertifikat (SHM/SHGB)'}
                        </span>
                      </div>
                    )}

                    <h3 className="text-sm font-bold leading-snug mt-1">
                      {selectedTransaction.title}
                    </h3>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSelectedTrxId(null)}
                    className="p-1.5 rounded-full hover:bg-slate-200/50 dark:hover:bg-slate-800 shrink-0"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                {/* SLA Status / Countdown */}
                <div className="mt-3">
                  {isExpiredCbs ? (
                    <div className="p-3 rounded-2xl bg-rose-500/12 border border-rose-500/40 space-y-1">
                      <div className="flex items-center justify-between">
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-rose-600 text-white">
                          EXPIRED (flg=3)
                        </span>
                        <span className="font-mono text-xs font-bold text-rose-600">00:00</span>
                      </div>
                      <p className="text-[11px] font-semibold text-rose-700 dark:text-rose-300">
                        {selectedTransaction.expiredNote ||
                          'Waktu tunggu habis, layar Teller dibuka untuk input ulang.'}
                      </p>
                    </div>
                  ) : isActiveQueueItem ? (
                    <div
                      className={`p-3 rounded-2xl border ${
                        isOverdueTopOp
                          ? 'bg-rose-500/12 border-rose-500/45'
                          : 'bg-amber-500/10 border-amber-500/30'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-500 text-white">
                            {isAwaitingSecond
                              ? 'MENUNGGU APPROVER KE-2'
                              : `MENUNGGU (${getLevelLabel(selectedTransaction.requiredLevel)})`}
                          </span>
                          {isOverdueTopOp ? (
                            <span className="px-2 py-0.5 rounded bg-rose-600 text-white text-[9px] font-extrabold">
                              OVERDUE / ESCALATED
                            </span>
                          ) : (
                            selectedTransaction.isEscalated && (
                              <span className="px-1.5 py-0.5 rounded bg-purple-600 text-white text-[9px] font-bold">
                                STAGE LANJUTAN
                              </span>
                            )
                          )}
                        </div>
                        <span
                          className={`font-mono text-sm font-extrabold ${
                            isOverdueTopOp || remSecDetail < 60
                              ? 'text-rose-600'
                              : 'text-amber-700 dark:text-amber-300'
                          }`}
                        >
                          {formatCountdown(remSecDetail)}
                        </span>
                      </div>

                      {!isOverdueTopOp && (
                        <div className="mt-2 pt-2 border-t border-black/5 dark:border-white/10 flex justify-end">
                          <button
                            type="button"
                            onClick={() => handleSimulateSlaBreach(selectedTransaction)}
                            className="text-[10px] font-bold text-rose-600 dark:text-rose-400 hover:underline"
                          >
                            Simulasi SLA Habis (00:00) →
                          </button>
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="flex items-center justify-between">
                      <StatusChip status={selectedTransaction.status} />
                      <span className={`text-[11px] ${mutedText}`}>
                        {selectedTransaction.outboxStatus}
                      </span>
                    </div>
                  )}
                </div>

                {/* Anti Self-Approval Banner */}
                {isSelfApproval && (
                  <div className="mt-2.5 p-3 rounded-xl bg-rose-600/15 border border-rose-500/40 text-rose-700 dark:text-rose-300 text-xs flex items-start gap-2">
                    <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5 text-rose-600" />
                    <div>
                      <div className="font-extrabold">
                        Self-Approval Dilarang: Anda adalah penginput transaksi ini.
                      </div>
                      <div className="text-[11px] opacity-85 mt-0.5">
                        NIP Anda ({currentUser.nip}) sama dengan Maker. Tombol Setuju dan Tolak
                        dinonaktifkan.
                      </div>
                    </div>
                  </div>
                )}

                {/* Dual-Channel Sync Banner & Simulation (TOP Operator Backoffice Web vs Mobile) */}
                {isTopOperator && (
                  <div
                    className={`mt-2.5 p-3 rounded-xl border text-xs space-y-2 ${
                      isWebProcessed
                        ? 'bg-sky-500/12 border-sky-500/40 text-sky-900 dark:text-sky-200'
                        : darkMode
                        ? 'bg-slate-950/70 border-slate-800'
                        : 'bg-slate-50 border-slate-200'
                    }`}
                  >
                    {isWebProcessed ? (
                      <div className="flex items-start gap-2">
                        <Server className="w-4 h-4 shrink-0 mt-0.5 text-sky-600 dark:text-sky-400" />
                        <div>
                          <div className="font-extrabold text-sky-700 dark:text-sky-300">
                            Sudah diproses melalui Backoffice Web TOP Operator.
                          </div>
                          <div className="text-[11px] opacity-85 mt-0.5">
                            Keputusan Kanal Web:{' '}
                            <strong>
                              {selectedTransaction.webDecision === 'APPROVED'
                                ? 'DISETUJUI'
                                : 'DITOLAK'}
                            </strong>{' '}
                            • Mode tampilan: <strong>Read-Only</strong>.
                          </div>
                        </div>
                      </div>
                    ) : (
                      isActiveQueueItem && (
                        <>
                          <div className="flex items-center justify-between">
                            <span className="text-[10px] font-bold uppercase tracking-wider text-blue-600 dark:text-sky-400">
                              Simulasi Sinkronisasi Dua Kanal (Web vs Mobile)
                            </span>
                          </div>
                          <div className="grid grid-cols-2 gap-2">
                            <button
                              type="button"
                              onClick={() =>
                                handleSimulateWebChannelProcess(selectedTransaction, 'APPROVED')
                              }
                              className="py-1.5 px-2.5 rounded-lg bg-sky-600/15 hover:bg-sky-600/25 text-sky-700 dark:text-sky-300 text-[10px] font-bold"
                            >
                              Simulasi Setuju via Web
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                handleSimulateWebChannelProcess(selectedTransaction, 'REJECTED')
                              }
                              className="py-1.5 px-2.5 rounded-lg bg-rose-600/15 hover:bg-rose-600/25 text-rose-700 dark:text-rose-300 text-[10px] font-bold"
                            >
                              Simulasi Tolak via Web
                            </button>
                          </div>
                        </>
                      )
                    )}
                  </div>
                )}

                {/* Dual Authorization (Four-Eyes) Status Banner */}
                {selectedTransaction.dualAuth && (
                  <div
                    className={`mt-2.5 p-3 rounded-xl border text-[11px] space-y-1 ${
                      isAwaitingSecond
                        ? 'bg-gradient-to-r from-amber-500/15 to-blue-500/15 border-blue-500/40'
                        : 'bg-indigo-500/10 border-indigo-500/30'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-extrabold text-blue-700 dark:text-sky-300">
                        Dual Authorization (Four-Eyes)
                      </span>
                      {isAwaitingSecond && (
                        <span className="px-2 py-0.5 rounded-full bg-amber-500 text-white text-[9px] font-extrabold">
                          Menunggu Approver ke-2
                        </span>
                      )}
                    </div>
                    <div>
                      Approver 1:{' '}
                      <strong>
                        {selectedTransaction.firstApproverName || 'Menunggu Approver 1'}
                      </strong>
                      {selectedTransaction.firstApproverMethod && (
                        <span className="opacity-75">
                          {' '}
                          ({selectedTransaction.firstApproverMethod} •{' '}
                          {formatTimeShort(selectedTransaction.firstApproverAt)})
                        </span>
                      )}
                    </div>
                    <div>
                      Approver 2:{' '}
                      <strong>
                        {selectedTransaction.status === 'approved'
                          ? 'Selesai Disetujui'
                          : 'Menunggu Pejabat ke-2'}
                      </strong>
                    </div>
                  </div>
                )}

                {/* Multi-Stage Approval History */}
                {selectedTransaction.stageHistory?.length > 0 && (
                  <div className="mt-2.5 p-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-[11px] space-y-1">
                    <div className="font-bold text-emerald-700 dark:text-emerald-300">
                      Riwayat Persetujuan Berjenjang (Staging):
                    </div>
                    {selectedTransaction.stageHistory.map((st, idx) => (
                      <div key={idx} className="text-[10px]">
                        • Stage {getLevelLabel(st.level)}: <strong>{st.approverName}</strong> (
                        {st.method})
                      </div>
                    ))}
                  </div>
                )}

                {/* Customer, Account, Amount & Credit Proposal Details */}
                <div className="mt-3 space-y-2 text-xs">
                  <div className="p-3 rounded-xl bg-slate-100/80 dark:bg-slate-800/70 flex items-center justify-between">
                    <div>
                      <div className={`text-[10px] uppercase ${mutedText}`}>
                        {selectedTransaction.creditInfo
                          ? 'Nominal Otorisasi / Rekomendasi'
                          : 'Nominal Transaksi'}
                      </div>
                      <div className="text-base font-extrabold text-[#0B1F3A] dark:text-amber-400">
                        {formatRupiahShort(selectedTransaction.amount)}
                      </div>
                    </div>
                    <div className="text-right">
                      <div className={`text-[10px] ${mutedText}`}>Plafon Anda</div>
                      <div className="text-[11px] font-bold">
                        {formatRupiah(currentUser?.limitPerTrx || 0)}
                      </div>
                    </div>
                  </div>

                  {selectedTransaction.creditInfo && (
                    <div
                      className={`p-3 rounded-xl border space-y-2.5 ${
                        darkMode
                          ? 'bg-blue-950/25 border-blue-800/60'
                          : 'bg-blue-50/70 border-blue-200/90'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-extrabold uppercase tracking-wider text-blue-700 dark:text-sky-400">
                          Ringkasan Analisis Kredit
                        </span>
                        <span className="px-2 py-0.5 rounded-md bg-blue-600/10 text-blue-700 dark:bg-sky-400/15 dark:text-sky-300 text-[10px] font-bold">
                          Tenor {selectedTransaction.creditInfo.tenorMonths} Bulan
                        </span>
                      </div>

                      <div className="grid grid-cols-2 gap-2">
                        <div
                          className={`p-2 rounded-lg border ${
                            darkMode ? 'bg-slate-900/90 border-slate-800' : 'bg-white border-blue-100'
                          }`}
                        >
                          <div className={`text-[10px] ${mutedText}`}>Nominal Pengajuan</div>
                          <div className="font-bold text-xs mt-0.5">
                            {formatRupiahShort(selectedTransaction.creditInfo.requestedAmount)}
                          </div>
                        </div>
                        <div
                          className={`p-2 rounded-lg border ${
                            darkMode ? 'bg-slate-900/90 border-slate-800' : 'bg-white border-blue-100'
                          }`}
                        >
                          <div className={`text-[10px] ${mutedText}`}>Rekomendasi Credit Analyst</div>
                          <div className="font-extrabold text-xs text-emerald-600 dark:text-emerald-400 mt-0.5">
                            {formatRupiahShort(selectedTransaction.creditInfo.analystRecommendedAmount)}
                          </div>
                        </div>
                        <div
                          className={`p-2 rounded-lg border ${
                            darkMode ? 'bg-slate-900/90 border-slate-800' : 'bg-white border-blue-100'
                          }`}
                        >
                          <div className={`text-[10px] ${mutedText}`}>Tenor Pembiayaan</div>
                          <div className="font-bold text-xs mt-0.5">
                            {selectedTransaction.creditInfo.tenorMonths} Bulan
                          </div>
                        </div>
                        <div
                          className={`p-2 rounded-lg border ${
                            darkMode ? 'bg-slate-900/90 border-slate-800' : 'bg-white border-blue-100'
                          }`}
                        >
                          <div className={`text-[10px] ${mutedText}`}>Nominal Angsuran / Bln</div>
                          <div className="font-bold text-xs text-[#0B1F3A] dark:text-amber-400 mt-0.5">
                            {formatRupiahShort(selectedTransaction.creditInfo.installmentAmount)}
                          </div>
                        </div>
                      </div>

                      {selectedTransaction.creditInfo.analystNote && (
                        <div
                          className={`p-2 rounded-lg text-[11px] leading-relaxed border ${
                            darkMode
                              ? 'bg-slate-900/70 border-slate-800 text-slate-300'
                              : 'bg-white/90 border-blue-100 text-slate-700'
                          }`}
                        >
                          <span className="font-bold text-[10px] uppercase tracking-wider text-blue-700 dark:text-sky-400 block mb-0.5">
                            Catatan Credit Analyst:
                          </span>
                          {selectedTransaction.creditInfo.analystNote}
                        </div>
                      )}
                    </div>
                  )}

                  <div className="grid grid-cols-2 gap-2">
                    <div className="p-2.5 rounded-xl border border-slate-200/70 dark:border-slate-800">
                      <div className={`text-[10px] ${mutedText}`}>Nasabah / Debitur</div>
                      <div className="font-semibold mt-0.5">
                        {selectedTransaction.customerName}
                      </div>
                      <div className="text-[10px] font-mono opacity-75">
                        Rek: {selectedTransaction.accountNumber}
                      </div>
                    </div>
                    <div className="p-2.5 rounded-xl border border-slate-200/70 dark:border-slate-800">
                      <div className={`text-[10px] ${mutedText}`}>Kantor Cabang</div>
                      <div className="font-semibold mt-0.5">
                        {getBranchLabel(selectedTransaction.branchId)}
                      </div>
                      <div className="text-[10px] opacity-75">
                        {formatTimeShort(selectedTransaction.createdAt)}
                      </div>
                    </div>
                  </div>

                  <div className="p-2.5 rounded-xl border border-slate-200/70 dark:border-slate-800">
                    <div className={`text-[10px] ${mutedText}`}>Pemohon (Maker)</div>
                    <div className="font-semibold mt-0.5">
                      {selectedTransaction.requestedBy} • NIP: {selectedTransaction.makerNip}
                    </div>
                  </div>

                  <div className="p-2.5 rounded-xl border border-slate-200/70 dark:border-slate-800">
                    <div className={`text-[10px] ${mutedText}`}>Keterangan & Rincian</div>
                    <div className="mt-0.5 leading-relaxed">
                      {selectedTransaction.description}
                    </div>
                  </div>

                  {/* Categorized Attachments Tabs */}
                  <div className="p-3 rounded-xl border border-slate-200/70 dark:border-slate-800 space-y-2.5">
                    <div className="flex items-center justify-between">
                      <div className={`text-[10px] font-bold uppercase tracking-wider ${mutedText}`}>
                        Lampiran Terkategori
                      </div>
                      <span className="text-[10px] text-blue-600 dark:text-sky-400 font-semibold">
                        Tap dokumen untuk preview
                      </span>
                    </div>

                    <div className="flex gap-1.5 overflow-x-auto no-scrollbar pb-1">
                      {ATTACHMENT_TABS.map((tabName) => {
                        const count = normalizedAttachmentsByTab[tabName]?.length || 0;
                        const active = attachmentCategoryTab === tabName;
                        return (
                          <button
                            key={tabName}
                            type="button"
                            onClick={() => setAttachmentCategoryTab(tabName)}
                            className={`px-2.5 py-1.5 rounded-lg text-[10px] font-bold whitespace-nowrap transition flex items-center gap-1 ${
                              active
                                ? 'bg-[#0B1F3A] text-white dark:bg-amber-400 dark:text-slate-950'
                                : darkMode
                                ? 'bg-slate-950 text-slate-400 border border-slate-800'
                                : 'bg-slate-100 text-slate-600'
                            }`}
                          >
                            <span>{tabName}</span>
                            <span
                              className={`px-1.5 py-0.2 rounded-full text-[9px] ${
                                active ? 'bg-white/20 text-current' : 'bg-slate-500/15'
                              }`}
                            >
                              {count}
                            </span>
                          </button>
                        );
                      })}
                    </div>

                    <div className="space-y-1.5">
                      {(normalizedAttachmentsByTab[attachmentCategoryTab] || []).length === 0 ? (
                        <div className={`p-3 rounded-xl border text-center text-[11px] ${mutedText}`}>
                          Tidak ada berkas pada kategori <strong>{attachmentCategoryTab}</strong>.
                        </div>
                      ) : (
                        normalizedAttachmentsByTab[attachmentCategoryTab].map((doc, dIdx) => (
                          <button
                            key={dIdx}
                            type="button"
                            onClick={() =>
                              setPreviewAttachment({
                                category: attachmentCategoryTab,
                                ...doc
                              })
                            }
                            className={`w-full px-2.5 py-2 rounded-lg border text-left flex items-center justify-between gap-2 transition active:scale-[0.99] ${
                              darkMode
                                ? 'bg-slate-950/70 border-slate-800 hover:border-sky-500/50'
                                : 'bg-slate-50/70 border-slate-200/90 hover:border-blue-400'
                            }`}
                          >
                            <div className="flex items-center gap-2 min-w-0">
                              <div className="w-6 h-6 rounded-md bg-blue-600/10 text-blue-600 dark:bg-sky-400/15 dark:text-sky-400 flex items-center justify-center shrink-0">
                                <FileText className="w-3.5 h-3.5" />
                              </div>
                              <div className="min-w-0">
                                <div className="text-[11px] font-semibold truncate">{doc.name}</div>
                                <div className={`text-[9px] truncate ${mutedText}`}>
                                  {doc.fileName} • {doc.size}
                                </div>
                              </div>
                            </div>
                            <span className="px-2 py-0.5 rounded-md bg-blue-600/10 text-blue-700 dark:bg-sky-400/15 dark:text-sky-300 text-[10px] font-bold flex items-center gap-1 shrink-0">
                              <Eye className="w-3 h-3" />
                              <span>Preview</span>
                            </span>
                          </button>
                        ))
                      )}
                    </div>
                  </div>

                  {selectedTransaction.rejectReason && (
                    <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-600 dark:text-rose-400 space-y-1">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-extrabold uppercase">
                          Alasan Penolakan • REJECTED (flg=2)
                        </span>
                        {selectedTransaction.stagingStopped && (
                          <span className="px-1.5 py-0.5 rounded bg-rose-600 text-white text-[9px] font-bold">
                            Stop Staging
                          </span>
                        )}
                      </div>
                      <div className="mt-0.5 font-medium">{selectedTransaction.rejectReason}</div>
                    </div>
                  )}
                </div>

                {/* Action Buttons */}
                {(isActiveQueueItem || isExpiredCbs || isWebProcessed) && (
                  <div className="mt-4 space-y-2">
                    <button
                      type="button"
                      disabled={!canActOnTicket}
                      onClick={() => handleInitiateApprove(selectedTransaction)}
                      className="w-full py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-400/40 disabled:text-slate-500 disabled:cursor-not-allowed text-white font-bold text-xs shadow-md transition flex items-center justify-center gap-1.5"
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      <span>
                        {isWebProcessed
                          ? 'TERKUNCI (SUDAH DIPROSES WEB)'
                          : isExpiredCbs
                          ? 'TIDAK TERSEDIA (EXPIRED flg=3)'
                          : isSameFirstApprover
                          ? 'MENUNGGU APPROVER KE-2 BERBEDA'
                          : selectedTransaction.dualAuth && selectedTransaction.firstApproverName
                          ? 'SETUJUI (APPROVER KE-2)'
                          : 'SETUJUI TRANSAKSI'}
                      </span>
                    </button>
                    <button
                      type="button"
                      disabled={!canActOnTicket}
                      onClick={() => {
                        setRejectReasonInput('');
                        setRejectReasonError('Alasan penolakan wajib diisi minimal 10 karakter.');
                        setRejectModalOpen(true);
                      }}
                      className="w-full py-2.5 rounded-xl border-2 border-rose-600 text-rose-600 hover:bg-rose-600/10 disabled:border-slate-300 disabled:text-slate-400 disabled:hover:bg-transparent disabled:cursor-not-allowed font-bold text-xs transition flex items-center justify-center gap-1.5"
                    >
                      <XCircle className="w-4 h-4" />
                      <span>TOLAK TRANSAKSI</span>
                    </button>
                  </div>
                )}
              </div>
            </div>
          );
        })()}

        {/* ======================================================================
            DOCUMENT PREVIEW MODAL
        ====================================================================== */}
        {previewAttachment && (
          <div className="absolute inset-0 z-50 bg-black/80 backdrop-blur-xs flex items-center justify-center p-4">
            <div
              className={`w-full rounded-3xl p-5 shadow-2xl border space-y-3.5 ${
                darkMode
                  ? 'bg-slate-900 border-slate-700 text-white'
                  : 'bg-white border-slate-200 text-slate-900'
              }`}
            >
              <div className="flex items-start justify-between gap-2 pb-2.5 border-b border-slate-200 dark:border-slate-800">
                <div className="min-w-0">
                  <span className="px-2 py-0.5 rounded-md bg-blue-600/10 text-blue-600 dark:text-sky-400 text-[10px] font-bold">
                    {previewAttachment.category}
                  </span>
                  <h4 className="text-sm font-bold mt-1 truncate">{previewAttachment.name}</h4>
                  <p className={`text-[10px] font-mono ${mutedText}`}>
                    {previewAttachment.fileName} • {previewAttachment.type} ({previewAttachment.size})
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setPreviewAttachment(null)}
                  className="p-1.5 rounded-full hover:bg-slate-200/50 dark:hover:bg-slate-800 shrink-0"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div
                className={`rounded-2xl border p-4 relative overflow-hidden ${
                  darkMode
                    ? 'bg-slate-950 border-slate-800'
                    : 'bg-gradient-to-br from-slate-100 via-blue-50/60 to-slate-100 border-slate-200'
                }`}
              >
                <div className="flex items-center justify-between mb-3">
                  <span className="text-[10px] font-mono uppercase tracking-wider px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 font-bold">
                    VERIFIED DOCUMENT
                  </span>
                  <span className="text-[10px] font-mono opacity-60">
                    {selectedTransaction?.id}
                  </span>
                </div>

                {previewAttachment.type === 'IMAGE' ? (
                  <div className="rounded-xl bg-gradient-to-br from-[#0B1F3A] via-[#13386B] to-[#1D5BB8] text-white p-4 shadow-inner space-y-2.5">
                    <div className="flex items-center justify-between border-b border-white/15 pb-2">
                      <span className="text-[10px] font-bold uppercase tracking-widest text-sky-200">
                        Pratinjau Citra Lampiran
                      </span>
                      <span className="text-[10px] font-mono bg-white/15 px-1.5 py-0.5 rounded">
                        HD • Watermarked
                      </span>
                    </div>
                    <div className="py-3 flex flex-col items-center justify-center text-center">
                      <div className="w-12 h-12 rounded-2xl bg-white/15 flex items-center justify-center mb-2">
                        <FileCheck2 className="w-6 h-6 text-sky-200" />
                      </div>
                      <div className="text-xs font-bold">{previewAttachment.name}</div>
                      <div className="text-[10px] text-sky-200/85 mt-0.5">
                        {selectedTransaction?.customerName}
                      </div>
                    </div>
                  </div>
                ) : (
                  <div
                    className={`rounded-xl border p-4 space-y-2 ${
                      darkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'
                    }`}
                  >
                    <div className="flex items-center gap-2 text-rose-600 font-bold text-xs">
                      <FileText className="w-4 h-4" />
                      <span>Dokumen PDF Resmi</span>
                    </div>
                    <div className="h-2 w-3/4 rounded bg-slate-300/60 dark:bg-slate-700" />
                    <div className="h-2 w-full rounded bg-slate-300/60 dark:bg-slate-700" />
                    <div className="h-2 w-5/6 rounded bg-slate-300/60 dark:bg-slate-700" />
                  </div>
                )}

                <div className="mt-3 pt-2.5 border-t border-slate-200/70 dark:border-slate-800 text-[11px] leading-relaxed">
                  <span className="font-bold block text-[10px] uppercase tracking-wider opacity-70 mb-0.5">
                    Metadata & Hasil Verifikasi:
                  </span>
                  {previewAttachment.summary}
                </div>
              </div>

              <button
                type="button"
                onClick={() => setPreviewAttachment(null)}
                className="w-full py-2.5 rounded-xl bg-[#0B1F3A] text-white text-xs font-bold"
              >
                Tutup Pratinjau
              </button>
            </div>
          </div>
        )}

        {/* ======================================================================
            REJECT REASON DIALOG (REAL-TIME >= 10 CHARS VALIDATION - FLOW 4.3)
        ====================================================================== */}
        {rejectModalOpen && (() => {
          const trimmedLen = rejectReasonInput.trim().length;
          const isReasonValid = trimmedLen >= 10;
          return (
            <div className="absolute inset-0 z-50 bg-black/70 flex items-center justify-center p-4">
              <form
                onSubmit={handleProceedRejectToPin}
                className={`w-full rounded-3xl p-5 shadow-2xl border ${
                  darkMode
                    ? 'bg-slate-900 border-slate-700 text-white'
                    : 'bg-white border-slate-200 text-slate-900'
                }`}
              >
                <h4 className="text-sm font-bold text-rose-600 flex items-center gap-1.5">
                  <XCircle className="w-4 h-4" />
                  <span>Tolak Permintaan Otorisasi</span>
                </h4>
                <p className={`text-xs mt-1 ${mutedText}`}>
                  Wajib diisi minimal 10 karakter, dilanjutkan konfirmasi Security PIN 6-Digit.
                </p>

                <textarea
                  rows={3}
                  value={rejectReasonInput}
                  onChange={(e) => {
                    const nextVal = e.target.value;
                    setRejectReasonInput(nextVal);
                    const len = nextVal.trim().length;
                    if (len < 10) {
                      setRejectReasonError(
                        `Alasan penolakan minimal 10 karakter (kurang ${10 - len} karakter lagi).`
                      );
                    } else {
                      setRejectReasonError('');
                    }
                  }}
                  placeholder="Tuliskan alasan penolakan secara lengkap (min. 10 karakter)..."
                  className={`w-full mt-3 p-3 rounded-xl border text-xs outline-none ${
                    !isReasonValid
                      ? 'border-rose-500/70 focus:border-rose-600'
                      : 'border-emerald-500/70 focus:border-emerald-600'
                  } ${
                    darkMode
                      ? 'bg-slate-950 text-white'
                      : 'bg-slate-50 text-slate-900'
                  }`}
                />

                <div className="flex items-center justify-between mt-1.5 gap-2">
                  <span className="text-[11px] text-rose-600 dark:text-rose-400 font-semibold">
                    {!isReasonValid
                      ? rejectReasonError ||
                        `Alasan penolakan minimal 10 karakter (saat ini ${trimmedLen} karakter).`
                      : ''}
                  </span>
                  <span
                    className={`text-[10px] font-mono shrink-0 ${
                      isReasonValid ? 'text-emerald-600 font-bold' : 'text-rose-500'
                    }`}
                  >
                    {trimmedLen}/10
                  </span>
                </div>

                <div className="flex gap-2 mt-4">
                  <button
                    type="button"
                    onClick={() => setRejectModalOpen(false)}
                    className={`flex-1 py-2.5 rounded-xl border text-xs font-semibold ${
                      darkMode ? 'border-slate-700' : 'border-slate-300'
                    }`}
                  >
                    Batal
                  </button>
                  <button
                    type="submit"
                    disabled={!isReasonValid}
                    className="flex-1 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 disabled:bg-slate-400/40 disabled:text-slate-500 disabled:cursor-not-allowed text-white text-xs font-bold transition"
                  >
                    Lanjut ke Security PIN
                  </button>
                </div>
              </form>
            </div>
          );
        })()}

        {/* ======================================================================
            HARDWARE FINGERPRINT & 6-DIGIT SECURITY PIN GATE MODAL
        ====================================================================== */}
        {authVerifyModal.open && (
          <div className="absolute inset-0 z-50 bg-black/75 backdrop-blur-[2px] flex items-end sm:items-center justify-center p-3">
            <div
              className={`w-full rounded-3xl p-5 shadow-2xl border text-center ${
                darkMode
                  ? 'bg-slate-900 border-slate-700 text-white'
                  : 'bg-white border-slate-200 text-slate-900'
              }`}
            >
              {authVerifyModal.mode === 'biometric' && authVerifyModal.allowFingerprint ? (
                <>
                  <div className="text-[10px] font-bold uppercase tracking-wider text-amber-500">
                    Autentikasi Fingerprint (Hardware TEE)
                  </div>
                  <h4 className="text-base font-bold mt-1">{authVerifyModal.title}</h4>
                  <p className={`text-xs mt-1 ${mutedText}`}>{authVerifyModal.subtitle}</p>

                  <div className="my-5 flex flex-col items-center">
                    <button
                      type="button"
                      onClick={handleBiometricTouchSuccess}
                      className={`w-20 h-20 rounded-full flex items-center justify-center border-2 transition ${
                        biometricScanning
                          ? 'border-emerald-500 bg-emerald-500/20 scale-105'
                          : 'border-amber-500/70 bg-amber-500/10 animate-pulse'
                      }`}
                    >
                      <Fingerprint
                        className={`w-10 h-10 ${
                          biometricScanning ? 'text-emerald-500' : 'text-amber-500'
                        }`}
                      />
                    </button>
                    <span className="text-[11px] font-medium mt-2.5">
                      {biometricScanning
                        ? 'Memverifikasi Fingerprint...'
                        : 'Sentuh sensor Fingerprint untuk menyetujui'}
                    </span>
                  </div>

                  <div className="space-y-2">
                    <button
                      type="button"
                      onClick={handleBiometricTouchSuccess}
                      className="w-full py-2.5 rounded-xl bg-[#0B1F3A] text-white text-xs font-bold"
                    >
                      Verifikasi Fingerprint
                    </button>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          setAuthVerifyModal((prev) => ({ ...prev, open: false }))
                        }
                        className={`flex-1 py-2.5 rounded-xl border text-xs font-semibold ${
                          darkMode ? 'border-slate-700' : 'border-slate-300'
                        }`}
                      >
                        Batal
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setAuthVerifyModal((prev) => ({ ...prev, mode: 'pin' }))
                        }
                        className={`flex-1 py-2.5 rounded-xl border text-xs font-semibold ${
                          darkMode
                            ? 'border-slate-700 text-amber-400'
                            : 'border-slate-300 text-[#0B1F3A]'
                        }`}
                      >
                        Gunakan PIN 6-Digit
                      </button>
                    </div>
                  </div>
                </>
              ) : (
                <form onSubmit={handlePinGateSubmit} className="text-left">
                  <div className="text-[10px] font-bold uppercase tracking-wider text-amber-500">
                    Otentikasi Security PIN 6-Digit
                  </div>
                  <h4 className="text-sm font-bold mt-0.5">{authVerifyModal.title}</h4>
                  <p className={`text-xs mt-1 ${mutedText}`}>{authVerifyModal.subtitle}</p>

                  {pinEntryError && (
                    <div className="mt-2 p-2 rounded-xl bg-rose-500/10 border border-rose-500/30 text-xs text-rose-500 font-semibold">
                      {pinEntryError}
                    </div>
                  )}

                  <input
                    type="password"
                    inputMode="numeric"
                    maxLength={6}
                    value={pinEntryInput}
                    onChange={(e) => {
                      setPinEntryInput(e.target.value.replace(/\D/g, ''));
                      setPinEntryError('');
                    }}
                    placeholder="••••••"
                    className={`w-full mt-3 px-4 py-3 rounded-xl border text-center tracking-[0.5em] text-lg font-bold outline-none ${
                      darkMode
                        ? 'bg-slate-950 border-slate-700 text-white'
                        : 'bg-slate-50 border-slate-300 text-slate-900'
                    }`}
                  />
                  <div className="text-[10px] opacity-65 mt-1 text-center">
                    Security PIN Demo Akun Aktif:{' '}
                    <span className="font-mono font-bold">{currentUser?.pin}</span> (Maks. 3x salah)
                  </div>

                  <div className="flex gap-2 mt-4">
                    <button
                      type="button"
                      onClick={() =>
                        setAuthVerifyModal((prev) => ({ ...prev, open: false }))
                      }
                      className={`flex-1 py-2.5 rounded-xl border text-xs font-semibold ${
                        darkMode ? 'border-slate-700' : 'border-slate-300'
                      }`}
                    >
                      Batal
                    </button>
                    <button
                      type="submit"
                      className="flex-1 py-2.5 rounded-xl bg-emerald-600 text-white text-xs font-bold"
                    >
                      Konfirmasi PIN
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        )}

        {/* ======================================================================
            TWO-TIER LOGOUT MODAL
        ====================================================================== */}
        {logoutModalOpen && (
          <div className="absolute inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-end sm:items-center justify-center p-3 sm:p-4">
            <div
              className={`w-full rounded-3xl p-5 shadow-2xl border ${
                darkMode
                  ? 'bg-slate-900 border-slate-700 text-white'
                  : 'bg-white border-slate-200 text-slate-900'
              }`}
            >
              <div className="w-12 h-12 mx-auto rounded-2xl bg-rose-500/12 border border-rose-500/25 flex items-center justify-center text-rose-600 dark:text-rose-400 mb-3">
                <LogOut className="w-6 h-6" />
              </div>
              <h4 className="text-sm font-extrabold text-center">Keluar dari Sesi Akun</h4>
              <p className={`text-xs mt-1 text-center leading-relaxed ${mutedText}`}>
                Pilih opsi keluar sesi yang sesuai dengan kebutuhan keamanan perangkat Anda.
              </p>

              <div className="space-y-2.5 mt-4">
                <button
                  type="button"
                  onClick={() => handleLogoutOption(false)}
                  className="w-full p-3 rounded-2xl bg-gradient-to-r from-[#0B1F3A] to-[#17427D] hover:brightness-110 active:scale-[0.99] text-white text-left transition flex items-center justify-between shadow-md"
                >
                  <div>
                    <div className="text-xs font-bold">Keluar Sesi Akun Saja</div>
                    <div className="text-[10px] text-sky-200/85 mt-0.5">
                      Perangkat tetap terikat ke {boundTenant?.companyId}
                    </div>
                  </div>
                  <ChevronRight className="w-4 h-4 text-sky-300 shrink-0" />
                </button>

                <button
                  type="button"
                  onClick={() => handleLogoutOption(true)}
                  className={`w-full p-3 rounded-2xl border text-left transition flex items-center justify-between active:scale-[0.99] ${
                    darkMode
                      ? 'bg-rose-950/35 border-rose-800/70 hover:bg-rose-950/60 text-rose-200'
                      : 'bg-rose-50/90 border-rose-200 hover:bg-rose-100/80 text-rose-900'
                  }`}
                >
                  <div>
                    <div className="text-xs font-bold text-rose-600 dark:text-rose-400">
                      Keluar & Lepas Company ID
                    </div>
                    <div className="text-[10px] opacity-80 mt-0.5">
                      Hapus ikatan institusi dari perangkat ini
                    </div>
                  </div>
                  <ChevronRight className="w-4 h-4 text-rose-500 shrink-0" />
                </button>

                <button
                  type="button"
                  onClick={() => setLogoutModalOpen(false)}
                  className={`w-full py-2.5 rounded-2xl border text-xs font-bold transition ${
                    darkMode
                      ? 'border-slate-700 hover:bg-slate-800 text-slate-300'
                      : 'border-slate-200 hover:bg-slate-100 text-slate-600'
                  }`}
                >
                  Batal
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* ========================================================================
          DESKTOP COMPANION GUIDE PANEL
      ======================================================================== */}
      <div
        className={`hidden lg:flex flex-col w-80 ml-8 p-6 rounded-3xl border shadow-xl ${
          darkMode
            ? 'bg-slate-900/90 border-slate-800 text-slate-200'
            : 'bg-white/90 border-slate-200/90 text-slate-800'
        }`}
      >
        <div className="flex items-center gap-2.5 pb-3 border-b border-slate-200 dark:border-slate-800">
          <div className="w-9 h-9 rounded-xl bg-[#0B1F3A] flex items-center justify-center">
            <Smartphone className="w-5 h-5 text-amber-400" />
          </div>
          <div>
            <h2 className="text-sm font-bold">TOP Authorize PRD v1.1</h2>
            <p className="text-[11px] opacity-70">Modul 1–5 Lengkap Sesuai PRD</p>
          </div>
        </div>

        <div className="mt-4 space-y-3 text-xs">
          <div className="font-bold uppercase tracking-wider text-[10px] text-amber-600 dark:text-amber-400">
            Skenario Pengujian Lengkap
          </div>

          <div
            className={`p-3 rounded-2xl border space-y-1.5 ${
              darkMode ? 'bg-slate-950 border-slate-800' : 'bg-slate-50 border-slate-200'
            }`}
          >
            <div className="font-bold text-[#0B1F3A] dark:text-amber-400">
              1. Keamanan Akun & Brute-Force
            </div>
            <p className="text-[11px] opacity-80">
              Hubungkan <strong>BPR-PRIMA</strong>. Uji 5x salah password atau 3x salah Security PIN 6-Digit untuk memicu layar <strong>Account & Device Locked</strong>, atau login <code>rina / rina123</code> untuk setup PIN wajib.
            </p>
          </div>

          <div
            className={`p-3 rounded-2xl border space-y-1.5 ${
              darkMode ? 'bg-slate-950 border-slate-800' : 'bg-slate-50 border-slate-200'
            }`}
          >
            <div className="font-bold text-[#0B1F3A] dark:text-amber-400">
              2. Antrean, Approval & Monitoring
            </div>
            <p className="text-[11px] opacity-80">
              Login <code>budi / budi123</code> atau <code>direksi / direksi123</code> untuk menguji CBS <code>STRICT_EXPIRY</code>, TOP Operator <code>ESCALATE_AND_PERSIST</code>, Dual Auth, serta filter Monitoring Sertifikat vs UMI.
            </p>
          </div>

          <div
            className={`p-3 rounded-2xl border space-y-1.5 ${
              darkMode ? 'bg-slate-950 border-slate-800' : 'bg-slate-50 border-slate-200'
            }`}
          >
            <div className="font-bold text-[#0B1F3A] dark:text-amber-400">
              3. Konsol Administrator
            </div>
            <p className="text-[11px] opacity-80">
              Login <code>admin / admin123</code> untuk mengelola saklar CBS/TOP Operator, SLA Menit/Jam, Reset PIN, Unlock akun, serta Manual Re-Trigger Log Outbox.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// TRANSACTION ITEM CARD COMPONENT (CBS STRICT_EXPIRY vs TOP OPERATOR PERSIST)
// ============================================================================
function TransactionCard({ trx, nowMs, branchLabel, cardSurface, mutedText, onClick }) {
  const isTopOperator = trx.source === 'TOP Operator';
  const isExpiredCbs = trx.status === 'expired';
  const isAwaitingSecond = trx.status === 'awaiting_second_approver';
  const isActiveItem = trx.status === 'pending' || isAwaitingSecond;
  const remSec = Math.max(0, Math.ceil((trx.expiresAt - nowMs) / 1000));
  const isOverdueTopOp =
    isTopOperator && isActiveItem && (trx.isOverdue || remSec === 0);
  const isUrgent = !isExpiredCbs && (isOverdueTopOp || remSec < 60);

  return (
    <div
      onClick={onClick}
      className={`p-3.5 rounded-2xl border shadow-2xs cursor-pointer transition active:scale-[0.99] ${cardSurface} ${
        isExpiredCbs
          ? 'border-rose-500/50 bg-rose-500/5 opacity-90'
          : isAwaitingSecond
          ? 'border-blue-500/60 ring-1 ring-amber-400/30'
          : isOverdueTopOp
          ? 'border-rose-600/80 ring-1 ring-rose-500/30'
          : isUrgent
          ? 'border-rose-500/60 ring-1 ring-rose-500/20'
          : 'hover:border-blue-400/60'
      }`}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <div className="flex items-center gap-1.5 flex-wrap">
            <span className="text-[10px] font-mono font-semibold opacity-60">{trx.id}</span>
            <span
              className={`px-1.5 py-0.5 rounded-md text-[9px] font-bold ${
                isTopOperator
                  ? 'bg-indigo-600/15 text-indigo-700 dark:bg-indigo-400/20 dark:text-indigo-200'
                  : 'bg-blue-600/10 text-blue-700 dark:bg-sky-400/15 dark:text-sky-300'
              }`}
            >
              {trx.source}
            </span>
            {isAwaitingSecond ? (
              <span className="px-2 py-0.5 rounded-md bg-gradient-to-r from-amber-500 to-blue-600 text-white text-[9px] font-extrabold">
                Menunggu Approver ke-2
              </span>
            ) : (
              trx.dualAuth && (
                <span className="px-1.5 py-0.5 rounded-md bg-indigo-500/12 text-indigo-600 dark:text-indigo-300 text-[9px] font-bold">
                  DUAL AUTH
                </span>
              )
            )}
            {isOverdueTopOp ? (
              <span className="px-1.5 py-0.5 rounded-md bg-rose-600 text-white text-[9px] font-extrabold">
                OVERDUE / ESCALATED
              </span>
            ) : (
              trx.isEscalated && (
                <span className="px-1.5 py-0.5 rounded-md bg-purple-500/12 text-purple-600 dark:text-purple-300 text-[9px] font-bold">
                  STAGE LANJUTAN
                </span>
              )
            )}
          </div>

          {isTopOperator && (
            <div className="mt-1">
              <span
                className={`inline-block px-2 py-0.5 rounded-md text-[9px] font-bold ${
                  isOverdueTopOp
                    ? 'bg-rose-600 text-white'
                    : 'bg-indigo-500/15 text-indigo-700 dark:text-indigo-300'
                }`}
              >
                {trx.productBadge || 'Approval Memorandum - Produk Sertifikat (SHM/SHGB)'}
              </span>
            </div>
          )}

          <div className="text-[13px] font-bold truncate mt-1">{trx.title}</div>
          <div className={`text-[11px] truncate mt-0.5 ${mutedText}`}>
            {trx.customerName} • {branchLabel}
          </div>
        </div>
        <span className="px-2 py-0.5 rounded-lg text-[9px] font-bold bg-slate-500/10 text-slate-700 dark:text-slate-300 shrink-0">
          {getLevelLabel(trx.requiredLevel)}
        </span>
      </div>

      {isAwaitingSecond && trx.firstApproverName && (
        <div className="mt-2.5 p-2 rounded-xl bg-amber-500/10 border border-blue-500/30 text-[10px] text-slate-700 dark:text-slate-200 flex items-center justify-between gap-2">
          <span className="truncate">
            <strong>Approver 1:</strong> {trx.firstApproverName}
          </span>
          <span className="px-1.5 py-0.5 rounded bg-blue-600/15 text-blue-700 dark:text-sky-300 font-bold shrink-0">
            Tahap 1 OK
          </span>
        </div>
      )}

      {isExpiredCbs && (
        <div className="mt-2.5 p-2 rounded-xl bg-rose-500/10 border border-rose-500/30 text-[10px] font-semibold text-rose-700 dark:text-rose-300">
          {trx.expiredNote || 'Waktu tunggu habis, layar Teller dibuka untuk input ulang.'}
        </div>
      )}

      <div className="flex items-center justify-between mt-3 pt-2.5 border-t border-slate-200/60 dark:border-slate-800/80">
        <span className="text-[13px] font-extrabold text-[#0B1F3A] dark:text-sky-300">
          {formatRupiahShort(trx.amount)}
        </span>
        {isExpiredCbs ? (
          <span className="px-2 py-0.5 rounded-lg text-[10px] font-extrabold bg-rose-600 text-white">
            EXPIRED (flg=3)
          </span>
        ) : isOverdueTopOp ? (
          <div className="flex items-center gap-1 px-2 py-0.5 rounded-lg text-[10px] font-bold bg-rose-600 text-white">
            <AlertTriangle className="w-3 h-3" />
            <span>OVERDUE / ESCALATED</span>
          </div>
        ) : (
          <div
            className={`flex items-center gap-1 px-2 py-0.5 rounded-lg text-[11px] font-mono font-bold ${
              isUrgent
                ? 'bg-rose-500/12 text-rose-600 dark:text-rose-400 animate-pulse'
                : 'bg-amber-500/12 text-amber-700 dark:text-amber-300'
            }`}
          >
            <Clock className="w-3 h-3" />
            <span>{formatCountdown(remSec)}</span>
          </div>
        )}
      </div>
    </div>
  );
}

// ============================================================================
// STATUS CHIP HELPER
// ============================================================================
function StatusChip({ status }) {
  if (status === 'approved') {
    return (
      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 shrink-0">
        APPROVED (flg=1)
      </span>
    );
  }
  if (status === 'awaiting_second_approver') {
    return (
      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-gradient-to-r from-amber-500 to-blue-600 text-white shrink-0">
        Menunggu Approver ke-2
      </span>
    );
  }
  if (status === 'web_processed') {
    return (
      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-sky-500/15 text-sky-700 dark:text-sky-300 shrink-0">
        PROSES VIA WEB
      </span>
    );
  }
  if (status === 'expired') {
    return (
      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-600 text-white shrink-0">
        EXPIRED (flg=3)
      </span>
    );
  }
  if (status === 'rejected') {
    return (
      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-500/15 text-rose-600 dark:text-rose-400 shrink-0">
        REJECTED (flg=2)
      </span>
    );
  }
  return (
    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-500/15 text-amber-600 dark:text-amber-400 shrink-0">
      TIME OUT
    </span>
  );
}

// ============================================================================
// ADMIN TAB 1: DASBOR ADMIN & SOURCE SYSTEM SWITCHES
// ============================================================================
function AdminDashboardTab({
  activeTenant,
  setTenants,
  pendingCount,
  branchCount,
  outboxLogs = [],
  onOpenGovernance,
  onOpenOutbox,
  darkMode,
  cardSurface,
  mutedText,
  showToast,
  onAudit
}) {
  const [sourceValidationError, setSourceValidationError] = useState('');

  const handleToggleSource = (field) => {
    setSourceValidationError('');
    const nextCbs = field === 'isCbsEnabled' ? !activeTenant.isCbsEnabled : activeTenant.isCbsEnabled;
    const nextTop =
      field === 'isTopOperatorEnabled'
        ? !activeTenant.isTopOperatorEnabled
        : activeTenant.isTopOperatorEnabled;

    if (!nextCbs && !nextTop) {
      const msg =
        'Validasi Sistem Sumber: Administrator tidak bisa mematikan kedua saklar sekaligus. Minimal 1 sistem sumber harus aktif.';
      setSourceValidationError(msg);
      showToast(msg, 'error');
      return;
    }

    setTenants((prev) =>
      prev.map((t) => (t.id === activeTenant.id ? { ...t, [field]: !t[field] } : t))
    );
    const label = field === 'isCbsEnabled' ? 'Core Banking System (CBS)' : 'TOP Operator Kredit';
    const stateLabel = !activeTenant[field] ? 'DIAKTIFKAN' : 'DINONAKTIFKAN';
    onAudit(`Saklar sistem sumber ${label} ${stateLabel} pada tenant ${activeTenant.companyId}`);
    showToast(`${label} ${stateLabel}. Tampilan Mode Pejabat diperbarui.`, 'success');
  };

  const needsReviewCount = outboxLogs.filter((o) => o.status === 'NEEDS_REVIEW').length;
  const retryingCount = outboxLogs.filter((o) => o.status === 'RETRYING').length;
  const sentCount = outboxLogs.filter((o) => o.status === 'SENT').length;

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3">
        <div className={`p-3.5 rounded-2xl border ${cardSurface}`}>
          <div className={`text-[11px] ${mutedText}`}>Antrean Aktif</div>
          <div className="text-2xl font-extrabold text-[#0B1F3A] dark:text-amber-400 mt-1">
            {pendingCount}
          </div>
          <div className="text-[10px] opacity-70">Poller Interval: 3 detik</div>
        </div>
        <div className={`p-3.5 rounded-2xl border ${cardSurface}`}>
          <div className={`text-[11px] ${mutedText}`}>Kantor Cabang Aktif</div>
          <div className="text-2xl font-extrabold text-emerald-600 mt-1">
            {branchCount}
          </div>
          <div className="text-[10px] opacity-70">Terdaftar pada institusi</div>
        </div>
      </div>

      <div className={`p-4 rounded-2xl border space-y-3 ${cardSurface}`}>
        <div className="flex items-start justify-between gap-2">
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-amber-600 dark:text-amber-400">
              Saklar Sistem Sumber (CBS & TOP Operator)
            </h3>
            <p className={`text-[11px] mt-0.5 ${mutedText}`}>
              Minimal 1 sistem sumber wajib aktif. Perubahan langsung menyembunyikan atau menampilkan tab & filter terkait di Mode Pejabat.
            </p>
          </div>
        </div>

        {sourceValidationError && (
          <div className="p-2.5 rounded-xl bg-rose-500/12 border border-rose-500/40 text-rose-600 dark:text-rose-400 text-[11px] font-semibold flex items-start gap-2">
            <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{sourceValidationError}</span>
          </div>
        )}

        <div className="flex items-center justify-between pt-1">
          <div className="pr-2">
            <div className="flex items-center gap-1.5">
              <span className="text-xs font-bold">Core Banking System (CBS)</span>
              <span
                className={`px-1.5 py-0.2 rounded text-[9px] font-bold ${
                  activeTenant.isCbsEnabled
                    ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400'
                    : 'bg-slate-500/15 text-slate-500'
                }`}
              >
                {activeTenant.isCbsEnabled ? 'AKTIF' : 'NONAKTIF'}
              </span>
            </div>
            <div className={`text-[10px] ${mutedText}`}>
              Mengatur Filter CBS, Tombol Tarik CBS, & Kartu EOD CBS di Mode Pejabat
            </div>
          </div>
          <button
            type="button"
            onClick={() => handleToggleSource('isCbsEnabled')}
            className={`w-11 h-6 rounded-full transition p-0.5 shrink-0 ${
              activeTenant.isCbsEnabled ? 'bg-emerald-600' : 'bg-slate-400/50'
            }`}
          >
            <div
              className={`w-5 h-5 rounded-full bg-white shadow transition-transform ${
                activeTenant.isCbsEnabled ? 'translate-x-5' : 'translate-x-0'
              }`}
            />
          </button>
        </div>

        <div className="flex items-center justify-between pt-2 border-t border-slate-200/60 dark:border-slate-800">
          <div className="pr-2">
            <div className="flex items-center gap-1.5">
              <span className="text-xs font-bold">TOP Operator (Kredit / Pembiayaan)</span>
              <span
                className={`px-1.5 py-0.2 rounded text-[9px] font-bold ${
                  activeTenant.isTopOperatorEnabled
                    ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400'
                    : 'bg-slate-500/15 text-slate-500'
                }`}
              >
                {activeTenant.isTopOperatorEnabled ? 'AKTIF' : 'NONAKTIF'}
              </span>
            </div>
            <div className={`text-[10px] ${mutedText}`}>
              Mengatur Filter TOP Operator, KPI AO, SLA Pipeline Kredit, & Pastdue DPD
            </div>
          </div>
          <button
            type="button"
            onClick={() => handleToggleSource('isTopOperatorEnabled')}
            className={`w-11 h-6 rounded-full transition p-0.5 shrink-0 ${
              activeTenant.isTopOperatorEnabled ? 'bg-emerald-600' : 'bg-slate-400/50'
            }`}
          >
            <div
              className={`w-5 h-5 rounded-full bg-white shadow transition-transform ${
                activeTenant.isTopOperatorEnabled ? 'translate-x-5' : 'translate-x-0'
              }`}
            />
          </button>
        </div>

        {/* Ringkasan Visibilitas Mode Pejabat */}
        <div
          className={`p-2.5 rounded-xl border text-[10px] space-y-1 ${
            darkMode ? 'bg-slate-950/70 border-slate-800' : 'bg-slate-50 border-slate-200'
          }`}
        >
          <div className="font-bold text-blue-600 dark:text-sky-400 uppercase tracking-wider">
            Sinkronisasi Visibilitas Mode Pejabat Saat Ini:
          </div>
          <div>
            • Filter Antrean:{' '}
            <strong>
              {[
                'Semua',
                activeTenant.isCbsEnabled ? 'CBS' : null,
                activeTenant.isTopOperatorEnabled ? 'TOP Operator' : null
              ]
                .filter(Boolean)
                .join(' • ')}
            </strong>
          </div>
          <div>
            • Modul Monitoring:{' '}
            <strong>
              {[
                activeTenant.isCbsEnabled ? 'Status EOD CBS' : null,
                activeTenant.isTopOperatorEnabled ? 'KPI AO, SLA Pipeline & Pastdue' : null
              ]
                .filter(Boolean)
                .join(' + ')}
            </strong>
          </div>
        </div>
      </div>

      <div className="space-y-2.5">
        <button
          type="button"
          onClick={onOpenOutbox}
          className={`w-full p-3.5 rounded-2xl border flex items-center justify-between text-left ${cardSurface}`}
        >
          <div className="flex items-center gap-3 min-w-0">
            <Send className="w-5 h-5 text-blue-600 dark:text-sky-400 shrink-0" />
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <span className="text-xs font-bold">Log Outbox & Manual Re-Trigger</span>
                {needsReviewCount > 0 && (
                  <span className="px-1.5 py-0.2 rounded bg-rose-600 text-white text-[9px] font-extrabold">
                    {needsReviewCount} NEEDS_REVIEW
                  </span>
                )}
              </div>
              <div className={`text-[10px] mt-0.5 ${mutedText}`}>
                SENT: {sentCount} • RETRYING: {retryingCount} • NEEDS_REVIEW: {needsReviewCount}
              </div>
            </div>
          </div>
          <ChevronRight className="w-4 h-4 opacity-50 shrink-0" />
        </button>

        <button
          type="button"
          onClick={onOpenGovernance}
          className={`w-full p-3.5 rounded-2xl border flex items-center justify-between text-left ${cardSurface}`}
        >
          <div className="flex items-center gap-3">
            <ShieldCheck className="w-5 h-5 text-amber-500" />
            <div>
              <div className="text-xs font-bold">Matriks Limit, Delegasi & Override</div>
              <div className={`text-[10px] ${mutedText}`}>
                Plafon L4-L6, Dual Auth, Delegasi & Kode Darurat
              </div>
            </div>
          </div>
          <ChevronRight className="w-4 h-4 opacity-50" />
        </button>
      </div>
    </div>
  );
}

// ============================================================================
// ADMIN TAB 2: MASTER 21 JENIS TRANSAKSI & SLA
// ============================================================================
function MasterTransactionTypesTab({
  transactionTypes,
  setTransactionTypes,
  darkMode,
  cardSurface,
  mutedText,
  showToast,
  onAudit
}) {
  const [sourceFilter, setSourceFilter] = useState('ALL');
  const [editingItem, setEditingItem] = useState(null);

  const filtered = transactionTypes.filter((item) =>
    sourceFilter === 'ALL' ? true : item.source === sourceFilter
  );

  const openEditForm = (item) => {
    setEditingItem({
      ...item,
      slaUnit: item.slaUnit || 'minutes',
      slaValue: item.slaValue ?? item.slaMinutes
    });
  };

  const handleSaveItem = (e) => {
    e.preventDefault();
    if (!editingItem) return;
    const numericVal = Number(editingItem.slaValue);
    if (editingItem.minThreshold < 0 || numericVal <= 0 || Number.isNaN(numericVal)) {
      showToast('Ambang nominal tidak boleh negatif dan batas SLA minimal 1.', 'error');
      return;
    }
    const unit = editingItem.slaUnit || 'minutes';
    const computedMinutes = unit === 'hours' ? numericVal * 60 : numericVal;
    const updatedRecord = {
      ...editingItem,
      slaValue: numericVal,
      slaUnit: unit,
      slaMinutes: computedMinutes
    };

    setTransactionTypes((prev) =>
      prev.map((t) => (t.id === updatedRecord.id ? updatedRecord : t))
    );
    const slaModeLabel =
      updatedRecord.source === 'CBS' ? 'STRICT_EXPIRY' : 'ESCALATE_AND_PERSIST';
    const unitText = unit === 'hours' ? `${numericVal} jam` : `${numericVal} menit`;
    onAudit(
      `Update konfigurasi modul ${updatedRecord.code} [${slaModeLabel}]: Aktif=${updatedRecord.active}, Batas SLA=${unitText}`
    );
    showToast(`Parameter ${updatedRecord.code} (${unitText}) diperbarui.`, 'success');
    setEditingItem(null);
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <div className="flex gap-1.5">
          {['ALL', 'CBS', 'TOP Operator'].map((src) => (
            <button
              key={src}
              type="button"
              onClick={() => setSourceFilter(src)}
              className={`px-3 py-1 rounded-full text-xs font-semibold ${
                sourceFilter === src
                  ? 'bg-[#0B1F3A] text-white'
                  : darkMode
                  ? 'bg-slate-900 text-slate-400 border border-slate-800'
                  : 'bg-white text-slate-600 border border-slate-200'
              }`}
            >
              {src === 'ALL' ? `Semua (${transactionTypes.length})` : src}
            </button>
          ))}
        </div>
      </div>

      {editingItem && (() => {
        const isCbsSource = editingItem.source === 'CBS';
        const slaModeBadge = isCbsSource ? 'STRICT_EXPIRY' : 'ESCALATE_AND_PERSIST';
        return (
          <form onSubmit={handleSaveItem} className={`p-4 rounded-2xl border space-y-3 ${cardSurface}`}>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5 flex-wrap">
                <span className="text-xs font-bold text-amber-600 dark:text-amber-400 font-mono">
                  {editingItem.code}
                </span>
                <span className="px-1.5 py-0.5 rounded bg-slate-500/15 text-[9px] font-bold">
                  {editingItem.source}
                </span>
              </div>
              <button type="button" onClick={() => setEditingItem(null)}>
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="text-xs font-semibold">{editingItem.name}</div>

            {/* A. Badge Informasi Mode SLA */}
            <div
              className={`p-2.5 rounded-xl border text-[11px] space-y-1 ${
                isCbsSource
                  ? 'bg-rose-500/10 border-rose-500/35 text-rose-800 dark:text-rose-200'
                  : 'bg-indigo-500/10 border-indigo-500/35 text-indigo-800 dark:text-indigo-200'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-[10px] font-bold uppercase tracking-wider opacity-80">
                  Mode Kebijakan SLA
                </span>
                <span
                  className={`px-2 py-0.5 rounded-md font-mono text-[10px] font-extrabold ${
                    isCbsSource
                      ? 'bg-rose-600 text-white'
                      : 'bg-indigo-600 text-white'
                  }`}
                >
                  {slaModeBadge}
                </span>
              </div>
              <p className="text-[10px] opacity-85 leading-relaxed">
                {isCbsSource
                  ? 'Kategori CBS: Jika waktu SLA habis, tiket otomatis EXPIRED (flg=3) dan layar Teller dibuka kembali untuk input ulang.'
                  : 'Kategori Kredit TOP Operator: Tidak auto-expired; tiket tetap di antrean dengan status OVERDUE / ESCALATED.'}
              </p>
            </div>

            {/* B. Input Ambang Nominal & Batas SLA (Menit / Jam) */}
            <div className="space-y-2">
              <div>
                <label className="block text-[10px] font-semibold mb-1">Ambang Min (Rp)</label>
                <input
                  type="number"
                  value={editingItem.minThreshold}
                  onChange={(e) =>
                    setEditingItem({ ...editingItem, minThreshold: Number(e.target.value) })
                  }
                  className={`w-full px-2.5 py-2 rounded-xl border text-xs ${
                    darkMode ? 'bg-slate-950 border-slate-700' : 'bg-slate-50 border-slate-300'
                  }`}
                />
              </div>

              <div>
                <label className="block text-[10px] font-semibold mb-1">
                  Batas SLA (Menit / Jam)
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="number"
                    min={1}
                    value={editingItem.slaValue}
                    onChange={(e) =>
                      setEditingItem({ ...editingItem, slaValue: e.target.value })
                    }
                    className={`w-full px-2.5 py-2 rounded-xl border text-xs font-bold ${
                      darkMode ? 'bg-slate-950 border-slate-700' : 'bg-slate-50 border-slate-300'
                    }`}
                  />
                  <select
                    value={editingItem.slaUnit || 'minutes'}
                    onChange={(e) =>
                      setEditingItem({ ...editingItem, slaUnit: e.target.value })
                    }
                    className={`w-full px-2.5 py-2 rounded-xl border text-xs font-semibold ${
                      darkMode ? 'bg-slate-950 border-slate-700' : 'bg-slate-50 border-slate-300'
                    }`}
                  >
                    <option value="minutes">Menit</option>
                    <option value="hours">Jam</option>
                  </select>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between text-xs pt-1">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={editingItem.active}
                  onChange={(e) => setEditingItem({ ...editingItem, active: e.target.checked })}
                />
                <span>Modul Aktif</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={editingItem.requireBiometric}
                  onChange={(e) =>
                    setEditingItem({ ...editingItem, requireBiometric: e.target.checked })
                  }
                />
                <span>Wajib Sidik Jari</span>
              </label>
            </div>

            <button
              type="submit"
              className="w-full py-2.5 rounded-xl bg-[#0B1F3A] text-white text-xs font-bold"
            >
              Simpan Parameter Modul
            </button>
          </form>
        );
      })()}

      <div className="space-y-2">
        {filtered.map((item) => {
          const isCbs = item.source === 'CBS';
          const slaDisplay =
            item.slaUnit === 'hours'
              ? `${item.slaValue || Math.round(item.slaMinutes / 60)} jam`
              : `${item.slaValue || item.slaMinutes} mnt`;
          return (
            <div
              key={item.id}
              onClick={() => openEditForm(item)}
              className={`p-3 rounded-2xl border cursor-pointer flex items-center justify-between gap-2 ${cardSurface}`}
            >
              <div className="min-w-0">
                <div className="flex items-center gap-1.5 flex-wrap">
                  <span className="font-mono text-[10px] font-bold text-blue-600 dark:text-blue-400">
                    {item.code}
                  </span>
                  <span
                    className={`px-1.5 py-0.2 rounded font-mono text-[8px] font-extrabold ${
                      isCbs
                        ? 'bg-rose-500/12 text-rose-600 dark:text-rose-400'
                        : 'bg-indigo-500/12 text-indigo-600 dark:text-indigo-300'
                    }`}
                  >
                    {isCbs ? 'STRICT_EXPIRY' : 'ESCALATE_AND_PERSIST'}
                  </span>
                  <span
                    className={`px-1.5 py-0.2 rounded text-[9px] font-bold ${
                      item.active
                        ? 'bg-emerald-500/15 text-emerald-600'
                        : 'bg-slate-500/15 text-slate-500'
                    }`}
                  >
                    {item.active ? 'AKTIF' : 'NONAKTIF'}
                  </span>
                </div>
                <div className="text-xs font-semibold truncate mt-0.5">{item.name}</div>
                <div className={`text-[10px] ${mutedText}`}>
                  Min: {formatRupiahShort(item.minThreshold)} • SLA: <strong>{slaDisplay}</strong> •{' '}
                  {item.requireBiometric ? 'Sidik Jari Wajib' : 'Security PIN Cukup'}
                </div>
              </div>
              <Pencil className="w-3.5 h-3.5 opacity-50 shrink-0" />
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ============================================================================
// ADMIN TAB 3: DIREKTORI PENGGUNA, RESET PIN & UNLOCK
// ============================================================================
function AdminUserDirectoryTab({
  users,
  setUsers,
  branches,
  activeTenantId,
  currentUserId,
  darkMode,
  cardSurface,
  mutedText,
  showToast,
  onAudit
}) {
  const [searchQuery, setSearchQuery] = useState('');
  const [showAddForm, setShowAddForm] = useState(false);
  const [actionConfirmBanner, setActionConfirmBanner] = useState(null);
  const [nip, setNip] = useState('');
  const [fullName, setFullName] = useState('');
  const [username, setUsername] = useState('');
  const [role, setRole] = useState('SUPERVISOR');
  const [level, setLevel] = useState(4);
  const [limitPerTrx, setLimitPerTrx] = useState(50000000);
  const [selectedBranchIds, setSelectedBranchIds] = useState([]);

  const [editingUserId, setEditingUserId] = useState(null);
  const [editFullName, setEditFullName] = useState('');
  const [editUsername, setEditUsername] = useState('');
  const [editRole, setEditRole] = useState('SUPERVISOR');
  const [editLevel, setEditLevel] = useState(4);
  const [editLimitPerTrx, setEditLimitPerTrx] = useState(0);
  const [editSelectedBranchIds, setEditSelectedBranchIds] = useState([]);

  const tenantUsers = users.filter(
    (u) =>
      u.tenantIds.includes(activeTenantId) &&
      (u.fullName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        u.nip.includes(searchQuery) ||
        u.username.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  const handleResetPin = (targetUser) => {
    setUsers((prev) =>
      prev.map((u) =>
        u.id === targetUser.id
          ? { ...u, pin: '', requires_pin_setup: true, pinFailedAttempts: 0 }
          : u
      )
    );
    const confirmMsg = `Reset PIN berhasil untuk ${targetUser.fullName} (NIP: ${targetUser.nip}). Status requires_pin_setup = true diaktifkan.`;
    setActionConfirmBanner({ type: 'reset_pin', message: confirmMsg });
    onAudit(`Reset PIN pejabat ${targetUser.fullName} (NIP: ${targetUser.nip}) -> requires_pin_setup = true`);
    showToast(confirmMsg, 'success');
  };

  const handleUnlockDevice = (targetUser) => {
    setUsers((prev) =>
      prev.map((u) =>
        u.id === targetUser.id
          ? {
              ...u,
              status: 'ACTIVE',
              lockedDevice: false,
              lockReason: '',
              failedAttempts: 0,
              pinFailedAttempts: 0
            }
          : u
      )
    );
    const confirmMsg = `Akses login & perangkat untuk ${targetUser.fullName} (NIP: ${targetUser.nip}) telah dipulihkan (ACTIVE).`;
    setActionConfirmBanner({ type: 'unlock', message: confirmMsg });
    onAudit(`Unlock perangkat & akun ${targetUser.fullName} (NIP: ${targetUser.nip})`);
    showToast(confirmMsg, 'success');
  };

  const handleCreateUser = (e) => {
    e.preventDefault();
    if (!nip.trim() || !fullName.trim() || !username.trim()) {
      showToast('NIP, Nama Lengkap, dan Username wajib diisi.', 'error');
      return;
    }
    if (
      users.some(
        (u) =>
          u.nip === nip.trim() || u.username.toLowerCase() === username.trim().toLowerCase()
      )
    ) {
      showToast('NIP atau Username sudah terdaftar (harus unik).', 'error');
      return;
    }
    const assigned = selectedBranchIds.length > 0 ? selectedBranchIds : [branches[0]?.id];
    const newUser = {
      id: `u-${Date.now()}`,
      nip: nip.trim(),
      fullName: fullName.trim(),
      username: username.trim(),
      password: 'user123',
      pin: '',
      requires_pin_setup: true,
      role,
      level: Number(level),
      tenantIds: [activeTenantId],
      branchIds: assigned,
      limitPerTrx: Number(limitPerTrx),
      limitDaily: Number(limitPerTrx) * 5,
      status: 'ACTIVE',
      lockedDevice: false,
      lockReason: '',
      failedAttempts: 0,
      pinFailedAttempts: 0,
      twoFactorEnabled: false,
      biometricEnabled: true,
      ringtone: 'Chime'
    };
    setUsers((prev) => [...prev, newUser]);
    onAudit(
      `Menambahkan pejabat baru ${newUser.fullName} (NIP: ${newUser.nip}, Role: ${newUser.role})`
    );
    showToast('Pejabat baru ditambahkan (Password default: user123).', 'success');
    setShowAddForm(false);
    setNip('');
    setFullName('');
    setUsername('');
  };

  const handleStartEdit = (targetUser) => {
    setShowAddForm(false);
    setEditingUserId(targetUser.id);
    setEditFullName(targetUser.fullName);
    setEditUsername(targetUser.username);
    setEditRole(targetUser.role);
    setEditLevel(targetUser.level);
    setEditLimitPerTrx(targetUser.limitPerTrx);
    setEditSelectedBranchIds(targetUser.branchIds || []);
  };

  const handleCancelEdit = () => {
    setEditingUserId(null);
  };

  const handleSaveEdit = (e) => {
    e.preventDefault();
    if (!editFullName.trim() || !editUsername.trim()) {
      showToast('Nama Lengkap dan Username wajib diisi.', 'error');
      return;
    }
    if (
      users.some(
        (u) =>
          u.id !== editingUserId &&
          u.username.toLowerCase() === editUsername.trim().toLowerCase()
      )
    ) {
      showToast('Username sudah digunakan pejabat lain (harus unik).', 'error');
      return;
    }
    const targetUser = users.find((u) => u.id === editingUserId);
    setUsers((prev) =>
      prev.map((u) =>
        u.id === editingUserId
          ? {
              ...u,
              fullName: editFullName.trim(),
              username: editUsername.trim(),
              role: editRole,
              level: Number(editLevel),
              limitPerTrx: Number(editLimitPerTrx),
              limitDaily: Number(editLimitPerTrx) * 5,
              branchIds:
                editSelectedBranchIds.length > 0 ? editSelectedBranchIds : u.branchIds
            }
          : u
      )
    );
    onAudit(
      `Mengubah data pejabat ${editFullName.trim()} (NIP: ${targetUser?.nip}) -> Role: ${editRole}, Plafon: ${formatRupiah(
        Number(editLimitPerTrx)
      )}`
    );
    showToast('Perubahan data pejabat berhasil disimpan.', 'success');
    setEditingUserId(null);
  };

  return (
    <div className="space-y-3">
      <div className="flex gap-2">
        <div className="relative flex-1">
          <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 opacity-50" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari NIP atau nama pejabat..."
            className={`w-full pl-8 pr-3 py-2 rounded-xl border text-xs outline-none ${
              darkMode ? 'bg-slate-900 border-slate-800 text-white' : 'bg-white border-slate-200'
            }`}
          />
        </div>
        <button
          type="button"
          onClick={() => {
            setEditingUserId(null);
            setShowAddForm(!showAddForm);
          }}
          className="px-3 py-2 rounded-xl bg-[#0B1F3A] text-white text-xs font-bold shrink-0"
        >
          {showAddForm ? 'Tutup' : '+ Tambah'}
        </button>
      </div>

      {actionConfirmBanner && (
        <div className="p-3 rounded-2xl bg-emerald-500/12 border border-emerald-500/40 text-emerald-800 dark:text-emerald-200 text-xs flex items-start justify-between gap-2">
          <div className="flex items-start gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-emerald-600" />
            <span className="font-semibold leading-snug">{actionConfirmBanner.message}</span>
          </div>
          <button
            type="button"
            onClick={() => setActionConfirmBanner(null)}
            className="opacity-70 hover:opacity-100"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {showAddForm && (
        <form onSubmit={handleCreateUser} className={`p-4 rounded-2xl border space-y-2.5 ${cardSurface}`}>
          <div className="text-xs font-bold text-amber-600">Tambah Pejabat Baru</div>
          <div className="grid grid-cols-2 gap-2">
            <input
              type="text"
              placeholder="NIP (unik)"
              value={nip}
              onChange={(e) => setNip(e.target.value)}
              className={`px-3 py-2 rounded-xl border text-xs ${
                darkMode ? 'bg-slate-950 border-slate-700' : 'bg-slate-50 border-slate-300'
              }`}
            />
            <input
              type="text"
              placeholder="Username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className={`px-3 py-2 rounded-xl border text-xs ${
                darkMode ? 'bg-slate-950 border-slate-700' : 'bg-slate-50 border-slate-300'
              }`}
            />
          </div>
          <input
            type="text"
            placeholder="Nama Lengkap & Gelar"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            className={`w-full px-3 py-2 rounded-xl border text-xs ${
              darkMode ? 'bg-slate-950 border-slate-700' : 'bg-slate-50 border-slate-300'
            }`}
          />
          <div className="grid grid-cols-2 gap-2">
            <select
              value={role}
              onChange={(e) => {
                const r = e.target.value;
                setRole(r);
                setLevel(r === 'SUPERVISOR' ? 4 : r === 'PINCAB' ? 5 : r === 'DIREKSI' ? 6 : 9);
              }}
              className={`px-2.5 py-2 rounded-xl border text-xs ${
                darkMode ? 'bg-slate-950 border-slate-700' : 'bg-slate-50 border-slate-300'
              }`}
            >
              <option value="SUPERVISOR">SUPERVISOR (L4)</option>
              <option value="PINCAB">PINCAB (L5)</option>
              <option value="DIREKSI">DIREKSI (L6)</option>
              <option value="ADMIN">ADMIN</option>
            </select>
            <input
              type="number"
              placeholder="Plafon Per Trx (Rp)"
              value={limitPerTrx}
              onChange={(e) => setLimitPerTrx(e.target.value)}
              className={`px-2.5 py-2 rounded-xl border text-xs ${
                darkMode ? 'bg-slate-950 border-slate-700' : 'bg-slate-50 border-slate-300'
              }`}
            />
          </div>
          <div className="flex flex-wrap gap-2 text-[11px]">
            {branches.map((b) => (
              <label key={b.id} className="flex items-center gap-1">
                <input
                  type="checkbox"
                  checked={selectedBranchIds.includes(b.id)}
                  onChange={() =>
                    setSelectedBranchIds((prev) =>
                      prev.includes(b.id) ? prev.filter((x) => x !== b.id) : [...prev, b.id]
                    )
                  }
                />
                <span>{b.code}</span>
              </label>
            ))}
          </div>
          <button type="submit" className="w-full py-2.5 rounded-xl bg-emerald-600 text-white text-xs font-bold">
            Simpan Pejabat
          </button>
        </form>
      )}

      <div className="space-y-2.5">
        {tenantUsers.map((u) => {
          const isUserLocked = Boolean(u.lockedDevice || u.status === 'LOCKED');

          if (editingUserId === u.id) {
            return (
              <form
                key={u.id}
                onSubmit={handleSaveEdit}
                className={`p-4 rounded-2xl border space-y-2.5 ${cardSurface} border-amber-500/60 ring-1 ring-amber-500/20`}
              >
                <div className="flex items-center justify-between">
                  <div className="text-xs font-bold text-amber-600">
                    Edit Pejabat • NIP {u.nip}
                  </div>
                  <button
                    type="button"
                    onClick={handleCancelEdit}
                    className="p-1 rounded-lg opacity-60 hover:opacity-100"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="text"
                    disabled
                    value={u.nip}
                    className={`px-3 py-2 rounded-xl border text-xs opacity-60 cursor-not-allowed ${
                      darkMode ? 'bg-slate-950 border-slate-700' : 'bg-slate-100 border-slate-300'
                    }`}
                  />
                  <input
                    type="text"
                    placeholder="Username"
                    value={editUsername}
                    onChange={(e) => setEditUsername(e.target.value)}
                    className={`px-3 py-2 rounded-xl border text-xs ${
                      darkMode ? 'bg-slate-950 border-slate-700' : 'bg-slate-50 border-slate-300'
                    }`}
                  />
                </div>
                <input
                  type="text"
                  placeholder="Nama Lengkap & Gelar"
                  value={editFullName}
                  onChange={(e) => setEditFullName(e.target.value)}
                  className={`w-full px-3 py-2 rounded-xl border text-xs ${
                    darkMode ? 'bg-slate-950 border-slate-700' : 'bg-slate-50 border-slate-300'
                  }`}
                />
                <div className="grid grid-cols-2 gap-2">
                  <select
                    value={editRole}
                    onChange={(e) => {
                      const r = e.target.value;
                      setEditRole(r);
                      setEditLevel(r === 'SUPERVISOR' ? 4 : r === 'PINCAB' ? 5 : r === 'DIREKSI' ? 6 : 9);
                    }}
                    className={`px-2.5 py-2 rounded-xl border text-xs ${
                      darkMode ? 'bg-slate-950 border-slate-700' : 'bg-slate-50 border-slate-300'
                    }`}
                  >
                    <option value="SUPERVISOR">SUPERVISOR (L4)</option>
                    <option value="PINCAB">PINCAB (L5)</option>
                    <option value="DIREKSI">DIREKSI (L6)</option>
                    <option value="ADMIN">ADMIN</option>
                  </select>
                  <input
                    type="number"
                    placeholder="Plafon Per Trx (Rp)"
                    value={editLimitPerTrx}
                    onChange={(e) => setEditLimitPerTrx(e.target.value)}
                    className={`px-2.5 py-2 rounded-xl border text-xs ${
                      darkMode ? 'bg-slate-950 border-slate-700' : 'bg-slate-50 border-slate-300'
                    }`}
                  />
                </div>
                <div className="flex flex-wrap gap-2 text-[11px]">
                  {branches.map((b) => (
                    <label key={b.id} className="flex items-center gap-1">
                      <input
                        type="checkbox"
                        checked={editSelectedBranchIds.includes(b.id)}
                        onChange={() =>
                          setEditSelectedBranchIds((prev) =>
                            prev.includes(b.id) ? prev.filter((x) => x !== b.id) : [...prev, b.id]
                          )
                        }
                      />
                      <span>{b.code}</span>
                    </label>
                  ))}
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={handleCancelEdit}
                    className={`flex-1 py-2.5 rounded-xl text-xs font-bold border ${
                      darkMode ? 'border-slate-700 text-slate-300' : 'border-slate-300 text-slate-600'
                    }`}
                  >
                    Batal
                  </button>
                  <button
                    type="submit"
                    className="flex-1 py-2.5 rounded-xl bg-emerald-600 text-white text-xs font-bold"
                  >
                    Simpan Perubahan
                  </button>
                </div>
              </form>
            );
          }

          return (
            <div
              key={u.id}
              className={`p-3.5 rounded-2xl border space-y-2.5 ${cardSurface} ${
                isUserLocked ? 'border-rose-500/60 ring-1 ring-rose-500/20' : ''
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="w-9 h-9 rounded-full bg-[#0B1F3A] text-white font-bold text-xs flex items-center justify-center shrink-0">
                    {getInitials(u.fullName)}
                  </div>
                  <div className="min-w-0">
                    <div className="text-xs font-bold truncate">{u.fullName}</div>
                    <div className={`text-[10px] ${mutedText}`}>
                      NIP: {u.nip} • @{u.username} • {getLevelLabel(u.level)}
                    </div>
                    <div className="text-[10px] text-amber-600 dark:text-amber-400 font-semibold">
                      Plafon: {formatRupiah(u.limitPerTrx)}
                    </div>
                  </div>
                </div>
                <div className="flex flex-col items-end gap-1 shrink-0">
                  {isUserLocked ? (
                    <span className="px-2 py-0.5 rounded bg-rose-600 text-white text-[9px] font-extrabold">
                      LOCKED
                    </span>
                  ) : (
                    <span className="px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 text-[9px] font-bold">
                      ACTIVE
                    </span>
                  )}
                  {u.requires_pin_setup && (
                    <span className="px-2 py-0.5 rounded bg-amber-500/15 text-amber-700 dark:text-amber-300 text-[9px] font-bold">
                      requires_pin_setup
                    </span>
                  )}
                </div>
              </div>

              {isUserLocked && (
                <div className="p-2 rounded-xl bg-rose-500/10 border border-rose-500/30 text-[10px] text-rose-700 dark:text-rose-300">
                  <strong>Alasan Terkunci:</strong>{' '}
                  {u.lockReason ||
                    (u.pinFailedAttempts >= 3
                      ? 'Salah input Security PIN 6-Digit 3 kali berturut-turut.'
                      : 'Gagal login password 5 kali berturut-turut.')}
                </div>
              )}

              <div className="flex gap-2 pt-2 border-t border-slate-200/60 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => handleStartEdit(u)}
                  className={`flex-1 py-2 rounded-xl text-[11px] font-bold flex items-center justify-center gap-1.5 transition border ${
                    darkMode
                      ? 'border-slate-700 text-slate-200 hover:bg-slate-800'
                      : 'border-slate-300 text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  <Pencil className="w-3.5 h-3.5" />
                  <span>Edit</span>
                </button>

                {u.id !== currentUserId && (
                  <button
                    type="button"
                    onClick={() => handleResetPin(u)}
                    className="flex-1 py-2 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 text-amber-800 dark:text-amber-300 text-[11px] font-bold flex items-center justify-center gap-1.5 transition"
                  >
                    <KeyRound className="w-3.5 h-3.5" />
                    <span>Reset PIN</span>
                  </button>
                )}

                {u.id !== currentUserId && isUserLocked && (
                  <button
                    type="button"
                    onClick={() => handleUnlockDevice(u)}
                    className="flex-1 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-[11px] font-bold flex items-center justify-center gap-1.5 shadow-xs transition"
                  >
                    <Unlock className="w-3.5 h-3.5" />
                    <span>Buka Kunci (Unlock)</span>
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ============================================================================
// ADMIN TAB 4: LOG OUTBOX & MANUAL RE-TRIGGER
// ============================================================================
function OutboxMonitorTab({
  outboxLogs,
  setOutboxLogs,
  darkMode,
  cardSurface,
  mutedText,
  showToast,
  onAudit
}) {
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [retryingIds, setRetryingIds] = useState({});

  const sentCount = outboxLogs.filter((o) => o.status === 'SENT').length;
  const retryingCount = outboxLogs.filter((o) => o.status === 'RETRYING').length;
  const needsReviewCount = outboxLogs.filter((o) => o.status === 'NEEDS_REVIEW').length;

  const filtered = outboxLogs.filter((o) =>
    statusFilter === 'ALL' ? true : o.status === statusFilter
  );

  const handleManualReTrigger = (item) => {
    setRetryingIds((prev) => ({ ...prev, [item.id]: true }));
    setOutboxLogs((prev) =>
      prev.map((o) =>
        o.id === item.id
          ? {
              ...o,
              status: 'RETRYING',
              attempts: o.attempts + 1,
              updatedAt: new Date().toISOString()
            }
          : o
      )
    );
    showToast(`Mengirim ulang callback ${item.id} (${item.requestId})...`, 'info');

    setTimeout(() => {
      setOutboxLogs((prev) =>
        prev.map((o) =>
          o.id === item.id
            ? {
                ...o,
                status: 'SENT',
                httpCode: '200 OK (Manual ACK)',
                lastError: null,
                updatedAt: new Date().toISOString()
              }
            : o
        )
      );
      setRetryingIds((prev) => ({ ...prev, [item.id]: false }));
      onAudit(
        'CONFIG_UPDATE',
        item.requestId,
        `Manual Re-Trigger Outbox ${item.id} berhasil terkirim (SENT • 200 OK)`
      );
      showToast(`Callback ${item.id} (${item.requestId}) berhasil terkirim (SENT).`, 'success');
    }, 600);
  };

  return (
    <div className="space-y-3">
      {/* Status Summary Cards */}
      <div className="grid grid-cols-3 gap-2">
        <button
          type="button"
          onClick={() => setStatusFilter(statusFilter === 'SENT' ? 'ALL' : 'SENT')}
          className={`p-2.5 rounded-2xl border text-left transition ${
            statusFilter === 'SENT'
              ? 'border-emerald-500 bg-emerald-500/15'
              : cardSurface
          }`}
        >
          <div className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400">SENT</div>
          <div className="text-lg font-extrabold mt-0.5">{sentCount}</div>
          <div className={`text-[9px] ${mutedText}`}>Terkirim ACK</div>
        </button>

        <button
          type="button"
          onClick={() => setStatusFilter(statusFilter === 'RETRYING' ? 'ALL' : 'RETRYING')}
          className={`p-2.5 rounded-2xl border text-left transition ${
            statusFilter === 'RETRYING'
              ? 'border-amber-500 bg-amber-500/15'
              : cardSurface
          }`}
        >
          <div className="text-[10px] font-bold text-amber-600 dark:text-amber-400">
            RETRYING
          </div>
          <div className="text-lg font-extrabold mt-0.5">{retryingCount}</div>
          <div className={`text-[9px] ${mutedText}`}>Antre Ulang</div>
        </button>

        <button
          type="button"
          onClick={() =>
            setStatusFilter(statusFilter === 'NEEDS_REVIEW' ? 'ALL' : 'NEEDS_REVIEW')
          }
          className={`p-2.5 rounded-2xl border text-left transition ${
            statusFilter === 'NEEDS_REVIEW'
              ? 'border-rose-500 bg-rose-500/15'
              : cardSurface
          }`}
        >
          <div className="text-[10px] font-bold text-rose-600 dark:text-rose-400">
            NEEDS_REVIEW
          </div>
          <div className="text-lg font-extrabold mt-0.5">{needsReviewCount}</div>
          <div className={`text-[9px] ${mutedText}`}>Perlu Manual</div>
        </button>
      </div>

      {/* Filter Pills */}
      <div className="flex gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
        {['ALL', 'SENT', 'RETRYING', 'NEEDS_REVIEW'].map((st) => (
          <button
            key={st}
            type="button"
            onClick={() => setStatusFilter(st)}
            className={`px-3 py-1 rounded-full text-[11px] font-bold whitespace-nowrap ${
              statusFilter === st
                ? 'bg-[#0B1F3A] text-white dark:bg-amber-400 dark:text-slate-950'
                : darkMode
                ? 'bg-slate-900 text-slate-400 border border-slate-800'
                : 'bg-white text-slate-600 border border-slate-200'
            }`}
          >
            {st === 'ALL' ? `Semua (${outboxLogs.length})` : st}
          </button>
        ))}
      </div>

      {/* Outbox Items */}
      <div className="space-y-2.5">
        {filtered.length === 0 ? (
          <div className={`p-6 rounded-2xl border text-center text-xs ${cardSurface}`}>
            Tidak ada log callback pada filter ini.
          </div>
        ) : (
          filtered.map((item) => {
            const isSent = item.status === 'SENT';
            const isRetrying = item.status === 'RETRYING';
            const isNeedsReview = item.status === 'NEEDS_REVIEW';
            return (
              <div
                key={item.id}
                className={`p-3.5 rounded-2xl border space-y-2 ${cardSurface} ${
                  isNeedsReview ? 'border-rose-500/60 bg-rose-500/5' : ''
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className="font-mono text-[10px] font-bold opacity-75">
                        {item.id}
                      </span>
                      <span className="px-1.5 py-0.2 rounded bg-blue-500/15 text-blue-600 dark:text-sky-300 font-mono text-[9px] font-bold">
                        {item.requestId}
                      </span>
                      <span className="px-1.5 py-0.2 rounded bg-slate-500/15 text-[9px] font-bold">
                        {item.source}
                      </span>
                    </div>
                    <div className="font-mono text-[11px] font-bold mt-1 truncate">
                      {item.endpoint}
                    </div>
                    <div className={`text-[10px] mt-0.5 ${mutedText}`}>
                      {item.payloadSummary}
                    </div>
                  </div>

                  <span
                    className={`px-2 py-0.5 rounded-full text-[9px] font-extrabold shrink-0 ${
                      isSent
                        ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400'
                        : isRetrying
                        ? 'bg-amber-500/20 text-amber-700 dark:text-amber-300'
                        : 'bg-rose-600 text-white'
                    }`}
                  >
                    {item.status}
                  </span>
                </div>

                {item.lastError && (
                  <div className="p-2 rounded-xl bg-rose-500/10 border border-rose-500/30 text-[10px] text-rose-700 dark:text-rose-300">
                    <strong>{item.httpCode}:</strong> {item.lastError}
                  </div>
                )}

                <div className="flex items-center justify-between pt-2 border-t border-slate-200/60 dark:border-slate-800 text-[10px]">
                  <span className={mutedText}>
                    Attempt: <strong>{item.attempts}/{item.maxAttempts}</strong> •{' '}
                    {formatTimeShort(item.updatedAt)}
                  </span>

                  {isNeedsReview ? (
                    <button
                      type="button"
                      disabled={Boolean(retryingIds[item.id])}
                      onClick={() => handleManualReTrigger(item)}
                      className="px-2.5 py-1.5 rounded-xl bg-rose-600 hover:bg-rose-700 disabled:opacity-50 text-white text-[10px] font-bold flex items-center gap-1 shadow-xs transition"
                    >
                      <RefreshCw className="w-3 h-3" />
                      <span>Kirim Ulang Manual</span>
                    </button>
                  ) : (
                    <span className="font-mono font-bold text-emerald-600 dark:text-emerald-400">
                      {item.httpCode}
                    </span>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}

// ============================================================================
// ADMIN TAB 5: AUDIT TRAIL IMMUTABLE & CSV EXPORT
// ============================================================================
function AuditTrailTab({ auditLogs, darkMode, cardSurface, mutedText, showToast }) {
  const [actionFilter, setActionFilter] = useState('ALL');

  const filtered = auditLogs.filter((log) =>
    actionFilter === 'ALL' ? true : log.action === actionFilter
  );

  const handleExportCsv = () => {
    const header = 'ID,Timestamp,NIP,Nama,Role,Aksi,ID_Permintaan,Nominal,Perangkat,IP,Keterangan\n';
    const rows = filtered
      .map(
        (l) =>
          `${l.id},"${l.timestamp}",${l.nip},"${l.actorName}",${l.role},${l.action},${l.requestId},${l.amount},"${l.device}",${l.ipAddress},"${l.note}"`
      )
      .join('\n');
    const blob = new Blob([header + rows], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Audit_Trail_TOP_Authorize_${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Laporan Audit Trail berhasil diekspor ke CSV.', 'success');
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-2">
        <select
          value={actionFilter}
          onChange={(e) => setActionFilter(e.target.value)}
          className={`px-3 py-1.5 rounded-xl border text-xs font-semibold outline-none ${
            darkMode ? 'bg-slate-900 border-slate-800 text-white' : 'bg-white border-slate-200'
          }`}
        >
          <option value="ALL">Semua Aksi Audit</option>
          <option value="APPROVE">APPROVE</option>
          <option value="REJECT">REJECT</option>
          <option value="ESCALATE">ESCALATE</option>
          <option value="ACCOUNT_LOCKED">ACCOUNT_LOCKED</option>
          <option value="CONFIG_UPDATE">CONFIG_UPDATE</option>
          <option value="EMERGENCY_OVERRIDE">EMERGENCY_OVERRIDE</option>
        </select>

        <button
          type="button"
          onClick={handleExportCsv}
          className="px-3 py-1.5 rounded-xl bg-[#0B1F3A] text-white text-xs font-bold flex items-center gap-1.5"
        >
          <Download className="w-3.5 h-3.5 text-amber-400" />
          <span>Ekspor CSV</span>
        </button>
      </div>

      <div className="text-[10px] opacity-65 px-1">
        Log audit bersifat immutable (tidak dapat diubah/dihapus) sesuai NFR-AUD-02.
      </div>

      <div className="space-y-2.5">
        {filtered.map((log) => (
          <div key={log.id} className={`p-3 rounded-2xl border space-y-1.5 ${cardSurface}`}>
            <div className="flex items-center justify-between">
              <span
                className={`px-2 py-0.5 rounded text-[9px] font-bold ${
                  log.action === 'ACCOUNT_LOCKED'
                    ? 'bg-rose-500/15 text-rose-600 dark:text-rose-400'
                    : 'bg-blue-500/15 text-blue-600 dark:text-blue-400'
                }`}
              >
                {log.action}
              </span>
              <span className={`text-[10px] font-mono ${mutedText}`}>
                {formatDateTime(log.timestamp)}
              </span>
            </div>
            <div className="text-xs font-bold">
              {log.actorName} <span className="font-normal opacity-70">({log.nip})</span>
            </div>
            <p className="text-[11px] leading-snug">{log.note}</p>
            <div className={`text-[10px] font-mono pt-1 border-t border-slate-200/50 dark:border-slate-800 ${mutedText}`}>
              Ref: {log.requestId} • IP: {log.ipAddress} • {log.device}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ============================================================================
// ADMIN SUB-SCREEN: LIMIT MATRIX, DELEGATION & EMERGENCY OVERRIDE
// ============================================================================
function GovernanceAndLimitsScreen({
  limitMatrix,
  setLimitMatrix,
  delegations,
  setDelegations,
  overrideCodes,
  setOverrideCodes,
  users,
  branches,
  darkMode,
  onBack,
  showToast,
  onAudit
}) {
  const [subTab, setSubTab] = useState('limits');
  const [overrideBranchId, setOverrideBranchId] = useState(branches[0]?.id || 'c1');
  const [overrideReason, setOverrideReason] = useState('');

  const [delegateToId, setDelegateToId] = useState(users[2]?.id || 'u3');
  const [delegateReason, setDelegateReason] = useState('');

  const cardSurface = darkMode
    ? 'bg-slate-900 border-slate-800 text-slate-100'
    : 'bg-white border-slate-200 text-slate-900';

  const handleToggleDualAuth = (tierId) => {
    setLimitMatrix((prev) =>
      prev.map((tier) => (tier.id === tierId ? { ...tier, dualAuth: !tier.dualAuth } : tier))
    );
    onAudit('CONFIG_UPDATE', `Perubahan kebijakan Dual Authorization pada tier limit ${tierId}`);
    showToast('Kebijakan Dual Authorization diperbarui.', 'success');
  };

  const handleCreateDelegation = (e) => {
    e.preventDefault();
    if (!delegateReason.trim()) {
      showToast('Alasan delegasi wajib diisi.', 'error');
      return;
    }
    const newDel = {
      id: `DEL-${Math.floor(10 + Math.random() * 90)}`,
      fromUserId: 'u2',
      toUserId: delegateToId,
      startDate: '2026-11-26',
      endDate: '2026-11-29',
      reason: delegateReason.trim(),
      active: true
    };
    setDelegations((prev) => [newDel, ...prev]);
    onAudit('CONFIG_UPDATE', `Delegasi wewenang dibuat ke user ID ${delegateToId}`);
    showToast('Delegasi wewenang berhasil diaktifkan.', 'success');
    setDelegateReason('');
  };

  const handleGenerateOverride = (e) => {
    e.preventDefault();
    if (!overrideReason.trim()) {
      showToast('Alasan darurat wajib diisi untuk membuat kode override.', 'error');
      return;
    }
    const generatedCode = `OVR-${Math.floor(100000 + Math.random() * 900000)}`;
    const newOvr = {
      id: `OVR-${Date.now()}`,
      branchId: overrideBranchId,
      code: generatedCode,
      reason: overrideReason.trim(),
      expiresAt: Date.now() + 3600 * 1000,
      used: false
    };
    setOverrideCodes((prev) => [newOvr, ...prev]);
    onAudit('EMERGENCY_OVERRIDE', `Generate kode override ${generatedCode} untuk cabang ${overrideBranchId}`);
    showToast(`Kode Emergency Override dibuat: ${generatedCode}`, 'success');
    setOverrideReason('');
  };

  return (
    <div className="flex-1 flex flex-col overflow-hidden">
      <div
        className={`px-4 py-3.5 border-b flex items-center gap-3 shrink-0 ${
          darkMode ? 'bg-slate-950 border-slate-800' : 'bg-white border-slate-200'
        }`}
      >
        <button type="button" onClick={onBack} className="p-1.5 rounded-xl">
          <ArrowLeft className="w-5 h-5" />
        </button>
        <h1 className="text-base font-bold">Limit, Delegasi & Override</h1>
      </div>

      <div className="flex-1 overflow-y-auto no-scrollbar p-4 space-y-4">
        <div className="flex gap-1.5">
          {[
            { id: 'limits', label: 'Matriks Limit' },
            { id: 'delegation', label: 'Delegasi' },
            { id: 'override', label: 'Override Darurat' }
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setSubTab(t.id)}
              className={`flex-1 py-2 rounded-xl text-xs font-bold ${
                subTab === t.id
                  ? 'bg-[#0B1F3A] text-white'
                  : darkMode
                  ? 'bg-slate-900 text-slate-400'
                  : 'bg-white text-slate-600 border'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {subTab === 'limits' && (
          <div className="space-y-2.5">
            {limitMatrix.map((tier) => (
              <div key={tier.id} className={`p-3.5 rounded-2xl border space-y-2 ${cardSurface}`}>
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold">
                    {tier.role} ({getLevelLabel(tier.level)})
                  </span>
                  <span className="px-2 py-0.5 rounded bg-blue-500/15 text-blue-600 text-[10px] font-bold">
                    {tier.source}
                  </span>
                </div>
                <div className="text-[11px] opacity-80">
                  Plafon / Trx: <strong>{formatRupiah(tier.maxPerTrx)}</strong>
                </div>
                <div className="flex items-center justify-between pt-2 border-t border-slate-200/60 dark:border-slate-800 text-xs">
                  <span>Dual Authorization (Four-Eyes)</span>
                  <input
                    type="checkbox"
                    checked={tier.dualAuth}
                    onChange={() => handleToggleDualAuth(tier.id)}
                  />
                </div>
              </div>
            ))}
          </div>
        )}

        {subTab === 'delegation' && (
          <div className="space-y-3">
            <form onSubmit={handleCreateDelegation} className={`p-4 rounded-2xl border space-y-2.5 ${cardSurface}`}>
              <div className="text-xs font-bold text-amber-600">Buat Delegasi Wewenang</div>
              <select
                value={delegateToId}
                onChange={(e) => setDelegateToId(e.target.value)}
                className={`w-full px-3 py-2 rounded-xl border text-xs ${
                  darkMode ? 'bg-slate-950 border-slate-700' : 'bg-slate-50 border-slate-300'
                }`}
              >
                {users
                  .filter((u) => u.role !== 'ADMIN')
                  .map((u) => (
                    <option key={u.id} value={u.id}>
                      Penerima: {u.fullName} ({getLevelLabel(u.level)})
                    </option>
                  ))}
              </select>
              <input
                type="text"
                value={delegateReason}
                onChange={(e) => setDelegateReason(e.target.value)}
                placeholder="Alasan delegasi (misal: Dinas luar kota / Cuti)"
                className={`w-full px-3 py-2 rounded-xl border text-xs ${
                  darkMode ? 'bg-slate-950 border-slate-700' : 'bg-slate-50 border-slate-300'
                }`}
              />
              <button type="submit" className="w-full py-2.5 rounded-xl bg-[#0B1F3A] text-white text-xs font-bold">
                Aktifkan Delegasi
              </button>
            </form>

            {delegations.map((del) => {
              const target = users.find((u) => u.id === del.toUserId);
              return (
                <div key={del.id} className={`p-3.5 rounded-2xl border space-y-1.5 ${cardSurface}`}>
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold">Ke: {target?.fullName}</span>
                    <span
                      className={`px-2 py-0.5 rounded text-[9px] font-bold ${
                        del.active ? 'bg-emerald-500/15 text-emerald-600' : 'bg-slate-500/15'
                      }`}
                    >
                      {del.active ? 'AKTIF' : 'DICABUT'}
                    </span>
                  </div>
                  <div className="text-[11px] opacity-75">
                    {del.startDate} s/d {del.endDate} • {del.reason}
                  </div>
                  {del.active && (
                    <button
                      type="button"
                      onClick={() => {
                        setDelegations((prev) =>
                          prev.map((d) => (d.id === del.id ? { ...d, active: false } : d))
                        );
                        showToast('Delegasi wewenang dicabut.', 'info');
                      }}
                      className="text-[11px] text-rose-600 font-bold underline"
                    >
                      Cabut Delegasi
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        )}

        {subTab === 'override' && (
          <div className="space-y-3">
            <form onSubmit={handleGenerateOverride} className={`p-4 rounded-2xl border space-y-2.5 ${cardSurface}`}>
              <div className="text-xs font-bold text-rose-600">
                Generator Kode Emergency Override (1x Pakai)
              </div>
              <select
                value={overrideBranchId}
                onChange={(e) => setOverrideBranchId(e.target.value)}
                className={`w-full px-3 py-2 rounded-xl border text-xs ${
                  darkMode ? 'bg-slate-950 border-slate-700' : 'bg-slate-50 border-slate-300'
                }`}
              >
                {branches.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.name} ({b.code})
                  </option>
                ))}
              </select>
              <input
                type="text"
                value={overrideReason}
                onChange={(e) => setOverrideReason(e.target.value)}
                placeholder="Alasan keadaan darurat cabang..."
                className={`w-full px-3 py-2 rounded-xl border text-xs ${
                  darkMode ? 'bg-slate-950 border-slate-700' : 'bg-slate-50 border-slate-300'
                }`}
              />
              <button type="submit" className="w-full py-2.5 rounded-xl bg-rose-600 text-white text-xs font-bold">
                Generate Kode Override
              </button>
            </form>

            {overrideCodes.map((ov) => (
              <div key={ov.id} className={`p-3.5 rounded-2xl border flex items-center justify-between ${cardSurface}`}>
                <div>
                  <div className="font-mono text-sm font-extrabold text-amber-600">{ov.code}</div>
                  <div className="text-[11px] opacity-75">{ov.reason}</div>
                </div>
                {!ov.used ? (
                  <button
                    type="button"
                    onClick={() => {
                      setOverrideCodes((prev) =>
                        prev.map((item) => (item.id === ov.id ? { ...item, used: true } : item))
                      );
                      showToast(`Kode ${ov.code} diverifikasi & ditandai TERPAKAI.`, 'success');
                    }}
                    className="px-2.5 py-1 rounded-lg bg-emerald-600 text-white text-[10px] font-bold"
                  >
                    Verifikasi Pakai
                  </button>
                ) : (
                  <span className="px-2 py-0.5 rounded bg-slate-500/20 text-[10px] font-bold">
                    TERPAKAI
                  </span>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

// ============================================================================
// MODULE 5: PROFILE & SETTINGS SCREEN (FINGERPRINT + 6-DIGIT PIN ONLY)
// ============================================================================
function ProfileScreen({
  user,
  activeTenant,
  branches,
  darkMode,
  setDarkMode,
  appMode,
  onSwitchMode,
  onBack,
  onUpdateUser,
  onRequestLogout
}) {
  const [twoFA, setTwoFA] = useState(user.twoFactorEnabled);
  const [biometric, setBiometric] = useState(user.biometricEnabled);
  const [ringtone, setRingtone] = useState(user.ringtone || 'Chime');

  const ringtones = ['Chime', 'Bell', 'Marimba', 'Pop', 'Alert'];

  const cardSurface = darkMode
    ? 'bg-slate-900 border-slate-800 text-slate-100'
    : 'bg-white border-slate-200 text-slate-900';

  const handleSaveSettings = () => {
    onUpdateUser({
      twoFactorEnabled: twoFA,
      biometricEnabled: biometric,
      ringtone
    });
  };

  return (
    <div className="flex-1 flex flex-col overflow-hidden">
      <div
        className={`px-4 py-3.5 border-b flex items-center gap-3 shrink-0 ${
          darkMode ? 'bg-slate-950 border-slate-800' : 'bg-white border-slate-200'
        }`}
      >
        <button
          type="button"
          onClick={onBack}
          className="p-1.5 rounded-xl hover:bg-slate-200/50 dark:hover:bg-slate-800"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <h1 className="text-base font-bold">Profil & Pengaturan</h1>
      </div>

      <div className="flex-1 overflow-y-auto no-scrollbar p-4 space-y-4">
        {/* Account Info Card */}
        <div className={`p-4 rounded-2xl border text-center ${cardSurface}`}>
          <div className="w-16 h-16 mx-auto rounded-full bg-gradient-to-br from-[#0B1F3A] to-blue-700 text-white text-xl font-bold flex items-center justify-center ring-4 ring-amber-400/40">
            {getInitials(user.fullName)}
          </div>
          <h2 className="text-sm font-bold mt-2.5">{user.fullName}</h2>
          <div className="text-xs opacity-70">
            NIP: {user.nip || '-'} • @{user.username}
          </div>
          <div className="mt-2 flex items-center justify-center gap-1.5 flex-wrap">
            <span
              className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                user.role === 'ADMIN'
                  ? 'bg-rose-500/15 text-rose-600 dark:text-rose-400'
                  : 'bg-blue-500/15 text-blue-600 dark:text-blue-400'
              }`}
            >
              {user.role} {user.level ? `(${getLevelLabel(user.level)})` : ''}
            </span>
            {activeTenant && (
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-500/15 text-amber-600 dark:text-amber-400">
                {activeTenant.companyId}
              </span>
            )}
          </div>
          <div className="mt-3 pt-3 border-t border-slate-200/70 dark:border-slate-800 text-[11px] opacity-80">
            <span className="font-semibold">Cabang / Client: </span>
            {(user.branchIds || [])
              .map((bid) => (branches || []).find((b) => b.id === bid)?.name)
              .filter(Boolean)
              .join(', ') || '-'}
          </div>

          {user.role === 'ADMIN' && onSwitchMode && (
            <button
              type="button"
              onClick={() => onSwitchMode(appMode === 'admin' ? 'approver' : 'admin')}
              className="mt-3 w-full py-2.5 rounded-xl bg-[#0B1F3A] text-amber-400 text-xs font-bold flex items-center justify-center gap-1.5"
            >
              <Settings className="w-4 h-4" />
              <span>
                {appMode === 'admin'
                  ? 'Beralih ke Mode Pejabat Approver'
                  : 'Buka Konsol Administrator'}
              </span>
            </button>
          )}
        </div>

        {/* Security Settings (Fingerprint + Security PIN 6-Digit fallback only) */}
        <div className={`p-4 rounded-2xl border space-y-3 ${cardSurface}`}>
          <div className="text-xs font-bold uppercase tracking-wider text-amber-600 dark:text-amber-400">
            Pengaturan Keamanan
          </div>

          <div className="flex items-center justify-between">
            <div>
              <div className="text-xs font-semibold">Verifikasi 2FA</div>
              <div className="text-[11px] opacity-65">
                Minta kode OTP 6 digit saat login
              </div>
            </div>
            <button
              type="button"
              onClick={() => setTwoFA(!twoFA)}
              className={`w-11 h-6 rounded-full transition p-0.5 ${
                twoFA ? 'bg-emerald-600' : 'bg-slate-400/50'
              }`}
            >
              <div
                className={`w-5 h-5 rounded-full bg-white shadow transition-transform ${
                  twoFA ? 'translate-x-5' : 'translate-x-0'
                }`}
              />
            </button>
          </div>

          <div className="flex items-center justify-between pt-2 border-t border-slate-200/60 dark:border-slate-800">
            <div>
              <div className="text-xs font-semibold">Login & Otorisasi Sidik Jari</div>
              <div className="text-[11px] opacity-65">
                Gunakan sensor sidik jari (fallback Security PIN 6-Digit)
              </div>
            </div>
            <button
              type="button"
              onClick={() => setBiometric(!biometric)}
              className={`w-11 h-6 rounded-full transition p-0.5 ${
                biometric ? 'bg-emerald-600' : 'bg-slate-400/50'
              }`}
            >
              <div
                className={`w-5 h-5 rounded-full bg-white shadow transition-transform ${
                  biometric ? 'translate-x-5' : 'translate-x-0'
                }`}
              />
            </button>
          </div>
        </div>

        {/* Notification Ringtone Profile */}
        <div className={`p-4 rounded-2xl border space-y-2.5 ${cardSurface}`}>
          <div className="text-xs font-bold uppercase tracking-wider text-amber-600 dark:text-amber-400">
            Nada Notifikasi
          </div>

          <div className="space-y-1.5">
            {ringtones.map((tone) => (
              <div
                key={tone}
                className={`flex items-center justify-between p-2 rounded-xl border ${
                  ringtone === tone
                    ? darkMode
                      ? 'border-amber-400/60 bg-amber-400/10'
                      : 'border-[#0B1F3A] bg-blue-50/70'
                    : 'border-transparent'
                }`}
              >
                <label className="flex items-center gap-2.5 text-xs font-medium cursor-pointer flex-1">
                  <input
                    type="radio"
                    name="ringtoneChoice"
                    checked={ringtone === tone}
                    onChange={() => setRingtone(tone)}
                  />
                  <span>
                    {tone} {tone === 'Chime' && <span className="opacity-60">(default)</span>}
                  </span>
                </label>

                <button
                  type="button"
                  onClick={() => playRingtoneSound(tone)}
                  className="px-2.5 py-1 rounded-lg bg-amber-500/15 text-amber-600 dark:text-amber-400 text-[11px] font-semibold flex items-center gap-1 hover:bg-amber-500/25"
                >
                  <Volume2 className="w-3.5 h-3.5" />
                  <span>Preview</span>
                </button>
              </div>
            ))}
          </div>

          <button
            type="button"
            onClick={handleSaveSettings}
            className="w-full mt-2 py-2.5 rounded-xl bg-[#0B1F3A] text-white text-xs font-bold shadow-sm hover:bg-[#132f54] transition"
          >
            Simpan Pengaturan
          </button>
        </div>

        {/* Appearance Section */}
        <div className={`p-4 rounded-2xl border flex items-center justify-between ${cardSurface}`}>
          <div className="flex items-center gap-2.5">
            {darkMode ? (
              <Moon className="w-4 h-4 text-amber-400" />
            ) : (
              <Sun className="w-4 h-4 text-amber-500" />
            )}
            <div>
              <div className="text-xs font-semibold">
                {darkMode ? 'Mode Gelap Aktif' : 'Mode Terang Aktif'}
              </div>
              <div className="text-[11px] opacity-65">Sesuaikan kenyamanan tampilan</div>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setDarkMode(!darkMode)}
            className={`w-11 h-6 rounded-full transition p-0.5 ${
              darkMode ? 'bg-amber-500' : 'bg-slate-400/50'
            }`}
          >
            <div
              className={`w-5 h-5 rounded-full bg-white shadow transition-transform ${
                darkMode ? 'translate-x-5' : 'translate-x-0'
              }`}
            />
          </button>
        </div>

        {/* Navy Gradient Logout Button */}
        <div className="pt-2">
          <button
            type="button"
            onClick={onRequestLogout}
            className="w-full py-3.5 px-4 rounded-2xl bg-gradient-to-r from-[#07152B] via-[#0E2B54] to-[#17468A] hover:brightness-110 active:scale-[0.99] text-white font-bold text-xs shadow-lg shadow-blue-950/25 transition flex items-center justify-center gap-2"
          >
            <LogOut className="w-4 h-4 text-sky-300" />
            <span>Keluar dari Sesi</span>
          </button>
        </div>
      </div>
    </div>
  );
}