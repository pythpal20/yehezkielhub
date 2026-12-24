import React, { useState, useEffect, createContext, useContext } from 'react';
import {
  Users,
  UserPlus,
  ShieldCheck,
  Award,
  Bell,
  BellRing,
  Mail,
  CheckCircle,
  Clock,
  Search,
  Calendar,
  MapPin,
  Crown,
  BookOpen,
  FileCheck,
  Sparkles,
  LogOut,
  LogIn,
  AlertCircle,
  Eye,
  EyeOff,
  Layers,
  LayoutDashboard,
  GitFork,
  Edit3,
  Send,
  RefreshCw,
  Trash2,
  ClipboardList,
  MessageSquare,
  Upload,
  X,
  Database,
  Key,
  Terminal,
  Copy,
  Check,
  Menu,
  ChevronLeft,
  ChevronRight,
  Heart,
  Wallet,
  Download,
  UserCheck,
  GraduationCap,
  Music,
  TrendingUp,
  TrendingDown,
  Activity,
  Smartphone,
  Share,
  PlusSquare,
  Volume2,
  Home,
  Sun,
  Moon,
  LayoutGrid,
  Maximize2,
  Minimize2
} from 'lucide-react';
import { initializeApp, getApps, getApp } from 'firebase/app';
import {
  getAuth,
  signInAnonymously,
  signInWithCustomToken,
  onAuthStateChanged
} from 'firebase/auth';
import {
  getFirestore,
  doc,
  setDoc,
  getDoc,
  getDocs,
  collection,
  onSnapshot
} from 'firebase/firestore';

// ============================================================================
// 1A. KONFIGURASI FIREBASE CLOUD, KONSTANTA DOMAIN & FUNGSI UTILITAS
// ============================================================================

const CLOUD_DOC_ID = 'main_store_clean_v2';
const DEFAULT_COLLECTION_NAME = 'koinonia_database';

// PENTING: Tempelkan HANYA isi properti dari Firebase Console di dalam { ... } ini
// (JANGAN ikut menempelkan baris "const firebaseConfig = {" atau tanda "};" kedua di dalamnya).
// Contoh yang benar: cukup apiKey, authDomain, projectId, storageBucket, messagingSenderId, appId
// (dan opsional measurementId), dipisahkan koma (,).
// Saat menyalin ulang file ini, PERTAHANKAN nilai milik project Anda sendiri di bawah ini!
const DEFAULT_FIREBASE_CONFIG = {
  apiKey: "AIzaSyCDs-2s8YQ4ZjwLKzUxIt9HHO3ulffIJ1M",
  authDomain: "yehezkielhub.firebaseapp.com",
  projectId: "yehezkielhub",
  storageBucket: "yehezkielhub.firebasestorage.app",
  messagingSenderId: "935026574566",
  appId: "1:935026574566:web:7bb77d7090d7124bc3a727",
  measurementId: "G-QZHSFSPBB2"
};

// Resolusi App ID & Firebase Config
const appId =
  typeof __app_id !== 'undefined' && __app_id
    ? __app_id
    : 'yehezkielhub-local-app';

function isValidFirebaseConfig(cfg) {
  if (!cfg || typeof cfg !== 'object') return false;
  const apiKey = String(cfg.apiKey || '').trim();
  const projectId = String(cfg.projectId || '').trim();
  if (!apiKey || !projectId) return false;
  if (apiKey.includes('ISI_') || projectId.includes('ISI_')) return false;
  return true;
}

/**
 * Mengubah kode error teknis Firebase menjadi pesan Bahasa Indonesia yang jelas.
 */
function formatFirebaseErrorFriendly(err) {
  const code = String(err?.code || '');
  const raw = String(err?.message || err || 'Kesalahan Firebase tidak diketahui.');
  const host =
    typeof window !== 'undefined' ? window.location.hostname : 'domain-anda';

  if (
    code.includes('auth/operation-not-allowed') ||
    code.includes('auth/admin-restricted-operation') ||
    raw.includes('operation-not-allowed') ||
    raw.includes('admin-restricted-operation')
  ) {
    return `[${code || 'auth/operation-not-allowed'}] Login Anonymous belum diaktifkan di Firebase Console (buka Security -> Authentication -> Sign-in method -> Anonymous -> Enable).`;
  }
  if (
    code.includes('auth/configuration-not-found') ||
    raw.includes('configuration-not-found')
  ) {
    return `[${code || 'auth/configuration-not-found'}] Firebase Authentication belum diinisialisasi. Buka Firebase Console -> Security -> Authentication -> klik Get started.`;
  }
  if (
    code.includes('auth/unauthorized-domain') ||
    raw.includes('unauthorized-domain')
  ) {
    return `[${code || 'auth/unauthorized-domain'}] Domain "${host}" belum diizinkan. Tambahkan ke Firebase Console -> Authentication -> Settings -> Authorized domains.`;
  }
  if (
    code.includes('auth/invalid-api-key') ||
    raw.includes('invalid-api-key')
  ) {
    return `[${code || 'auth/invalid-api-key'}] apiKey Firebase tidak valid. Periksa kembali nilai apiKey dari Project Settings -> Web App.`;
  }
  if (code.includes('permission-denied') || raw.includes('permission-denied')) {
    return `[permission-denied] Firestore Rules menolak akses baca/tulis pada path ini. Pastikan Rules sudah mengizinkan baca/tulis dan klik Publish.`;
  }
  if (code.includes('not-found') || raw.includes('database (default) does not exist')) {
    return `[not-found] Database Firestore "(default)" belum dibuat di project ini (Databases & Storage -> Firestore Database -> Create database).`;
  }
  if (code.includes('unavailable') || raw.includes('client is offline')) {
    return `[unavailable] Tidak dapat menghubungi server Firestore (periksa internet, firewall, atau ekstensi AdBlocker).`;
  }
  return code ? `[${code}] ${raw}` : raw;
}

/**
 * Membersihkan nilai undefined sebelum ditulis ke Firestore setDoc().
 */
function sanitizeForFirestore(data) {
  return JSON.parse(JSON.stringify(data));
}

/**
 * Menormalkan data Array atau Object Map dari Firestore menjadi Array aman.
 */
function normalizeFirestoreArray(val) {
  if (Array.isArray(val)) return val;
  if (val && typeof val === 'object') return Object.values(val);
  return [];
}

/**
 * Mengurai input JSON maupun potongan JS object langsung dari Firebase Console
 * tanpa menggunakan eval().
 */
function parseFirebaseConfigInput(rawText) {
  const trimmed = String(rawText || '').trim();
  if (!trimmed) return null;
  try {
    return JSON.parse(trimmed);
  } catch {
    const withoutLineComments = trimmed.replace(/^\s*\/\/.*$/gm, '');
    const startIdx = withoutLineComments.indexOf('{');
    const endIdx = withoutLineComments.lastIndexOf('}');
    if (startIdx === -1 || endIdx === -1 || endIdx <= startIdx) {
      throw new Error('Tidak ditemukan objek konfigurasi { ... } yang valid.');
    }
    const objectSlice = withoutLineComments.slice(startIdx, endIdx + 1);
    const normalizedJson = objectSlice
      .replace(
        /([{,\n]\s*)([a-zA-Z_][a-zA-Z0-9_]*)\s*:(?=\s*(?:['"0-9-]|true|false|null))/g,
        '$1"$2":'
      )
      .replace(/:\s*'([^']*)'/g, ': "$1"')
      .replace(/,\s*}/g, '}');
    return JSON.parse(normalizedJson);
  }
}

function loadResolvedFirebaseConfig() {
  try {
    if (typeof __firebase_config !== 'undefined' && __firebase_config) {
      const parsed =
        typeof __firebase_config === 'string'
          ? JSON.parse(__firebase_config)
          : __firebase_config;
      if (isValidFirebaseConfig(parsed)) {
        return { config: parsed, source: 'GLOBAL_ENV' };
      }
    }
  } catch (err) {
    console.warn('Gagal membaca __firebase_config global:', err);
  }

  if (isValidFirebaseConfig(DEFAULT_FIREBASE_CONFIG)) {
    return { config: DEFAULT_FIREBASE_CONFIG, source: 'HARDCODED_CODE' };
  }

  return { config: null, source: 'NONE' };
}

let firebaseApp = null;
let auth = null;
let db = null;
let firebaseConfigSource = 'NONE';
let firebaseProjectId = '';
let firebaseInitError = '';

try {
  const resolved = loadResolvedFirebaseConfig();
  firebaseConfigSource = resolved.source;
  if (resolved.config && isValidFirebaseConfig(resolved.config)) {
    // Mencegah error app/duplicate-app saat Vite HMR me-reload src/App.jsx
    const existingDefault = getApps().find((a) => a.name === '[DEFAULT]');
    if (existingDefault) {
      if (existingDefault.options?.projectId === resolved.config.projectId) {
        firebaseApp = existingDefault;
      } else {
        const hmrName = `yehezkielhub-hmr-${resolved.config.projectId}`;
        const existingHmr = getApps().find((a) => a.name === hmrName);
        firebaseApp = existingHmr || initializeApp(resolved.config, hmrName);
      }
    } else {
      firebaseApp = initializeApp(resolved.config);
    }
    auth = getAuth(firebaseApp);
    db = getFirestore(firebaseApp);
    firebaseProjectId = String(resolved.config.projectId || '').trim();
  }
} catch (err) {
  console.warn(
    'Inisialisasi Firebase gagal (berjalan di mode memori sementara):',
    err
  );
  firebaseApp = null;
  auth = null;
  db = null;
  firebaseConfigSource = 'NONE';
  firebaseProjectId = '';
  firebaseInitError = formatFirebaseErrorFriendly(err);
}

/**
 * Menghubungkan aplikasi ke Firebase saat runtime (hanya di memori sesi ini,
 * tanpa menyimpan konfigurasi ke localStorage).
 */
function connectFirebaseRuntime(configObj) {
  if (!isValidFirebaseConfig(configObj)) {
    throw new Error(
      'Konfigurasi Firebase harus memiliki minimal "apiKey" dan "projectId" yang valid.'
    );
  }
  const runtimeAppName = `yehezkielhub-runtime-${Date.now()}`;
  const runtimeApp = initializeApp(configObj, runtimeAppName);
  firebaseApp = runtimeApp;
  auth = getAuth(runtimeApp);
  db = getFirestore(runtimeApp);
  firebaseConfigSource = 'RUNTIME_SESSION';
  firebaseProjectId = String(configObj.projectId || '').trim();
  firebaseInitError = '';
  return { projectId: firebaseProjectId };
}

// Enum / Konstanta Peran Pengurus Persekutuan
const COMMITTEE_ROLES = {
  LEADER: 'LEADER',
  SEKRETARIS: 'SEKRETARIS',
  BENDAHARA: 'BENDAHARA',
  KOORD_DIVISI: 'KOORD_DIVISI',
  ANGGOTA_DIVISI: 'ANGGOTA_DIVISI',
  NONE: 'NONE'
};

// Enum Status Validasi Keanggotaan
const MEMBER_STATUS = {
  PENDING: 'PENDING',
  APPROVED: 'APPROVED',
  REJECTED: 'REJECTED'
};

// Enum Status Pengajuan Perubahan Pembimbing
const REQUEST_STATUS = {
  PENDING: 'PENDING',
  APPROVED: 'APPROVED',
  REJECTED: 'REJECTED'
};

// Enum Status Waktu Acara
const EVENT_STATUS = {
  AKAN_DATANG: 'Akan datang',
  SUDAH_BERLALU: 'Sudah berlalu'
};

// Enum Status Akademik Anggota
const ACADEMIC_STATUS = {
  MAHASISWA_AKTIF: 'Mahasiswa Aktif',
  ALUMNI: 'Alumni'
};

// Enum Visibilitas Pokok Doa
const PRAYER_VISIBILITY = {
  PUBLIC: 'PUBLIC',
  MENTOR_LEADER: 'MENTOR_LEADER'
};

// Enum Jenis Transaksi Kas & Persembahan
const FINANCE_TYPES = {
  INCOME: 'PEMASUKAN',
  EXPENSE: 'PENGELUARAN'
};

// Pilihan Buku Kurikulum Pemuridan
const DISCIPLESHIP_BOOK_OPTIONS = [
  'BDK-1',
  'BDK-2',
  'BDK-3',
  'PK-1',
  'PK-2',
  'PK-3',
  'Lain-lain'
];

// Pilihan Peran Pelayan Ibadah (Ministry Roster)
const MINISTRY_SERVICE_ROLES = [
  'Worship Leader (WL)',
  'Pengkhotbah',
  'Singer',
  'Pemusik',
  'Usher',
  'Multimedia',
  'Doa Syafaat'
];

// Tema Poster Acara Otomatis (SVG Data URL)
const POSTER_THEMES = [
  {
    id: 'ROYAL_WORSHIP',
    label: 'Royal Worship (Indigo & Emas)',
    startColor: '#1e1b4b',
    endColor: '#312e81',
    accentColor: '#fbbf24'
  },
  {
    id: 'EMERALD_FELLOWSHIP',
    label: 'Emerald Fellowship (Hijau & Teal)',
    startColor: '#064e3b',
    endColor: '#0f766e',
    accentColor: '#6ee7b7'
  },
  {
    id: 'CRIMSON_GRACE',
    label: 'Crimson Grace (Marun & Mawar)',
    startColor: '#4c0519',
    endColor: '#881337',
    accentColor: '#fda4af'
  },
  {
    id: 'MIDNIGHT_PRAYER',
    label: 'Midnight Prayer (Hitam & Perak)',
    startColor: '#09090b',
    endColor: '#27272a',
    accentColor: '#a5b4fc'
  }
];

function getOffsetDateISO(offsetDays = 0) {
  const date = new Date();
  date.setDate(date.getDate() + Number(offsetDays || 0));
  const yyyy = date.getFullYear();
  const mm = String(date.getMonth() + 1).padStart(2, '0');
  const dd = String(date.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
}

function formatDateID(dateStr) {
  if (!dateStr) return '-';
  const months = [
    'Januari',
    'Februari',
    'Maret',
    'April',
    'Mei',
    'Juni',
    'Juli',
    'Agustus',
    'September',
    'Oktober',
    'November',
    'Desember'
  ];
  const parts = String(dateStr).split('-');
  if (parts.length !== 3) return String(dateStr);
  const year = parts[0];
  const monthIdx = Number(parts[1]) - 1;
  const day = Number(parts[2]);
  if (Number.isNaN(monthIdx) || !months[monthIdx] || Number.isNaN(day)) {
    return String(dateStr);
  }
  return `${day} ${months[monthIdx]} ${year}`;
}

function formatDateTimeID(isoStr) {
  if (!isoStr) return '-';
  try {
    const dt = new Date(isoStr);
    if (Number.isNaN(dt.getTime())) return String(isoStr);
    return new Intl.DateTimeFormat('id-ID', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    }).format(dt);
  } catch {
    return String(isoStr);
  }
}

function formatRupiah(amount) {
  try {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      maximumFractionDigits: 0
    }).format(Number(amount || 0));
  } catch {
    return `Rp ${Number(amount || 0).toLocaleString('id-ID')}`;
  }
}

function escapeXml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function generatePosterSvgDataUrl({
  title = 'Acara Persekutuan',
  eventDate = '',
  eventTime = '',
  location = '',
  divisionName = 'YehezkielHub',
  themeId = 'ROYAL_WORSHIP'
} = {}) {
  const theme =
    POSTER_THEMES.find((t) => t.id === themeId) || POSTER_THEMES[0];
  const safeTitle = escapeXml(String(title).slice(0, 42));
  const safeDivision = escapeXml(String(divisionName).toUpperCase().slice(0, 28));
  const safeMeta = escapeXml(
    [eventDate, eventTime].filter(Boolean).join(' • ').slice(0, 48)
  );
  const safeLocation = escapeXml(String(location).slice(0, 48));

  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 450" width="800" height="450">
      <defs>
        <linearGradient id="bgGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="${theme.startColor}" />
          <stop offset="100%" stop-color="${theme.endColor}" />
        </linearGradient>
      </defs>
      <rect width="800" height="450" fill="url(#bgGrad)" />
      <circle cx="690" cy="85" r="150" fill="${theme.accentColor}" fill-opacity="0.12" />
      <circle cx="110" cy="390" r="130" fill="#ffffff" fill-opacity="0.06" />
      <path d="M58 68 L118 68" stroke="${theme.accentColor}" stroke-width="4" stroke-linecap="round" />
      <text x="58" y="102" fill="${theme.accentColor}" font-family="system-ui, -apple-system, sans-serif" font-size="18" font-weight="800" letter-spacing="3">${safeDivision}</text>
      <text x="58" y="210" fill="#ffffff" font-family="system-ui, -apple-system, sans-serif" font-size="44" font-weight="900">${safeTitle}</text>
      <text x="58" y="280" fill="#e4e4e7" font-family="system-ui, -apple-system, sans-serif" font-size="22" font-weight="600">${safeMeta}</text>
      <text x="58" y="320" fill="${theme.accentColor}" font-family="system-ui, -apple-system, sans-serif" font-size="20" font-weight="600">${safeLocation}</text>
      <text x="58" y="398" fill="#ffffff" fill-opacity="0.55" font-family="system-ui, -apple-system, sans-serif" font-size="15" font-weight="700" letter-spacing="2">YEHEZKIEL MINISTRY 1997 • YEHEZKIELHUB</text>
    </svg>
  `.trim();

  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
}

function downloadTextFile(filename, content, mimeType = 'text/plain;charset=utf-8') {
  try {
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  } catch (err) {
    console.error('Gagal mengunduh file:', err);
  }
}

function downloadCsvFile(filename, headers = [], rows = []) {
  const escapeCell = (val) => {
    const str = String(val ?? '');
    if (/[",\n\r]/.test(str)) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };
  const csvLines = [
    headers.map(escapeCell).join(','),
    ...rows.map((row) => row.map(escapeCell).join(','))
  ];
  const bomContent = `\uFEFF${csvLines.join('\r\n')}`;
  downloadTextFile(filename, bomContent, 'text/csv;charset=utf-8;');
}

// ============================================================================
// 1B. LOGO YEHEZKIEL MINISTRY, WEB PUSH NOTIFICATION & ERROR BOUNDARY
// ============================================================================

// Daftar lokasi gambar logo asli di folder public/ (prioritas utama)
const LOGO_CANDIDATE_URLS = [
  '/logo.jpg',
  '/logo%20(2).jpg',
  '/logo.jpeg',
  '/logo.png'
];

function buildMiniSkullSvg(cx, cy, s = 1) {
  return `<g transform="translate(${cx} ${cy}) scale(${s})">
    <ellipse cx="0" cy="-2" rx="6.2" ry="6.8" fill="#ffffff" stroke="#111111" stroke-width="1.2"/>
    <path d="M-3.5 3.6 L-3.2 7.2 Q0 8.2 3.2 7.2 L3.5 3.6" fill="#ffffff" stroke="#111111" stroke-width="1"/>
    <circle cx="-2.4" cy="-0.8" r="1.45" fill="#111111"/>
    <circle cx="2.4" cy="-0.8" r="1.45" fill="#111111"/>
    <path d="M0 1.2 L-0.9 3 L0.9 3 Z" fill="#111111"/>
  </g>`;
}

function buildSkeletonWarriorSvg(cx, footY = 340, s = 1) {
  return `<g transform="translate(${cx} ${footY}) scale(${s})">
    <path d="M-4.5 -52 L-7 -8 L-5.2 -2 M4.5 -52 L7 -8 L5.2 -2" fill="none" stroke="#111111" stroke-width="1.45" stroke-linecap="round"/>
    <path d="M-9 -2 L-4 -2 M4 -2 L9 -2" stroke="#111111" stroke-width="1.3" stroke-linecap="round"/>
    <path d="M-6.5 -56 L-11 -48 L-10 -28 M6.5 -56 L11 -48 L10 -28" fill="none" stroke="#111111" stroke-width="1.3" stroke-linecap="round"/>
    <ellipse cx="0" cy="-54" rx="7.2" ry="4.5" fill="#111111" fill-opacity="0.12" stroke="#111111" stroke-width="1.2"/>
    <circle cx="-2.8" cy="-53.5" r="2.1" fill="#111111"/>
    <circle cx="2.8" cy="-53.5" r="2.1" fill="#111111"/>
    <path d="M-8 -81 Q0 -85 8 -81 L9.5 -64 Q0 -59 -9.5 -64 Z" fill="#ffffff" stroke="#111111" stroke-width="1.25"/>
    <line x1="0" y1="-83" x2="0" y2="-61" stroke="#111111" stroke-width="1.2"/>
    <path d="M-7.5 -76 Q0 -73 7.5 -76 M-8 -71 Q0 -68 8 -71 M-7 -66 Q0 -63.5 7 -66" fill="none" stroke="#111111" stroke-width="1.1"/>
    <path d="M-9 -82 L-14 -72 L-13 -48 M9 -82 L14 -72 L13 -48" fill="none" stroke="#111111" stroke-width="1.4" stroke-linecap="round"/>
    <ellipse cx="0" cy="-96" rx="7.5" ry="8.4" fill="#ffffff" stroke="#111111" stroke-width="1.25"/>
    <path d="M-4.2 -89.5 L-3.6 -84.5 Q0 -83 3.6 -84.5 L4.2 -89.5" fill="#ffffff" stroke="#111111" stroke-width="1.1"/>
    <circle cx="-2.8" cy="-94.8" r="1.8" fill="#111111"/>
    <circle cx="2.8" cy="-94.8" r="1.8" fill="#111111"/>
    <path d="M0 -92 L-1 -89.8 L1 -89.8 Z" fill="#111111"/>
  </g>`;
}

const BACK_SKULL_COORDS = [
  [136, 186, 0.85], [160, 181, 0.85], [184, 184, 0.85], [206, 192, 0.82],
  [124, 204, 0.88], [148, 201, 0.88], [174, 200, 0.88], [198, 208, 0.86],
  [116, 222, 0.9], [140, 220, 0.9], [166, 219, 0.9], [190, 224, 0.9],
  [294, 192, 0.82], [316, 184, 0.85], [340, 181, 0.85], [364, 186, 0.85],
  [302, 208, 0.86], [326, 200, 0.88], [352, 201, 0.88], [376, 204, 0.88],
  [310, 224, 0.9], [334, 219, 0.9], [360, 220, 0.9], [384, 222, 0.9]
];

const FRONT_SKELETON_X = [125, 149, 173, 197, 303, 327, 351, 375];

const DEFAULT_YEHEZKIEL_LOGO_SVG = `
<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 500 500" width="500" height="500">
  <defs>
    <path id="yh-arc-left" d="M 42 138 Q 146 122 246 80" fill="none" />
    <path id="yh-arc-right" d="M 254 80 Q 354 122 458 138" fill="none" />
    <clipPath id="yh-shield-inner">
      <path d="M 65 162 Q 155 150 250 147 Q 345 150 435 162 L 430 238 C 414 328 380 398 250 450 C 120 398 86 328 70 238 Z" />
    </clipPath>
  </defs>

  <rect width="500" height="500" fill="#ffffff" />

  <!-- Tipografi Lengkung YEHEZKIEL MINISTRY -->
  <text font-family="Georgia, 'Times New Roman', serif" font-size="31" font-weight="700" letter-spacing="1.2" fill="#ffffff" stroke="#111111" stroke-width="1.35">
    <textPath href="#yh-arc-left" xlink:href="#yh-arc-left" startOffset="50%" text-anchor="middle">YEHEZKIEL</textPath>
  </text>
  <text font-family="Georgia, 'Times New Roman', serif" font-size="31" font-weight="700" letter-spacing="1.5" fill="#ffffff" stroke="#111111" stroke-width="1.35">
    <textPath href="#yh-arc-right" xlink:href="#yh-arc-right" startOffset="50%" text-anchor="middle">MINISTRY</textPath>
  </text>

  <!-- Ornamen Pita Sayap Atas -->
  <g fill="none" stroke="#111111" stroke-linecap="round">
    <path d="M 52 142 Q 150 132 238 96" stroke-width="2" />
    <path d="M 68 145 Q 152 136 226 108" stroke-width="1.1" />
    <path d="M 88 146 Q 160 139 216 119" stroke-width="0.9" />
    <path d="M 448 142 Q 350 132 262 96" stroke-width="2" />
    <path d="M 432 145 Q 348 136 274 108" stroke-width="1.1" />
    <path d="M 412 146 Q 340 139 284 119" stroke-width="0.9" />
  </g>

  <!-- Bingkai Perisai Luar & Dalam -->
  <path d="M 50 148 Q 150 135 250 132 Q 350 135 450 148 L 444 238 C 428 338 388 410 250 470 C 112 410 72 338 56 238 Z" fill="#ffffff" stroke="#111111" stroke-width="3.2" stroke-linejoin="round" />
  <path d="M 56 154 Q 152 141 250 138 Q 348 141 444 154 L 438 238 C 423 334 384 404 250 462 C 116 404 77 334 62 238 Z" fill="none" stroke="#111111" stroke-width="1.2" stroke-linejoin="round" />
  <path d="M 65 162 Q 155 150 250 147 Q 345 150 435 162 L 430 238 C 414 328 380 398 250 450 C 120 398 86 328 70 238 Z" fill="#ffffff" stroke="#111111" stroke-width="2" stroke-linejoin="round" />

  <!-- Aksen Garis Tegas Bawah Bingkai Perisai -->
  <path d="M 102 356 L 152 406 M 114 356 L 160 402 M 398 356 L 348 406 M 386 356 L 340 402" stroke="#111111" stroke-width="2.2" />
  <path d="M 176 426 L 210 448 M 324 426 L 290 448" stroke="#111111" stroke-width="2.4" />

  <!-- Isi Perisai (Terpotong Rapi di Dalam Bingkai) -->
  <g clip-path="url(#yh-shield-inner)">
    <!-- Garis Cakrawala -->
    <line x1="94" y1="342" x2="406" y2="342" stroke="#111111" stroke-width="1.8" />

    <!-- Pasukan Lembah Tulang Kering (Latar & Depan) -->
    <g opacity="0.96">
      ${BACK_SKULL_COORDS.map(([x, y, s]) => buildMiniSkullSvg(x, y, s)).join('\n      ')}
      ${FRONT_SKELETON_X.map((x) => buildSkeletonWarriorSvg(x, 341, 0.94)).join('\n      ')}
    </g>

    <!-- Sosok Utama Ksatria / Prajurit Tengah -->
    <g>
      <!-- Pedang Diagonal di Belakang Bahu Kanan -->
      <g transform="translate(288 206) rotate(36)">
        <rect x="-5" y="-44" width="10" height="66" rx="2" fill="#e5e5e5" stroke="#111111" stroke-width="1.7" />
        <line x1="0" y1="-40" x2="0" y2="18" stroke="#111111" stroke-width="1.2" />
        <path d="M-18 -8 Q0 -14 18 -8 L16 -2 Q0 -6 -16 -2 Z" fill="#ffffff" stroke="#111111" stroke-width="1.7" />
        <path d="M-6 -44 Q0 -50 6 -44 L4 -36 L-4 -36 Z" fill="#111111" />
      </g>

      <!-- Jambul Kecil Atas Helm -->
      <path d="M 244 166 Q 250 154 256 166 L 266 172 Q 250 164 234 172 Z" fill="#ffffff" stroke="#111111" stroke-width="1.5" />
      <circle cx="250" cy="172" r="5" fill="#ffffff" stroke="#111111" stroke-width="1.5" />

      <!-- Helm & Visor -->
      <path d="M 224 190 Q 250 174 276 190 L 274 226 L 250 242 L 226 226 Z" fill="#ffffff" stroke="#111111" stroke-width="2.2" stroke-linejoin="round" />
      <path d="M 226 196 Q 250 184 274 196 M 226 204 Q 250 192 274 204" fill="none" stroke="#111111" stroke-width="2" />
      <path d="M 233 210 L 267 210 L 262 222 L 250 236 L 238 222 Z" fill="#111111" />
      <path d="M 248 210 L 252 210 L 251 232 L 249 232 Z" fill="#ffffff" />
      <path d="M 234 216 L 266 216" stroke="#ffffff" stroke-width="1.6" />

      <!-- Pelindung Bahu & Pelat Dada Ornamen -->
      <path d="M 192 270 Q 214 230 250 242 Q 286 230 308 270 Q 290 256 270 264 L 250 308 L 230 264 Q 210 256 192 270 Z" fill="#111111" stroke="#111111" stroke-width="1.5" stroke-linejoin="round" />
      <path d="M 200 264 Q 218 238 245 248 L 233 266 Q 216 254 200 264 Z" fill="#ffffff" stroke="#111111" stroke-width="1.2" />
      <path d="M 300 264 Q 282 238 255 248 L 267 266 Q 284 254 300 264 Z" fill="#ffffff" stroke="#111111" stroke-width="1.2" />
      <path d="M 232 252 L 268 252 L 250 296 Z" fill="#ffffff" stroke="#111111" stroke-width="1.8" />
      <path d="M 241 262 L 259 262 L 250 284 Z" fill="#111111" />

      <!-- Perisai Dada & Sabuk Bawah -->
      <path d="M 222 274 L 232 324 L 250 338 L 268 324 L 278 274" fill="#ffffff" stroke="#111111" stroke-width="2" />
      <path d="M 228 282 Q 250 302 272 282 L 265 322 Q 250 336 235 322 Z" fill="#111111" />
      <path d="M 236 292 L 250 326 L 264 292 L 250 304 Z" fill="#ffffff" />

      <!-- Jubah / Pilar Tengah & Sayap Bawah -->
      <path d="M 232 326 Q 250 306 268 326 L 278 368 Q 250 388 222 368 Z" fill="#111111" stroke="#111111" stroke-width="1.4" />
      <path d="M 234 334 Q 250 318 266 334 L 250 364 Z" fill="#ffffff" opacity="0.22" />
      <path d="M 238 370 L 262 370 L 256 410 L 250 422 L 244 410 Z" fill="#111111" />
      <path d="M 246 372 L 254 372 L 252 406 L 248 406 Z" fill="#ffffff" />
      <!-- Sayap Daun Sisi Bawah -->
      <path d="M 230 348 C 214 358 206 382 214 406 C 222 388 228 378 234 370 Z" fill="#ffffff" stroke="#111111" stroke-width="1.6" />
      <path d="M 270 348 C 286 358 294 382 286 406 C 278 388 272 378 266 370 Z" fill="#ffffff" stroke="#111111" stroke-width="1.6" />
      <path d="M 218 394 L 236 376 M 215 404 L 232 388 M 282 394 L 264 376 M 285 404 L 268 388" stroke="#111111" stroke-width="1.2" />

      <!-- Ornamen Jaring / Filigree Bawah -->
      <g transform="translate(250 428)">
        <ellipse cx="0" cy="0" rx="18" ry="15" fill="#ffffff" stroke="#111111" stroke-width="1.5" />
        <path d="M-12 -8 L12 8 M-14 -2 L10 12 M-10 -12 L14 2 M12 -8 L-12 8 M14 -2 L-10 12 M10 -12 L-14 2" stroke="#111111" stroke-width="1" />
        <path d="M-19 10 L-8 22 L0 16 L8 22 L19 10" fill="none" stroke="#111111" stroke-width="1.4" />
      </g>
    </g>

    <!-- Tahun 19 & 97 -->
    <text x="190" y="384" transform="rotate(-8 190 384)" text-anchor="middle" font-family="Georgia, 'Times New Roman', serif" font-size="38" font-weight="700" fill="#ffffff" stroke="#111111" stroke-width="1.7">19</text>
    <text x="310" y="384" transform="rotate(8 310 384)" text-anchor="middle" font-family="Georgia, 'Times New Roman', serif" font-size="38" font-weight="700" fill="#ffffff" stroke="#111111" stroke-width="1.7">97</text>
  </g>
</svg>
`.trim();

const DEFAULT_YEHEZKIEL_LOGO_URL = `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(
  DEFAULT_YEHEZKIEL_LOGO_SVG
)}`;

function BrandLogo({ sizeClass = 'w-12 h-12', className = '' }) {
  const [srcIndex, setSrcIndex] = useState(0);
  const currentSrc =
    srcIndex < LOGO_CANDIDATE_URLS.length
      ? LOGO_CANDIDATE_URLS[srcIndex]
      : DEFAULT_YEHEZKIEL_LOGO_URL;

  return (
    <div
      className={`${sizeClass} rounded-2xl bg-white p-0.5 border border-zinc-300/70 shadow-md flex items-center justify-center overflow-hidden shrink-0 ${className}`}
    >
      <img
        src={currentSrc}
        alt="Logo Yehezkiel Ministry 1997"
        className="w-full h-full object-contain"
        onError={() => {
          setSrcIndex((prev) =>
            prev < LOGO_CANDIDATE_URLS.length ? prev + 1 : prev
          );
        }}
      />
    </div>
  );
}

class WebPushNotificationService {
  constructor() {
    this.pushedNotifIds = new Set();
    this.vapidPublicKey = '';
    this.swRegistration = null;
    this.onVapidKeyChange = null;
  }

  markIdAsPushed(notifId) {
    if (!notifId) return;
    this.pushedNotifIds.add(notifId);
    if (this.pushedNotifIds.size > 150) {
      const trimmed = Array.from(this.pushedNotifIds).slice(-100);
      this.pushedNotifIds = new Set(trimmed);
    }
  }

  saveVapidPublicKey(key) {
    this.vapidPublicKey = String(key || '').trim();
    if (typeof this.onVapidKeyChange === 'function') {
      this.onVapidKeyChange(this.vapidPublicKey);
    }
  }

  getDevicePushStatus() {
    const ua = typeof navigator !== 'undefined' ? navigator.userAgent || '' : '';
    const isIOS = /iPhone|iPad|iPod/i.test(ua);
    const isAndroid = /Android/i.test(ua);
    const isStandalone =
      typeof window !== 'undefined' &&
      (window.matchMedia?.('(display-mode: standalone)').matches ||
        window.navigator?.standalone === true);
    const supported =
      typeof window !== 'undefined' && 'Notification' in window;
    const permission = supported ? Notification.permission : 'unsupported';
    const needsIOSHomeScreen = isIOS && !isStandalone;

    let platformLabel = 'Desktop Browser';
    if (isIOS) {
      platformLabel = isStandalone
        ? 'iPhone / iPad (PWA Home Screen)'
        : 'iPhone / iPad (Safari Browser)';
    } else if (isAndroid) {
      platformLabel = isStandalone
        ? 'Android (Aplikasi PWA)'
        : 'HP Android (Browser)';
    }

    return {
      supported,
      permission,
      isIOS,
      isAndroid,
      isStandalone,
      needsIOSHomeScreen,
      platformLabel
    };
  }

  async registerServiceWorkerIfAvailable() {
    if (typeof navigator === 'undefined' || !('serviceWorker' in navigator)) {
      return null;
    }
    try {
      const reg = await navigator.serviceWorker.register('/sw.js');
      this.swRegistration = reg;
      return reg;
    } catch {
      return null;
    }
  }

  urlBase64ToUint8Array(base64String) {
    const padding = '='.repeat((4 - (base64String.length % 4)) % 4);
    const base64 = (base64String + padding)
      .replace(/-/g, '+')
      .replace(/_/g, '/');
    const rawData = atob(base64);
    const outputArray = new Uint8Array(rawData.length);
    for (let i = 0; i < rawData.length; ++i) {
      outputArray[i] = rawData.charCodeAt(i);
    }
    return outputArray;
  }

  async enablePushOnThisDevice(member) {
    const status = this.getDevicePushStatus();
    if (status.needsIOSHomeScreen) {
      throw new Error(
        'Untuk iPhone/iPad: ketuk ikon Share → Add to Home Screen terlebih dahulu, lalu buka YehezkielHub dari Layar Utama.'
      );
    }
    if (!status.supported) {
      throw new Error(
        'Browser perangkat ini belum mendukung Web Push Notification.'
      );
    }

    const permission = await Notification.requestPermission();
    if (permission !== 'granted') {
      throw new Error(
        'Izin notifikasi ditolak atau belum diberikan di pengaturan browser.'
      );
    }

    const reg =
      this.swRegistration || (await this.registerServiceWorkerIfAvailable());
    if (reg && reg.pushManager && this.vapidPublicKey) {
      try {
        await reg.pushManager.subscribe({
          userVisibleOnly: true,
          applicationServerKey: this.urlBase64ToUint8Array(this.vapidPublicKey)
        });
      } catch (err) {
        console.warn('Langganan PushManager belum aktif:', err);
      }
    }

    await this.dispatchNativeSystemNotification({
      title: 'YehezkielHub • Push Aktif',
      body: `Shalom ${member?.fullName || 'Anggota'}! Notifikasi layar kunci telah aktif di ${status.platformLabel}.`,
      tag: 'yehezkielhub-push-enabled'
    });

    return { permission, platformLabel: status.platformLabel };
  }

  async dispatchNativeSystemNotification({
    title = 'YehezkielHub',
    body = '',
    tag = `yehezkielhub-${Date.now()}`
  } = {}) {
    if (
      typeof window === 'undefined' ||
      !('Notification' in window) ||
      Notification.permission !== 'granted'
    ) {
      return false;
    }

    const options = {
      body,
      tag,
      icon: '/logo.jpg',
      badge: '/logo.jpg',
      vibrate: [200, 100, 200]
    };

    try {
      const reg =
        this.swRegistration ||
        (navigator.serviceWorker
          ? await navigator.serviceWorker.getRegistration()
          : null);
      if (reg && typeof reg.showNotification === 'function') {
        await reg.showNotification(title, options);
        return true;
      }
      new Notification(title, options);
      return true;
    } catch {
      return false;
    }
  }

  generatePwaManifestCode() {
    return JSON.stringify(
      {
        name: 'YehezkielHub — Yehezkiel Ministry 1997',
        short_name: 'YehezkielHub',
        description:
          'Portal Manajemen Anggota, Pemuridan, Pengurus, Acara & Push Notification',
        start_url: '/',
        display: 'standalone',
        background_color: '#000000',
        theme_color: '#000000',
        icons: [
          {
            src: '/logo.jpg',
            sizes: '192x192',
            type: 'image/jpeg',
            purpose: 'any maskable'
          },
          {
            src: '/logo.jpg',
            sizes: '512x512',
            type: 'image/jpeg',
            purpose: 'any maskable'
          }
        ]
      },
      null,
      2
    );
  }

  generateServiceWorkerCode() {
    return `// Service Worker PWA & Web Push Notification — YehezkielHub
self.addEventListener('install', (event) => {
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(self.clients.claim());
});

self.addEventListener('push', (event) => {
  let payload = {
    title: 'YehezkielHub',
    body: 'Ada pembaruan baru di aplikasi YehezkielHub.'
  };
  try {
    if (event.data) {
      payload = Object.assign(payload, event.data.json());
    }
  } catch (e) {
    payload.body = event.data ? event.data.text() : payload.body;
  }

  event.waitUntil(
    self.registration.showNotification(payload.title, {
      body: payload.body,
      icon: '/logo.jpg',
      badge: '/logo.jpg',
      tag: payload.tag || 'yehezkielhub-push',
      vibrate: [200, 100, 200],
      data: { url: payload.url || '/' }
    })
  );
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const targetUrl = (event.notification.data && event.notification.data.url) || '/';
  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clients) => {
      for (const client of clients) {
        if ('focus' in client) return client.focus();
      }
      if (self.clients.openWindow) return self.clients.openWindow(targetUrl);
    })
  );
});`;
  }
}

class AppErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, errorMessage: '' };
  }

  static getDerivedStateFromError(error) {
    return {
      hasError: true,
      errorMessage: error?.message || 'Terjadi kesalahan tidak terduga pada aplikasi.'
    };
  }

  componentDidCatch(error, info) {
    console.error('YehezkielHub ErrorBoundary:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-zinc-950 text-zinc-100 flex items-center justify-center p-6">
          <div className="max-w-md w-full bg-zinc-900 border border-zinc-800 rounded-3xl p-6 space-y-4 text-center shadow-2xl">
            <h1 className="text-lg font-extrabold text-rose-400">
              Terjadi Kendala saat Memuat YehezkielHub
            </h1>
            <p className="text-xs text-zinc-300 font-mono bg-zinc-950 border border-zinc-800 rounded-xl p-3 break-words">
              {this.state.errorMessage}
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="w-full py-3 rounded-2xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-extrabold"
            >
              Muat Ulang Aplikasi
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

// ============================================================================
// 1C. KONSTA UI MOBILE PWA DESIGN SYSTEM (iOS LIQUID GLASS & MATERIAL 3)
// ============================================================================

const KonstaThemeContext = createContext({
  theme: 'ios',
  setTheme: () => { },
  mode: 'dark',
  setMode: () => { },
  deviceMode: 'PHONE',
  setDeviceMode: () => { },
  isIos: true,
  isDark: true
});

function useKonstaTheme() {
  return useContext(KonstaThemeContext);
}

function detectDefaultKonstaTheme() {
  if (typeof navigator === 'undefined') return 'ios';
  const ua = navigator.userAgent || '';
  if (/Android/i.test(ua)) return 'material';
  return 'ios';
}

function KonstaAppProvider({ children }) {
  const [prefs, setPrefs] = useState(() => ({
    theme: detectDefaultKonstaTheme(),
    mode: 'dark',
    deviceMode: 'PHONE'
  }));

  const updatePref = (key, value) => {
    setPrefs((prev) => ({ ...prev, [key]: value }));
  };

  useEffect(() => {
    let viewportMeta = document.querySelector('meta[name="viewport"]');
    if (!viewportMeta) {
      viewportMeta = document.createElement('meta');
      viewportMeta.name = 'viewport';
      document.head.appendChild(viewportMeta);
    }
    viewportMeta.content =
      'width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no, viewport-fit=cover';

    const ensureMeta = (name, content) => {
      let el = document.querySelector(`meta[name="${name}"]`);
      if (!el) {
        el = document.createElement('meta');
        el.name = name;
        document.head.appendChild(el);
      }
      el.content = content;
    };
    ensureMeta('apple-mobile-web-app-capable', 'yes');
    ensureMeta('mobile-web-app-capable', 'yes');
    ensureMeta(
      'apple-mobile-web-app-status-bar-style',
      prefs.mode === 'dark' ? 'black-translucent' : 'default'
    );
    ensureMeta(
      'theme-color',
      prefs.mode === 'dark'
        ? prefs.theme === 'ios'
          ? '#000000'
          : '#141218'
        : prefs.theme === 'ios'
          ? '#f2f2f7'
          : '#fef7ff'
    );

    const existingRoboto = document.querySelector(
      'link[href*="family=Roboto"]'
    );
    if (!existingRoboto) {
      const link = document.createElement('link');
      link.rel = 'stylesheet';
      link.href =
        'https://fonts.googleapis.com/css2?family=Roboto:wght@400;500;700;900&display=swap';
      document.head.appendChild(link);
    }

    if (prefs.mode === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }

    let styleEl = document.getElementById('yehezkielhub-konsta-css');
    if (!styleEl) {
      styleEl = document.createElement('style');
      styleEl.id = 'yehezkielhub-konsta-css';
      document.head.appendChild(styleEl);
    }
    styleEl.innerHTML = `
      @keyframes k-sheet-up {
        from { transform: translateY(100%); opacity: 0.7; }
        to { transform: translateY(0); opacity: 1; }
      }
      @keyframes k-fade-in {
        from { opacity: 0; }
        to { opacity: 1; }
      }
      @keyframes k-banner-down {
        from { transform: translateY(-120%) scale(0.95); opacity: 0; }
        to { transform: translateY(0) scale(1); opacity: 1; }
      }
      .k-sheet-animate { animation: k-sheet-up 0.34s cubic-bezier(0.32, 0.72, 0, 1) forwards; }
      .k-fade-animate { animation: k-fade-in 0.22s ease-out forwards; }
      .k-banner-animate { animation: k-banner-down 0.38s cubic-bezier(0.22, 1, 0.36, 1) forwards; }

      .konsta-root {
        -webkit-tap-highlight-color: transparent;
        -webkit-font-smoothing: antialiased;
        user-select: none;
      }
      .konsta-root input,
      .konsta-root textarea,
      .konsta-root select,
      .konsta-root pre,
      .konsta-root p {
        user-select: text;
      }
      .konsta-root[data-k-theme="ios"] {
        font-family: -apple-system, BlinkMacSystemFont, "SF Pro Display", "SF Pro Text", "Helvetica Neue", system-ui, sans-serif;
      }
      .konsta-root[data-k-theme="material"] {
        font-family: "Roboto", system-ui, -apple-system, sans-serif;
      }

      .k-scroll-area {
        -webkit-overflow-scrolling: touch;
        overscroll-behavior-y: contain;
        scrollbar-width: none;
      }
      .k-scroll-area::-webkit-scrollbar { display: none; }

      .k-pt-safe { padding-top: max(12px, env(safe-area-inset-top)); }
      .k-pb-safe { padding-bottom: max(12px, env(safe-area-inset-bottom)); }

      .k-ios-glass-dark {
        background: rgba(28, 28, 30, 0.76);
        backdrop-filter: blur(28px) saturate(180%);
        -webkit-backdrop-filter: blur(28px) saturate(180%);
        box-shadow: inset 0 0.5px 0 rgba(255,255,255,0.22), 0 12px 32px rgba(0,0,0,0.45);
      }
      .k-ios-glass-light {
        background: rgba(255, 255, 255, 0.78);
        backdrop-filter: blur(28px) saturate(180%);
        -webkit-backdrop-filter: blur(28px) saturate(180%);
        box-shadow: inset 0 0.5px 0 rgba(255,255,255,0.9), 0 10px 28px rgba(0,0,0,0.12);
      }
      .k-hairline-b-dark { box-shadow: inset 0 -0.5px 0 rgba(255,255,255,0.16); }
      .k-hairline-b-light { box-shadow: inset 0 -0.5px 0 rgba(60,60,67,0.18); }
      .k-hairline-t-dark { box-shadow: inset 0 0.5px 0 rgba(255,255,255,0.16); }
      .k-hairline-t-light { box-shadow: inset 0 0.5px 0 rgba(60,60,67,0.18); }

      .k-touchable { transition: transform 0.14s cubic-bezier(0.25, 0.8, 0.25, 1), opacity 0.14s ease, background-color 0.15s ease; }
      .k-touchable:active { transform: scale(0.97); opacity: 0.82; }

      @media (min-width: 768px) {
        .konsta-phone-frame {
          transform: translate3d(0, 0, 0);
        }
        .konsta-phone-frame .lg\\:grid-cols-12,
        .konsta-phone-frame .xl\\:grid-cols-2,
        .konsta-phone-frame .xl\\:grid-cols-3,
        .konsta-phone-frame .xl\\:grid-cols-4,
        .konsta-phone-frame .lg\\:grid-cols-3,
        .konsta-phone-frame .md\\:grid-cols-2,
        .konsta-phone-frame .md\\:grid-cols-3,
        .konsta-phone-frame .sm\\:grid-cols-2,
        .konsta-phone-frame .sm\\:grid-cols-3,
        .konsta-phone-frame .sm\\:grid-cols-12 {
          grid-template-columns: repeat(1, minmax(0, 1fr)) !important;
        }
        .konsta-phone-frame .k-keep-grid-2 {
          grid-template-columns: repeat(2, minmax(0, 1fr)) !important;
        }
        .konsta-phone-frame .k-keep-grid-3 {
          grid-template-columns: repeat(3, minmax(0, 1fr)) !important;
        }
        .konsta-phone-frame .k-keep-grid-4 {
          grid-template-columns: repeat(4, minmax(0, 1fr)) !important;
        }
        .konsta-phone-frame .lg\\:col-span-4,
        .konsta-phone-frame .lg\\:col-span-5,
        .konsta-phone-frame .lg\\:col-span-6,
        .konsta-phone-frame .lg\\:col-span-7,
        .konsta-phone-frame .lg\\:col-span-8,
        .konsta-phone-frame .sm\\:col-span-5,
        .konsta-phone-frame .sm\\:col-span-7 {
          grid-column: span 1 / span 1 !important;
        }
        .konsta-phone-frame .sm\\:flex-row:not(.k-keep-row),
        .konsta-phone-frame .lg\\:flex-row:not(.k-keep-row) {
          flex-direction: column !important;
          align-items: stretch !important;
        }
        .konsta-phone-frame .sm\\:w-64 { width: 100% !important; }
        .konsta-phone-frame main .sticky { position: static !important; }
        .konsta-phone-frame main h1 { font-size: 1.25rem !important; line-height: 1.65rem !important; }
        .konsta-phone-frame main h2 { font-size: 1rem !important; line-height: 1.4rem !important; }
        .konsta-phone-frame main .rounded-3xl { border-radius: 1.25rem !important; }
      }

      .konsta-root[data-k-theme="ios"][data-k-mode="dark"] .k-app-canvas { background-color: #000000; color: #ffffff; }
      .konsta-root[data-k-theme="material"][data-k-mode="dark"] .k-app-canvas { background-color: #141218; color: #e6e0e9; }
      .konsta-root[data-k-theme="ios"][data-k-mode="dark"] main .bg-zinc-900,
      .konsta-root[data-k-theme="ios"][data-k-mode="dark"] main [class*="bg-zinc-900/"] { background-color: #1c1c1e !important; border-color: rgba(255,255,255,0.12) !important; }
      .konsta-root[data-k-theme="ios"][data-k-mode="dark"] main .bg-zinc-950,
      .konsta-root[data-k-theme="ios"][data-k-mode="dark"] main [class*="bg-zinc-950/"] { background-color: #2c2c2e !important; border-color: rgba(255,255,255,0.12) !important; }
      .konsta-root[data-k-theme="material"][data-k-mode="dark"] main .bg-zinc-900,
      .konsta-root[data-k-theme="material"][data-k-mode="dark"] main [class*="bg-zinc-900/"] { background-color: #211f26 !important; border-color: #49454f !important; }
      .konsta-root[data-k-theme="material"][data-k-mode="dark"] main .bg-zinc-950,
      .konsta-root[data-k-theme="material"][data-k-mode="dark"] main [class*="bg-zinc-950/"] { background-color: #2b2930 !important; border-color: #49454f !important; }

      .konsta-root[data-k-theme="ios"][data-k-mode="light"] .k-app-canvas { background-color: #f2f2f7; color: #000000; }
      .konsta-root[data-k-theme="material"][data-k-mode="light"] .k-app-canvas { background-color: #fef7ff; color: #1d1b20; }
      .konsta-root[data-k-mode="light"] main .bg-zinc-900,
      .konsta-root[data-k-mode="light"] main [class*="bg-zinc-900/"] { background-color: #ffffff !important; border-color: rgba(60,60,67,0.15) !important; box-shadow: 0 1px 2px rgba(0,0,0,0.04) !important; }
      .konsta-root[data-k-mode="light"] main .bg-zinc-950,
      .konsta-root[data-k-mode="light"] main [class*="bg-zinc-950/"] { background-color: #f2f2f7 !important; border-color: rgba(60,60,67,0.15) !important; }
      .konsta-root[data-k-mode="light"] main .bg-zinc-800,
      .konsta-root[data-k-mode="light"] main [class*="bg-zinc-800/"] { background-color: #e5e5ea !important; border-color: rgba(60,60,67,0.15) !important; color: #1c1c1e !important; }
      .konsta-root[data-k-mode="light"] main .border-zinc-800,
      .konsta-root[data-k-mode="light"] main .border-zinc-700,
      .konsta-root[data-k-mode="light"] main [class*="border-zinc-800/"],
      .konsta-root[data-k-mode="light"] main [class*="border-zinc-700/"] { border-color: rgba(60,60,67,0.16) !important; }
      .konsta-root[data-k-mode="light"] main .text-zinc-100,
      .konsta-root[data-k-mode="light"] main .text-zinc-200 { color: #18181b !important; }
      .konsta-root[data-k-mode="light"] main .text-zinc-300 { color: #3f3f46 !important; }
      .konsta-root[data-k-mode="light"] main .text-zinc-400 { color: #52525b !important; }
      .konsta-root[data-k-mode="light"] main .text-zinc-500 { color: #71717a !important; }
      .konsta-root[data-k-mode="light"] main .text-amber-300,
      .konsta-root[data-k-mode="light"] main .text-amber-400 { color: #b45309 !important; }
      .konsta-root[data-k-mode="light"] main .text-emerald-300,
      .konsta-root[data-k-mode="light"] main .text-emerald-400 { color: #047857 !important; }
      .konsta-root[data-k-mode="light"] main .text-indigo-300,
      .konsta-root[data-k-mode="light"] main .text-indigo-400 { color: #4338ca !important; }
      .konsta-root[data-k-mode="light"] main .text-rose-300,
      .konsta-root[data-k-mode="light"] main .text-rose-400 { color: #be123c !important; }
      .konsta-root[data-k-mode="light"] main .text-purple-300 { color: #7e22ce !important; }
      .konsta-root[data-k-mode="light"] main .text-teal-300 { color: #0f766e !important; }
      .konsta-root[data-k-mode="light"] main .text-sky-300 { color: #0369a1 !important; }
      .konsta-root[data-k-mode="light"] main :is(h1, h2, h3, h4, p, span, strong, label).text-white:not(.k-keep-white):not(.bg-indigo-600):not(.bg-rose-600) { color: #09090b !important; }
      .konsta-root[data-k-mode="light"] main :is(.k-dark-card, .k-dark-card *, .bg-indigo-600, .bg-indigo-600 *, .bg-rose-600, .bg-rose-600 *, .bg-rose-500, .bg-rose-500 *, .k-keep-white) { color: #ffffff !important; }
      .konsta-root[data-k-mode="light"] main .bg-indigo-950\\/25,
      .konsta-root[data-k-mode="light"] main .bg-indigo-950\\/30,
      .konsta-root[data-k-mode="light"] main .bg-indigo-950\\/35,
      .konsta-root[data-k-mode="light"] main .bg-indigo-950\\/50,
      .konsta-root[data-k-mode="light"] main .bg-emerald-950\\/20,
      .konsta-root[data-k-mode="light"] main .bg-emerald-950\\/30,
      .konsta-root[data-k-mode="light"] main .bg-emerald-950\\/40 { background-color: #eef2ff !important; }
      .konsta-root[data-k-mode="light"] main .k-poster-overlay { background: linear-gradient(to top, rgba(9,9,11,0.9), transparent, rgba(9,9,11,0.4)) !important; }
      .konsta-root[data-k-mode="light"] main input,
      .konsta-root[data-k-mode="light"] select,
      .konsta-root[data-k-mode="light"] textarea { background-color: #ffffff !important; color: #09090b !important; border-color: rgba(60,60,67,0.22) !important; }
      .konsta-root[data-k-mode="light"] main .k-dark-card .text-amber-300,
      .konsta-root[data-k-mode="light"] main .k-dark-card .text-emerald-400 { color: #fcd34d !important; }
      .konsta-root[data-k-mode="light"] main .k-dark-card .text-zinc-300 { color: #e4e4e7 !important; }
      .konsta-root[data-k-mode="light"] main .k-dark-card.bg-gradient-to-r { background: linear-gradient(135deg, #1e1b4b, #312e81, #0f172a) !important; }
      .konsta-root[data-k-mode="light"] main .k-dark-card.k-emerald-hero { background: linear-gradient(135deg, #064e3b, #115e59, #0f172a) !important; }
    `;
  }, [prefs]);

  const value = {
    theme: prefs.theme,
    setTheme: (val) => updatePref('theme', val),
    mode: prefs.mode,
    setMode: (val) => updatePref('mode', val),
    deviceMode: prefs.deviceMode,
    setDeviceMode: (val) => updatePref('deviceMode', val),
    isIos: prefs.theme === 'ios',
    isDark: prefs.mode === 'dark'
  };

  return (
    <KonstaThemeContext.Provider value={value}>
      <div
        className="konsta-root w-full min-h-[100dvh]"
        data-k-theme={prefs.theme}
        data-k-mode={prefs.mode}
      >
        {children}
      </div>
    </KonstaThemeContext.Provider>
  );
}

function KonstaBlockTitle({ children, className = '' }) {
  const { isIos, isDark } = useKonstaTheme();
  return (
    <div
      className={`px-2 pt-3 pb-1.5 flex items-center justify-between ${isIos
          ? `text-[11px] font-semibold uppercase tracking-wider ${isDark ? 'text-zinc-400' : 'text-zinc-500'
          }`
          : `text-xs font-bold tracking-tight ${isDark ? 'text-indigo-300' : 'text-indigo-700'
          }`
        } ${className}`}
    >
      {children}
    </div>
  );
}

function KonstaSegmented({ options = [], value, onChange, className = '' }) {
  const { isIos, isDark } = useKonstaTheme();
  return (
    <div
      className={`p-1 flex items-center gap-1 ${isIos
          ? `rounded-xl ${isDark ? 'bg-zinc-800/90' : 'bg-zinc-200/80'}`
          : `rounded-full border ${isDark
            ? 'bg-zinc-900 border-zinc-700'
            : 'bg-zinc-100 border-zinc-300'
          }`
        } ${className}`}
    >
      {options.map((opt) => {
        const active = value === opt.value;
        return (
          <button
            key={opt.value}
            type="button"
            onClick={() => onChange(opt.value)}
            className={`k-touchable flex-1 py-1.5 px-2.5 text-xs font-bold flex items-center justify-center gap-1.5 transition-all ${isIos ? 'rounded-lg' : 'rounded-full'
              } ${active
                ? isIos
                  ? isDark
                    ? 'bg-zinc-600/90 text-white shadow-sm'
                    : 'bg-white text-black shadow-sm'
                  : isDark
                    ? 'bg-indigo-500/30 text-indigo-200'
                    : 'bg-indigo-600 text-white shadow-sm'
                : isDark
                  ? 'text-zinc-400 hover:text-zinc-200'
                  : 'text-zinc-600 hover:text-black'
              }`}
          >
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}

function KonstaNavbar({ title, subtitle, left, right }) {
  const { isIos, isDark } = useKonstaTheme();
  return (
    <header
      className={`shrink-0 sticky top-0 z-30 k-pt-safe px-3.5 pb-2.5 transition-colors ${isIos
          ? isDark
            ? 'bg-black/75 backdrop-blur-2xl k-hairline-b-dark'
            : 'bg-[#f2f2f7]/80 backdrop-blur-2xl k-hairline-b-light'
          : isDark
            ? 'bg-[#141218]/95 backdrop-blur-md border-b border-white/10'
            : 'bg-[#fef7ff]/95 backdrop-blur-md border-b border-zinc-200'
        }`}
    >
      <div className="flex items-center justify-between gap-2 min-h-[42px]">
        <div className="flex items-center gap-2.5 min-w-0 flex-1">
          {left}
          <div className="min-w-0">
            <h2
              className={`truncate leading-tight ${isIos
                  ? `text-[17px] font-bold tracking-tight ${isDark ? 'text-white' : 'text-black'
                  }`
                  : `text-[19px] font-medium ${isDark ? 'text-zinc-100' : 'text-zinc-900'
                  }`
                }`}
            >
              {title}
            </h2>
            {subtitle && (
              <p
                className={`text-[11px] truncate ${isDark ? 'text-zinc-400' : 'text-zinc-500'
                  }`}
              >
                {subtitle}
              </p>
            )}
          </div>
        </div>
        <div className="flex items-center gap-1.5 shrink-0">{right}</div>
      </div>
    </header>
  );
}

function KonstaTabbar({ items = [], activeId, onSelect }) {
  const { isIos, isDark } = useKonstaTheme();

  if (isIos) {
    return (
      <div
        className="absolute bottom-0 left-0 right-0 z-30 px-3 pointer-events-none"
        style={{ paddingBottom: 'max(10px, env(safe-area-inset-bottom))' }}
      >
        <nav
          aria-label="Navigasi Utama"
          className={`pointer-events-auto mx-auto max-w-md rounded-full p-1.5 flex items-center justify-between gap-0.5 ${isDark ? 'k-ios-glass-dark' : 'k-ios-glass-light'
            }`}
        >
          {items.map((item) => {
            const Icon = item.icon;
            const active = activeId === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelect(item.id)}
                className={`k-touchable relative flex-1 py-1.5 px-1 rounded-full flex flex-col items-center justify-center gap-0.5 min-w-0 transition-all ${active
                    ? isDark
                      ? 'bg-white/15 text-[#0a84ff]'
                      : 'bg-black/[0.06] text-[#007aff]'
                    : isDark
                      ? 'text-zinc-400 hover:text-zinc-200'
                      : 'text-zinc-600 hover:text-black'
                  }`}
              >
                <div className="relative">
                  <Icon
                    className="w-[21px] h-[21px]"
                    strokeWidth={active ? 2.4 : 1.9}
                  />
                  {item.badge > 0 && (
                    <span className="absolute -top-1.5 -right-2.5 min-w-[16px] h-[16px] px-1 rounded-full bg-[#ff3b30] text-white text-[9px] font-black flex items-center justify-center shadow">
                      {item.badge > 99 ? '99+' : item.badge}
                    </span>
                  )}
                </div>
                <span
                  className={`text-[10px] leading-tight truncate max-w-full ${active ? 'font-bold' : 'font-medium'
                    }`}
                >
                  {item.label}
                </span>
              </button>
            );
          })}
        </nav>
      </div>
    );
  }

  return (
    <nav
      aria-label="Navigasi Utama"
      className={`shrink-0 z-30 w-full px-1.5 pt-2 flex items-center justify-around border-t ${isDark
          ? 'bg-[#211f26] border-white/10 text-zinc-300'
          : 'bg-[#f3edf7] border-zinc-200 text-zinc-700'
        }`}
      style={{ paddingBottom: 'max(10px, env(safe-area-inset-bottom))' }}
    >
      {items.map((item) => {
        const Icon = item.icon;
        const active = activeId === item.id;
        return (
          <button
            key={item.id}
            type="button"
            onClick={() => onSelect(item.id)}
            className="k-touchable flex-1 flex flex-col items-center justify-center gap-1 min-w-0 py-0.5"
          >
            <div
              className={`relative px-4 py-1 rounded-full transition-colors ${active
                  ? isDark
                    ? 'bg-[#4f378b] text-[#eaddff]'
                    : 'bg-[#eaddff] text-[#21005d]'
                  : 'text-current opacity-80'
                }`}
            >
              <Icon
                className="w-[20px] h-[20px]"
                strokeWidth={active ? 2.4 : 1.9}
              />
              {item.badge > 0 && (
                <span className="absolute -top-1 -right-0 min-w-[16px] h-[16px] px-1 rounded-full bg-[#b3261e] text-white text-[9px] font-black flex items-center justify-center">
                  {item.badge > 99 ? '99+' : item.badge}
                </span>
              )}
            </div>
            <span
              className={`text-[11px] leading-tight truncate max-w-full ${active
                  ? isDark
                    ? 'font-bold text-white'
                    : 'font-bold text-[#1d1b20]'
                  : 'font-medium opacity-80'
                }`}
            >
              {item.label}
            </span>
          </button>
        );
      })}
    </nav>
  );
}

function KonstaSheet({ opened, onClose, title, subtitle, children }) {
  const { isIos, isDark } = useKonstaTheme();
  if (!opened) return null;

  return (
    <div className="fixed inset-0 z-50 flex flex-col justify-end">
      <div
        onClick={onClose}
        className="absolute inset-0 bg-black/55 backdrop-blur-[2px] k-fade-animate"
      />
      <div
        role="dialog"
        aria-modal="true"
        className={`relative w-full max-h-[88dvh] flex flex-col overflow-hidden shadow-2xl k-sheet-animate ${isIos
            ? `rounded-t-[28px] ${isDark
              ? 'bg-[#1c1c1e] text-white border-t border-white/15'
              : 'bg-[#f2f2f7] text-black border-t border-black/10'
            }`
            : `rounded-t-[28px] ${isDark
              ? 'bg-[#1d1b20] text-[#e6e0e9]'
              : 'bg-[#f7f2fa] text-[#1d1b20]'
            }`
          }`}
        style={{ paddingBottom: 'max(14px, env(safe-area-inset-bottom))' }}
      >
        <div className="pt-2.5 pb-1 flex justify-center shrink-0">
          <div
            className={`w-10 h-1 rounded-full ${isDark ? 'bg-white/25' : 'bg-black/20'
              }`}
          />
        </div>

        {(title || subtitle) && (
          <div
            className={`px-5 pb-3 pt-1 flex items-center justify-between gap-3 shrink-0 ${isDark ? 'k-hairline-b-dark' : 'k-hairline-b-light'
              }`}
          >
            <div className="min-w-0">
              {title && (
                <h3 className="text-base font-extrabold truncate">{title}</h3>
              )}
              {subtitle && (
                <p
                  className={`text-xs truncate ${isDark ? 'text-zinc-400' : 'text-zinc-500'
                    }`}
                >
                  {subtitle}
                </p>
              )}
            </div>
            <button
              type="button"
              onClick={onClose}
              className={`k-touchable w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${isDark
                  ? 'bg-zinc-800 text-zinc-300'
                  : 'bg-zinc-200 text-zinc-700'
                }`}
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        <div className="overflow-y-auto k-scroll-area flex-1 px-4 py-3 space-y-3">
          {children}
        </div>
      </div>
    </div>
  );
}

function KonstaList({ children, className = '' }) {
  const { isIos, isDark } = useKonstaTheme();
  return (
    <div
      className={`overflow-hidden ${isIos
          ? `rounded-2xl ${isDark
            ? 'bg-[#2c2c2e] divide-y divide-white/10'
            : 'bg-white divide-y divide-zinc-200/80'
          }`
          : `rounded-2xl border ${isDark
            ? 'bg-[#2b2930] border-white/10 divide-y divide-white/10'
            : 'bg-white border-zinc-200 divide-y divide-zinc-100'
          }`
        } ${className}`}
    >
      {children}
    </div>
  );
}

function KonstaListItem({
  icon: Icon,
  iconBg = 'bg-indigo-600',
  title,
  subtitle,
  badge,
  active = false,
  danger = false,
  onClick,
  after
}) {
  const { isIos, isDark } = useKonstaTheme();
  return (
    <button
      type="button"
      onClick={onClick}
      className={`k-touchable w-full px-3.5 py-3 flex items-center justify-between gap-3 text-left transition-colors ${active
          ? isDark
            ? 'bg-indigo-500/20'
            : 'bg-indigo-50'
          : isDark
            ? 'hover:bg-white/[0.04]'
            : 'hover:bg-black/[0.03]'
        }`}
    >
      <div className="flex items-center gap-3 min-w-0">
        {Icon && (
          <div
            className={`w-8 h-8 ${isIos ? 'rounded-lg' : 'rounded-full'
              } flex items-center justify-center text-white shrink-0 ${danger ? 'bg-rose-600' : iconBg
              }`}
          >
            <Icon className="w-4 h-4" />
          </div>
        )}
        <div className="min-w-0">
          <p
            className={`text-sm font-semibold truncate ${danger
                ? 'text-rose-500'
                : active
                  ? isDark
                    ? 'text-indigo-300 font-bold'
                    : 'text-indigo-700 font-bold'
                  : isDark
                    ? 'text-white'
                    : 'text-zinc-900'
              }`}
          >
            {title}
          </p>
          {subtitle && (
            <p
              className={`text-[11px] truncate ${isDark ? 'text-zinc-400' : 'text-zinc-500'
                }`}
            >
              {subtitle}
            </p>
          )}
        </div>
      </div>
      <div className="flex items-center gap-2 shrink-0">
        {badge > 0 && (
          <span className="px-2 py-0.5 rounded-full bg-rose-500 text-white text-[10px] font-black">
            {badge}
          </span>
        )}
        {after || (
          <ChevronRight
            className={`w-4 h-4 ${isDark ? 'text-zinc-500' : 'text-zinc-400'}`}
          />
        )}
      </div>
    </button>
  );
}

function KonstaNotificationBanner({ message, onClose }) {
  const { isIos, isDark } = useKonstaTheme();
  if (!message) return null;

  if (isIos) {
    return (
      <div
        className="fixed top-0 left-0 right-0 z-[60] px-3 pointer-events-none"
        style={{ paddingTop: 'max(10px, env(safe-area-inset-top))' }}
      >
        <div
          onClick={onClose}
          className={`pointer-events-auto mx-auto max-w-md rounded-2xl p-3 flex items-center gap-3 cursor-pointer k-banner-animate ${isDark
              ? 'k-ios-glass-dark text-white border border-white/15'
              : 'k-ios-glass-light text-black border border-black/10'
            }`}
        >
          <div className="w-8 h-8 rounded-lg bg-emerald-500 flex items-center justify-center text-white shrink-0">
            <CheckCircle className="w-4 h-4" />
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[10px] font-bold uppercase tracking-wider opacity-60">
                YehezkielHub
              </span>
              <span className="text-[10px] opacity-50">sekarang</span>
            </div>
            <p className="text-xs font-semibold leading-snug line-clamp-2">
              {message}
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed bottom-20 left-3 right-3 z-[60] flex justify-center pointer-events-none">
      <div
        onClick={onClose}
        className={`pointer-events-auto max-w-md w-full rounded-xl px-4 py-3 shadow-xl flex items-center gap-2.5 text-xs font-medium cursor-pointer k-fade-animate ${isDark ? 'bg-[#e6e0e9] text-[#322f35]' : 'bg-[#322f35] text-[#f5eff7]'
          }`}
      >
        <CheckCircle className="w-4 h-4 text-emerald-500 shrink-0" />
        <span className="flex-1 leading-snug">{message}</span>
        <X className="w-4 h-4 opacity-60 shrink-0" />
      </div>
    </div>
  );
}

// ============================================================================
// 2. DOMAIN MODELS & SERVICES (OBJECT-ORIENTED PROGRAMMING)
// ============================================================================

class Division {
  constructor({
    id,
    code,
    name,
    description = '',
    createdAt = new Date().toISOString(),
    updatedAt = new Date().toISOString()
  }) {
    this.id = id;
    this.code = String(code || '').toUpperCase().trim();
    this.name = String(name || '').trim();
    this.description = String(description || '').trim();
    this.createdAt = createdAt;
    this.updatedAt = updatedAt;
  }

  updateDetails({ code, name, description }) {
    if (code !== undefined) this.code = String(code).toUpperCase().trim();
    if (name !== undefined) this.name = String(name).trim();
    if (description !== undefined) this.description = String(description).trim();
    this.updatedAt = new Date().toISOString();
    return this;
  }

  clone() {
    return new Division({ ...this });
  }
}

class Member {
  constructor({
    id,
    registrationNumber = null,
    username,
    email,
    password,
    fullName,
    gender,
    campus,
    batch,
    academicStatus = ACADEMIC_STATUS.MAHASISWA_AKTIF,
    birthDate,
    address,
    mentorId = null,
    externalMentorName = '',
    committeeRole = COMMITTEE_ROLES.NONE,
    divisionName = '',
    hasEventAccess = false,
    status = MEMBER_STATUS.PENDING,
    createdAt = new Date().toISOString(),
    validatedBy = null,
    validatedAt = null,
    validationNotes = ''
  }) {
    this.id = id;
    this.registrationNumber = registrationNumber;
    this.username = username;
    this.email = email;
    this.password = password;
    this.fullName = fullName;
    this.gender = gender;
    this.campus = campus;
    this.batch = String(batch || '2026');
    this.academicStatus = academicStatus || ACADEMIC_STATUS.MAHASISWA_AKTIF;
    this.birthDate = birthDate;
    this.address = address;
    this.mentorId = mentorId;
    this.externalMentorName = externalMentorName;
    this.committeeRole = committeeRole;
    this.divisionName = divisionName;
    this.hasEventAccess = Boolean(hasEventAccess);
    this.status = status;
    this.createdAt = createdAt;
    this.validatedBy = validatedBy;
    this.validatedAt = validatedAt;
    this.validationNotes = validationNotes;
  }

  isDiscipleshipMember() {
    return true;
  }

  getDirectMentees(allMembers = []) {
    return allMembers.filter(
      (m) => m.status === MEMBER_STATUS.APPROVED && m.mentorId === this.id
    );
  }

  isDiscipler(allMembers = []) {
    return this.getDirectMentees(allMembers).length > 0;
  }

  isLeader() {
    return (
      this.status === MEMBER_STATUS.APPROVED &&
      this.committeeRole === COMMITTEE_ROLES.LEADER
    );
  }

  isSecretary() {
    return (
      this.status === MEMBER_STATUS.APPROVED &&
      this.committeeRole === COMMITTEE_ROLES.SEKRETARIS
    );
  }

  isTreasurer() {
    return (
      this.status === MEMBER_STATUS.APPROVED &&
      this.committeeRole === COMMITTEE_ROLES.BENDAHARA
    );
  }

  isDivisionCoordinator() {
    return (
      this.status === MEMBER_STATUS.APPROVED &&
      this.committeeRole === COMMITTEE_ROLES.KOORD_DIVISI
    );
  }

  canValidate() {
    return this.isLeader() || this.isSecretary();
  }

  canManageFinance() {
    return this.isLeader() || this.isTreasurer();
  }

  canManageEvents() {
    return (
      this.status === MEMBER_STATUS.APPROVED &&
      ((this.committeeRole === COMMITTEE_ROLES.KOORD_DIVISI &&
        this.hasEventAccess === true) ||
        this.isLeader())
    );
  }

  getMentorDisplayName(allMembers = []) {
    if (this.mentorId === 'EXTERNAL') {
      return `${this.externalMentorName || 'Pembimbing Luar'} (Eksternal)`;
    }
    const mentor = allMembers.find((m) => m.id === this.mentorId);
    return mentor ? mentor.fullName : 'Belum ditentukan';
  }

  getRoleBadgeInfo() {
    switch (this.committeeRole) {
      case COMMITTEE_ROLES.LEADER:
        return {
          label: 'Leader Persekutuan',
          style: 'bg-amber-100 text-amber-900 border-amber-300'
        };
      case COMMITTEE_ROLES.SEKRETARIS:
        return {
          label: 'Sekretaris',
          style: 'bg-indigo-100 text-indigo-900 border-indigo-300'
        };
      case COMMITTEE_ROLES.BENDAHARA:
        return {
          label: 'Bendahara',
          style: 'bg-emerald-100 text-emerald-900 border-emerald-300'
        };
      case COMMITTEE_ROLES.KOORD_DIVISI:
        return {
          label: `Koord. Divisi ${this.divisionName || ''}`.trim(),
          style: 'bg-purple-100 text-purple-900 border-purple-300'
        };
      case COMMITTEE_ROLES.ANGGOTA_DIVISI:
        return {
          label: `Anggota Divisi ${this.divisionName || ''}`.trim(),
          style: 'bg-sky-100 text-sky-900 border-sky-300'
        };
      default:
        return {
          label: 'Anggota',
          style: 'bg-slate-100 text-slate-700 border-slate-300'
        };
    }
  }

  updatePersonalData({
    fullName,
    gender,
    campus,
    batch,
    academicStatus,
    birthDate,
    address,
    email,
    password
  }) {
    if (fullName !== undefined) this.fullName = fullName.trim();
    if (gender !== undefined) this.gender = gender;
    if (campus !== undefined) this.campus = campus.trim();
    if (batch !== undefined) this.batch = String(batch).trim();
    if (academicStatus !== undefined) this.academicStatus = academicStatus;
    if (birthDate !== undefined) this.birthDate = birthDate;
    if (address !== undefined) this.address = address.trim();
    if (email !== undefined) this.email = email.trim();
    if (password !== undefined && password.trim() !== '') {
      this.password = password;
    }
    return this;
  }

  getCurriculumProgress(allReports = []) {
    const coreBooks = ['BDK-1', 'BDK-2', 'BDK-3', 'PK-1', 'PK-2', 'PK-3'];
    const attendedReports = allReports.filter((r) =>
      r.attendeeIds.includes(this.id)
    );
    const ledReports = allReports.filter((r) => r.disciplerId === this.id);

    const bookBreakdown = coreBooks.map((book) => {
      const asMentee = attendedReports.filter(
        (r) => r.materialCategory === book
      );
      const asDiscipler = ledReports.filter((r) => r.materialCategory === book);
      const chapters = [
        ...new Set(
          [...asMentee, ...asDiscipler]
            .map((r) => r.bookChapterTitle)
            .filter(Boolean)
        )
      ];
      return {
        book,
        menteeCount: asMentee.length,
        disciplerCount: asDiscipler.length,
        totalSessions: asMentee.length + asDiscipler.length,
        chapters
      };
    });

    const completedBooksCount = bookBreakdown.filter(
      (b) => b.totalSessions > 0
    ).length;
    const percentage = Math.round(
      (completedBooksCount / coreBooks.length) * 100
    );

    return {
      bookBreakdown,
      completedBooksCount,
      totalBooks: coreBooks.length,
      percentage
    };
  }

  getDiscipleshipHealthStatus(allMembers = [], allReports = []) {
    const mentees = this.getDirectMentees(allMembers);
    if (mentees.length === 0) {
      return {
        isDiscipler: false,
        level: 'NONE',
        label: 'Murid (Belum Membimbing)',
        daysSinceLast: null,
        lastMeetingDate: null
      };
    }

    const myReports = allReports
      .filter((r) => r.disciplerId === this.id && r.meetingDate)
      .sort((a, b) => new Date(b.meetingDate) - new Date(a.meetingDate));

    if (myReports.length === 0) {
      return {
        isDiscipler: true,
        level: 'RED',
        label: 'Belum Ada Laporan Pertemuan',
        daysSinceLast: null,
        lastMeetingDate: null
      };
    }

    const lastDateStr = myReports[0].meetingDate;
    const lastDate = new Date(lastDateStr);
    const now = new Date();
    const diffDays = Math.max(
      0,
      Math.floor((now - lastDate) / (1000 * 60 * 60 * 24))
    );

    if (diffDays <= 14) {
      return {
        isDiscipler: true,
        level: 'GREEN',
        label: `Aktif (${diffDays} hari lalu)`,
        daysSinceLast: diffDays,
        lastMeetingDate: lastDateStr
      };
    }
    if (diffDays <= 30) {
      return {
        isDiscipler: true,
        level: 'YELLOW',
        label: `Perlu Follow-Up (${diffDays} hari lalu)`,
        daysSinceLast: diffDays,
        lastMeetingDate: lastDateStr
      };
    }
    return {
      isDiscipler: true,
      level: 'RED',
      label: `Pasif > 30 Hari (${diffDays} hari lalu)`,
      daysSinceLast: diffDays,
      lastMeetingDate: lastDateStr
    };
  }

  updateMentorRelation(mentorId, externalMentorName = '') {
    this.mentorId = mentorId;
    this.externalMentorName =
      mentorId === 'EXTERNAL' ? String(externalMentorName || '').trim() : '';
    return this;
  }

  getMentorLineage(allMembers = []) {
    const chain = [];
    const visited = new Set([this.id]);
    let current = this;

    while (current) {
      if (current.mentorId === 'EXTERNAL') {
        chain.unshift({
          type: 'EXTERNAL',
          id: `ext-${current.id}`,
          fullName: current.externalMentorName || 'Pembimbing Eksternal',
          roleLabel: 'Pembimbing Luar Persekutuan'
        });
        break;
      }
      if (!current.mentorId) break;
      const parent = allMembers.find((m) => m.id === current.mentorId);
      if (!parent || visited.has(parent.id)) break;
      visited.add(parent.id);
      chain.unshift({
        type: 'INTERNAL',
        id: parent.id,
        member: parent,
        fullName: parent.fullName,
        registrationNumber: parent.registrationNumber,
        campus: parent.campus,
        batch: parent.batch,
        roleLabel: parent.getRoleBadgeInfo().label
      });
      current = parent;
    }
    return chain;
  }

  getPersonalDownlineTree(allMembers = [], generation = 1, visited = new Set()) {
    if (visited.has(this.id)) return [];
    const nextVisited = new Set(visited);
    nextVisited.add(this.id);

    const directMentees = this.getDirectMentees(allMembers);
    return directMentees.map((mentee) => ({
      member: mentee,
      generation,
      children: mentee.getPersonalDownlineTree(
        allMembers,
        generation + 1,
        nextVisited
      )
    }));
  }

  clone() {
    return new Member({ ...this });
  }
}

class MentorChangeRequest {
  constructor({
    id,
    memberId,
    memberName,
    memberRegNumber,
    previousMentorId,
    previousExternalMentorName = '',
    requestedMentorId,
    requestedExternalMentorName = '',
    reason = '',
    status = REQUEST_STATUS.PENDING,
    createdAt = new Date().toISOString(),
    reviewedBy = null,
    reviewedAt = null,
    reviewNotes = ''
  }) {
    this.id = id;
    this.memberId = memberId;
    this.memberName = memberName;
    this.memberRegNumber = memberRegNumber;
    this.previousMentorId = previousMentorId;
    this.previousExternalMentorName = previousExternalMentorName;
    this.requestedMentorId = requestedMentorId;
    this.requestedExternalMentorName = requestedExternalMentorName;
    this.reason = reason;
    this.status = status;
    this.createdAt = createdAt;
    this.reviewedBy = reviewedBy;
    this.reviewedAt = reviewedAt;
    this.reviewNotes = reviewNotes;
  }

  getMentorLabel(mentorId, extName, allMembers = []) {
    if (mentorId === 'EXTERNAL')
      return `${extName || 'Pembimbing Luar'} (Eksternal)`;
    const found = allMembers.find((m) => m.id === mentorId);
    return found ? found.fullName : 'Belum ditentukan';
  }

  clone() {
    return new MentorChangeRequest({ ...this });
  }
}

class DiscipleshipReport {
  constructor({
    id,
    disciplerId,
    disciplerName,
    disciplerRegNumber = '',
    meetingDate,
    materialCategory,
    bookChapterTitle,
    attendeeIds = [],
    notes = '',
    createdAt = new Date().toISOString()
  }) {
    this.id = id;
    this.disciplerId = disciplerId;
    this.disciplerName = disciplerName;
    this.disciplerRegNumber = disciplerRegNumber;
    this.meetingDate = meetingDate;
    this.materialCategory = materialCategory;
    this.bookChapterTitle = String(bookChapterTitle || '').trim();
    this.attendeeIds = Array.isArray(attendeeIds) ? [...attendeeIds] : [];
    this.notes = String(notes || '').trim();
    this.createdAt = createdAt;
  }

  isRelatedToMember(memberId) {
    if (!memberId) return false;
    return (
      this.disciplerId === memberId || this.attendeeIds.includes(memberId)
    );
  }

  getFormattedMaterialLabel() {
    if (this.materialCategory === 'Lain-lain') {
      return `Lain-lain: ${this.bookChapterTitle}`;
    }
    return `${this.materialCategory} — ${this.bookChapterTitle}`;
  }

  clone() {
    return new DiscipleshipReport({ ...this });
  }
}

class EventComment {
  constructor({
    id,
    eventId,
    memberId,
    memberName,
    memberRegNumber = '',
    memberRoleLabel = 'Anggota',
    content,
    createdAt = new Date().toISOString()
  }) {
    this.id = id;
    this.eventId = eventId;
    this.memberId = memberId;
    this.memberName = memberName;
    this.memberRegNumber = memberRegNumber;
    this.memberRoleLabel = memberRoleLabel;
    this.content = String(content || '').trim();
    this.createdAt = createdAt;
  }

  clone() {
    return new EventComment({ ...this });
  }
}

class ServiceAssignment {
  constructor({
    id,
    eventId,
    roleName,
    memberId,
    memberName,
    memberRegNumber = '',
    notes = '',
    assignedAt = new Date().toISOString()
  }) {
    this.id = id;
    this.eventId = eventId;
    this.roleName = String(roleName || '').trim();
    this.memberId = memberId;
    this.memberName = memberName;
    this.memberRegNumber = memberRegNumber;
    this.notes = String(notes || '').trim();
    this.assignedAt = assignedAt;
  }

  clone() {
    return new ServiceAssignment({ ...this });
  }
}

class EventAttendance {
  constructor({
    id,
    eventId,
    memberId,
    memberName,
    memberRegNumber = '',
    campus = '',
    status = 'RSVP',
    rsvpAt = new Date().toISOString(),
    checkedInAt = null
  }) {
    this.id = id;
    this.eventId = eventId;
    this.memberId = memberId;
    this.memberName = memberName;
    this.memberRegNumber = memberRegNumber;
    this.campus = campus;
    this.status = status;
    this.rsvpAt = rsvpAt;
    this.checkedInAt = checkedInAt;
  }

  clone() {
    return new EventAttendance({ ...this });
  }
}

class PrayerRequest {
  constructor({
    id,
    memberId,
    memberName,
    memberRegNumber = '',
    campus = '',
    title,
    content,
    visibility = PRAYER_VISIBILITY.PUBLIC,
    isAnswered = false,
    testimony = '',
    supporterIds = [],
    createdAt = new Date().toISOString(),
    answeredAt = null
  }) {
    this.id = id;
    this.memberId = memberId;
    this.memberName = memberName;
    this.memberRegNumber = memberRegNumber;
    this.campus = campus;
    this.title = String(title || '').trim();
    this.content = String(content || '').trim();
    this.visibility = visibility || PRAYER_VISIBILITY.PUBLIC;
    this.isAnswered = Boolean(isAnswered);
    this.testimony = String(testimony || '').trim();
    this.supporterIds = Array.isArray(supporterIds) ? [...supporterIds] : [];
    this.createdAt = createdAt;
    this.answeredAt = answeredAt;
  }

  clone() {
    return new PrayerRequest({
      ...this,
      supporterIds: [...this.supporterIds]
    });
  }
}

class FinanceTransaction {
  constructor({
    id,
    type = FINANCE_TYPES.INCOME,
    category = 'Persembahan Ibadah Raya',
    amount = 0,
    divisionName = 'Umum / Persekutuan',
    description = '',
    transactionDate = getOffsetDateISO(0),
    recordedById = '',
    recordedByName = '',
    createdAt = new Date().toISOString()
  }) {
    this.id = id;
    this.type = type;
    this.category = String(category || '').trim();
    this.amount = Number(amount || 0);
    this.divisionName = String(divisionName || 'Umum / Persekutuan').trim();
    this.description = String(description || '').trim();
    this.transactionDate = transactionDate;
    this.recordedById = recordedById;
    this.recordedByName = recordedByName;
    this.createdAt = createdAt;
  }

  clone() {
    return new FinanceTransaction({ ...this });
  }
}

class FellowshipEvent {
  constructor({
    id,
    title,
    eventDate,
    eventTime,
    location,
    posterUrl = '',
    posterTheme = 'ROYAL_WORSHIP',
    description = '',
    divisionName = 'Acara & Ibadah',
    createdById = '',
    createdByName = '',
    comments = [],
    serviceRoster = [],
    attendances = [],
    createdAt = new Date().toISOString(),
    updatedAt = new Date().toISOString()
  }) {
    this.id = id;
    this.title = String(title || '').trim();
    this.eventDate = eventDate;
    this.eventTime = String(eventTime || '').trim();
    this.location = String(location || '').trim();
    this.posterTheme = posterTheme || 'ROYAL_WORSHIP';
    this.divisionName = divisionName || 'Acara & Ibadah';
    this.description = String(description || '').trim();
    this.createdById = createdById;
    this.createdByName = createdByName;
    this.posterUrl =
      posterUrl && posterUrl.trim()
        ? posterUrl.trim()
        : generatePosterSvgDataUrl({
          title: this.title,
          eventDate: formatDateID(this.eventDate),
          eventTime: this.eventTime,
          location: this.location,
          divisionName: this.divisionName,
          themeId: this.posterTheme
        });
    this.comments = normalizeFirestoreArray(comments).map((c) =>
      c instanceof EventComment ? c : new EventComment(c)
    );
    this.serviceRoster = normalizeFirestoreArray(serviceRoster).map((s) =>
      s instanceof ServiceAssignment ? s : new ServiceAssignment(s)
    );
    this.attendances = normalizeFirestoreArray(attendances).map((a) =>
      a instanceof EventAttendance ? a : new EventAttendance(a)
    );
    this.createdAt = createdAt;
    this.updatedAt = updatedAt;
  }

  getDynamicStatus(referenceDate = new Date()) {
    if (!this.eventDate) return EVENT_STATUS.AKAN_DATANG;
    const yyyy = referenceDate.getFullYear();
    const mm = String(referenceDate.getMonth() + 1).padStart(2, '0');
    const dd = String(referenceDate.getDate()).padStart(2, '0');
    const localToday = `${yyyy}-${mm}-${dd}`;
    return this.eventDate < localToday
      ? EVENT_STATUS.SUDAH_BERLALU
      : EVENT_STATUS.AKAN_DATANG;
  }

  updateDetails({
    title,
    eventDate,
    eventTime,
    location,
    posterUrl,
    posterTheme,
    description
  }) {
    if (title !== undefined) this.title = String(title).trim();
    if (eventDate !== undefined) this.eventDate = eventDate;
    if (eventTime !== undefined) this.eventTime = String(eventTime).trim();
    if (location !== undefined) this.location = String(location).trim();
    if (posterTheme !== undefined) this.posterTheme = posterTheme;
    if (description !== undefined)
      this.description = String(description).trim();

    if (posterUrl !== undefined) {
      this.posterUrl =
        posterUrl && posterUrl.trim()
          ? posterUrl.trim()
          : generatePosterSvgDataUrl({
            title: this.title,
            eventDate: formatDateID(this.eventDate),
            eventTime: this.eventTime,
            location: this.location,
            divisionName: this.divisionName,
            themeId: this.posterTheme
          });
    }
    this.updatedAt = new Date().toISOString();
    return this;
  }

  addComment(commentObj) {
    const instance =
      commentObj instanceof EventComment
        ? commentObj
        : new EventComment(commentObj);
    this.comments = [...this.comments, instance];
    return instance;
  }

  upsertAttendance(member, mode = 'RSVP') {
    const existingIdx = this.attendances.findIndex(
      (a) => a.memberId === member.id
    );
    const nowISO = new Date().toISOString();
    if (existingIdx !== -1) {
      const updated = this.attendances[existingIdx].clone();
      updated.status = mode;
      if (mode === 'HADIR') {
        updated.checkedInAt = nowISO;
      }
      const nextList = [...this.attendances];
      nextList[existingIdx] = updated;
      this.attendances = nextList;
      return updated;
    }

    const created = new EventAttendance({
      id: `att-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      eventId: this.id,
      memberId: member.id,
      memberName: member.fullName,
      memberRegNumber: member.registrationNumber,
      campus: member.campus,
      status: mode,
      rsvpAt: nowISO,
      checkedInAt: mode === 'HADIR' ? nowISO : null
    });
    this.attendances = [...this.attendances, created];
    return created;
  }

  addServiceAssignment(assignmentObj) {
    const instance =
      assignmentObj instanceof ServiceAssignment
        ? assignmentObj
        : new ServiceAssignment(assignmentObj);
    this.serviceRoster = [...this.serviceRoster, instance];
    return instance;
  }

  removeServiceAssignment(assignmentId) {
    this.serviceRoster = this.serviceRoster.filter(
      (s) => s.id !== assignmentId
    );
  }

  clone() {
    return new FellowshipEvent({
      ...this,
      comments: this.comments.map((c) => c.clone()),
      serviceRoster: this.serviceRoster.map((s) => s.clone()),
      attendances: this.attendances.map((a) => a.clone())
    });
  }
}

class NotificationItem {
  constructor({
    id,
    recipientId,
    recipientName,
    recipientEmail,
    subject,
    message,
    emailBody,
    registrationNumber = null,
    isRead = false,
    createdAt = new Date().toISOString()
  }) {
    this.id = id;
    this.recipientId = recipientId;
    this.recipientName = recipientName;
    this.recipientEmail = recipientEmail;
    this.subject = subject;
    this.message = message;
    this.emailBody = emailBody;
    this.registrationNumber = registrationNumber;
    this.isRead = isRead;
    this.createdAt = createdAt;
  }

  markAsRead() {
    this.isRead = true;
    return this;
  }

  clone() {
    return new NotificationItem({ ...this });
  }
}

class JwtSecurityService {
  constructor() {
    this.issuer = 'https://auth.yehezkielhub.org';
    this.audience = 'https://api.yehezkielhub.org/v1';
    this.keyId = 'yehezkiel-jwt-2026-hs256-v2';
    this.secretKeyMaterial = 'YEHEZKIEL_SUPER_SECRET_2026_ROTATED_KEY_998877';
    this.accessTokenTtlSeconds = 15 * 60;
    this.refreshTokenTtlSeconds = 7 * 24 * 60 * 60;
    this.revokedJtis = new Set();
  }

  base64UrlEncode(str) {
    const base64 = btoa(unescape(encodeURIComponent(str)));
    return base64.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }

  base64UrlDecode(b64Url) {
    let base64 = String(b64Url || '').replace(/-/g, '+').replace(/_/g, '/');
    while (base64.length % 4 !== 0) {
      base64 += '=';
    }
    return decodeURIComponent(escape(atob(base64)));
  }

  computeHmacSha256Signature(signingInput) {
    const combined = `${signingInput}.${this.secretKeyMaterial}.${this.keyId}`;
    let h1 = 0xdeadbeef ^ combined.length;
    let h2 = 0x41c6ce57 ^ combined.length;
    let h3 = 0x9e3779b9 ^ combined.length;
    let h4 = 0x85ebca6b ^ combined.length;

    for (let i = 0; i < combined.length; i++) {
      const ch = combined.charCodeAt(i);
      h1 = Math.imul(h1 ^ ch, 2654435761);
      h2 = Math.imul(h2 ^ ch, 1597334677);
      h3 = Math.imul(h3 ^ (ch << 3), 2246822507);
      h4 = Math.imul(h4 ^ (ch << 5), 3266489909);
    }

    h1 =
      Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^
      Math.imul(h2 ^ (h2 >>> 13), 3266489909);
    h2 =
      Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^
      Math.imul(h1 ^ (h1 >>> 13), 3266489909);
    h3 =
      Math.imul(h3 ^ (h3 >>> 16), 2246822507) ^
      Math.imul(h4 ^ (h4 >>> 13), 3266489909);
    h4 =
      Math.imul(h4 ^ (h4 >>> 16), 2246822507) ^
      Math.imul(h3 ^ (h3 >>> 13), 3266489909);

    const hex = [h1, h2, h3, h4]
      .map((n) => (n >>> 0).toString(16).padStart(8, '0'))
      .join('');
    return this.base64UrlEncode(`sig_v2_${hex}`);
  }

  issueTokenPair(member) {
    const nowSec = Math.floor(Date.now() / 1000);
    const accessJti = `at-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    const refreshJti = `rt-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

    const accessHeader = {
      alg: 'HS256',
      typ: 'JWT',
      kid: this.keyId
    };

    const accessPayload = {
      iss: this.issuer,
      aud: this.audience,
      sub: member.id,
      username: member.username,
      regNo: member.registrationNumber || 'PENDING',
      role: member.committeeRole,
      division: member.divisionName || null,
      canValidate: member.canValidate(),
      canManageEvents: member.canManageEvents(),
      status: member.status,
      iat: nowSec,
      nbf: nowSec,
      exp: nowSec + this.accessTokenTtlSeconds,
      jti: accessJti
    };

    const encodedHeader = this.base64UrlEncode(JSON.stringify(accessHeader));
    const encodedPayload = this.base64UrlEncode(JSON.stringify(accessPayload));
    const signingInput = `${encodedHeader}.${encodedPayload}`;
    const signature = this.computeHmacSha256Signature(signingInput);
    const accessToken = `${signingInput}.${signature}`;

    const refreshHeader = { alg: 'HS256', typ: 'JWT-REFRESH', kid: this.keyId };
    const refreshPayload = {
      iss: this.issuer,
      sub: member.id,
      tokenUse: 'refresh',
      iat: nowSec,
      exp: nowSec + this.refreshTokenTtlSeconds,
      jti: refreshJti
    };
    const encRefHeader = this.base64UrlEncode(JSON.stringify(refreshHeader));
    const encRefPayload = this.base64UrlEncode(JSON.stringify(refreshPayload));
    const refSig = this.computeHmacSha256Signature(
      `${encRefHeader}.${encRefPayload}`
    );
    const refreshToken = `${encRefHeader}.${encRefPayload}.${refSig}`;

    return {
      accessToken,
      refreshToken,
      tokenType: 'Bearer',
      expiresIn: this.accessTokenTtlSeconds,
      issuedAtISO: new Date(nowSec * 1000).toISOString(),
      expiresAtISO: new Date(
        (nowSec + this.accessTokenTtlSeconds) * 1000
      ).toISOString(),
      claims: accessPayload,
      header: accessHeader
    };
  }

  verifyBearerToken(bearerTokenString) {
    if (!bearerTokenString) {
      throw new Error(
        '401 Unauthorized: Header Authorization Bearer Token tidak ditemukan.'
      );
    }
    const rawToken = bearerTokenString.startsWith('Bearer ')
      ? bearerTokenString.slice(7).trim()
      : bearerTokenString.trim();

    const parts = rawToken.split('.');
    if (parts.length !== 3) {
      throw new Error('401 Unauthorized: Format struktur JWT tidak valid.');
    }

    const [headB64, payB64, sigB64] = parts;
    const expectedSig = this.computeHmacSha256Signature(`${headB64}.${payB64}`);
    if (sigB64 !== expectedSig) {
      throw new Error(
        '401 Unauthorized: Signature kriptografi JWT tidak valid (Token telah dimodifikasi/rusak).'
      );
    }

    let header;
    let payload;
    try {
      header = JSON.parse(this.base64UrlDecode(headB64));
      payload = JSON.parse(this.base64UrlDecode(payB64));
    } catch {
      throw new Error('401 Unauthorized: Payload JWT gagal didekode.');
    }

    if (this.revokedJtis.has(payload.jti)) {
      throw new Error(
        '401 Unauthorized: Token JWT ini telah dicabut (Revoked/Blacklisted).'
      );
    }

    const nowSec = Math.floor(Date.now() / 1000);
    if (payload.exp && nowSec >= payload.exp) {
      throw new Error(
        '401 Unauthorized: Masa berlaku Access Token JWT telah kedaluwarsa (Expired). Silakan Refresh Token.'
      );
    }

    return { header, payload };
  }

  revokeToken(tokenString) {
    try {
      const raw = tokenString.startsWith('Bearer ')
        ? tokenString.slice(7).trim()
        : tokenString;
      const parts = raw.split('.');
      if (parts.length === 3) {
        const payload = JSON.parse(this.base64UrlDecode(parts[1]));
        if (payload?.jti) this.revokedJtis.add(payload.jti);
      }
    } catch {
      // Abaikan jika token rusak
    }
  }
}

class AuthService {
  constructor(fellowshipManager) {
    this.manager = fellowshipManager;
    this.currentUserId = null;
    this.jwtService = new JwtSecurityService();
    this.activeSession = null;
  }

  // Method login() pada class AuthService
  login(identifier, password) {
    const cleanId = String(identifier || '').trim().toLowerCase();
    const rawPassword = String(password || '');
    if (!cleanId || !rawPassword) {
      this.manager.recordApiLog(
        'POST',
        '/api/v1/auth/login',
        400,
        'GUEST',
        'Kredensial kosong'
      );
      throw new Error('Username/Email dan Password wajib diisi.');
    }

    if (this.manager.storageMode === 'CLOUD_CONNECTING') {
      throw new Error(
        'Sedang mengunduh data akun dari Firebase Cloud. Tunggu 1-2 detik lalu coba masuk lagi.'
      );
    }

    const found = this.manager.members.find(
      (m) =>
        String(m.username || '').trim().toLowerCase() === cleanId ||
        String(m.email || '').trim().toLowerCase() === cleanId
    );
    if (!found) {
      this.manager.recordApiLog(
        'POST',
        '/api/v1/auth/login',
        401,
        cleanId,
        'Account not found'
      );
      throw new Error(
        `Akun "${cleanId}" tidak ditemukan. Periksa kembali Username atau Email Anda.`
      );
    }
    const passMatches =
      found.password === rawPassword ||
      (rawPassword.trim() !== '' && found.password === rawPassword.trim());
    if (!passMatches) {
      this.manager.recordApiLog(
        'POST',
        '/api/v1/auth/login',
        401,
        cleanId,
        'Invalid password'
      );
      throw new Error(
        'Password tidak sesuai. Periksa huruf besar/kecil atau spasi tambahan.'
      );
    }

    this.currentUserId = found.id;
    this.activeSession = this.jwtService.issueTokenPair(found);
    this.manager.recordApiLog(
      'POST',
      '/api/v1/auth/login',
      200,
      found.username,
      `JWT Issued (jti: ${this.activeSession.claims.jti})`
    );
    this.manager.notify(false);
    return found;
  }

  loginById(memberId) {
    const found = this.manager.getMemberById(memberId);
    if (!found) throw new Error('Akun tidak ditemukan.');
    this.currentUserId = found.id;
    this.activeSession = this.jwtService.issueTokenPair(found);
    this.manager.recordApiLog(
      'POST',
      '/api/v1/auth/session-switch',
      200,
      found.username,
      `JWT Issued (jti: ${this.activeSession.claims.jti})`
    );
    this.manager.notify(false);
    return found;
  }

  rotateRefreshToken() {
    const user = this.getCurrentUser();
    if (!user || !this.activeSession) {
      throw new Error(
        '401 Unauthorized: Tidak ada sesi aktif untuk di-refresh.'
      );
    }
    this.jwtService.verifyBearerToken(this.activeSession.refreshToken);
    this.jwtService.revokeToken(this.activeSession.accessToken);
    this.jwtService.revokeToken(this.activeSession.refreshToken);

    this.activeSession = this.jwtService.issueTokenPair(user);
    this.manager.recordApiLog(
      'POST',
      '/api/v1/auth/refresh-token',
      200,
      user.username,
      `Rotated new JWT (jti: ${this.activeSession.claims.jti})`
    );
    this.manager.notify();
    return this.activeSession;
  }

  simulateTamperedToken() {
    if (!this.activeSession) return;
    this.activeSession = {
      ...this.activeSession,
      accessToken: `${this.activeSession.accessToken}TAMPERED`
    };
    this.manager.notify();
  }

  logout() {
    const user = this.getCurrentUser();
    if (this.activeSession) {
      this.jwtService.revokeToken(this.activeSession.accessToken);
      this.jwtService.revokeToken(this.activeSession.refreshToken);
    }
    if (user) {
      this.manager.recordApiLog(
        'POST',
        '/api/v1/auth/logout',
        200,
        user.username,
        'Token Revoked'
      );
    }
    this.currentUserId = null;
    this.activeSession = null;
    this.manager.notify(false);
  }

  getCurrentUser() {
    if (!this.currentUserId) return null;
    return this.manager.getMemberById(this.currentUserId);
  }

  getBearerHeader() {
    if (!this.activeSession?.accessToken) return '';
    return `Bearer ${this.activeSession.accessToken}`;
  }
}

class FellowshipManager {
  constructor({
    members = [],
    divisions = [],
    mentorRequests = [],
    discipleshipReports = [],
    events = [],
    prayerRequests = [],
    financeTransactions = [],
    notifications = [],
    sequenceCounter = 1
  }) {
    this.members = members.map((m) =>
      m instanceof Member ? m : new Member(m)
    );
    this.divisions = divisions.map((d) =>
      d instanceof Division ? d : new Division(d)
    );
    this.mentorChangeRequests = mentorRequests.map((r) =>
      r instanceof MentorChangeRequest ? r : new MentorChangeRequest(r)
    );
    this.discipleshipReports = discipleshipReports.map((r) =>
      r instanceof DiscipleshipReport ? r : new DiscipleshipReport(r)
    );
    this.events = events.map((ev) =>
      ev instanceof FellowshipEvent ? ev : new FellowshipEvent(ev)
    );
    this.prayerRequests = prayerRequests.map((p) =>
      p instanceof PrayerRequest ? p : new PrayerRequest(p)
    );
    this.financeTransactions = financeTransactions.map((f) =>
      f instanceof FinanceTransaction ? f : new FinanceTransaction(f)
    );
    this.notifications = notifications.map((n) =>
      n instanceof NotificationItem ? n : new NotificationItem(n)
    );
    this.sequenceCounter = sequenceCounter;
    this.listeners = new Set();
    this.apiAuditLogs = [];
    this.cloudPersistenceHandler = null;
    this.isCloudConnected = false;
    this.storageMode = db ? 'CLOUD_CONNECTING' : 'FIREBASE_UNCONFIGURED';
    this.cloudError = firebaseInitError || '';
    this.hasReceivedInitialCloudSnapshot = false;
    this.lastCloudSyncISO = null;
    this.cloudDiagnostics = {
      authUid: '',
      authStatus: db ? 'WAITING_AUTH' : 'DISABLED',
      firestorePath: `artifacts/${appId}/public/data/${DEFAULT_COLLECTION_NAME}/${CLOUD_DOC_ID}`,
      docExists: null,
      fromCache: null,
      rawMemberCount: 0,
      lastReadError: '',
      lastWriteError: '',
      lastReadAtISO: null,
      discoveredDocIds: [],
      autoSeedBlockedReason: ''
    };
    this.authService = new AuthService(this);
    this.pushService = new WebPushNotificationService();
    this.pushService.onVapidKeyChange = () => this.notify(true);
  }

  getStorageStatusInfo() {
    if (this.storageMode === 'CLOUD_CONNECTED') {
      if (this.cloudDiagnostics.autoSeedBlockedReason) {
        return {
          mode: 'CLOUD_CONNECTED',
          label: `Dokumen Berbeda Terdeteksi (${firebaseProjectId || 'Cloud'})`,
          shortLabel: 'Pilih Dokumen Cloud',
          tone: 'amber'
        };
      }
      if (this.cloudDiagnostics.docExists === false) {
        return {
          mode: 'CLOUD_CONNECTED',
          label: `Cloud Terhubung • Dokumen Belum Ada (${firebaseProjectId})`,
          shortLabel: 'Dokumen Kosong',
          tone: 'amber'
        };
      }
      return {
        mode: 'CLOUD_CONNECTED',
        label: `Cloud Firebase (${firebaseProjectId || 'Aktif'}) • ${this.members.length} Akun`,
        shortLabel: `Cloud (${this.members.length} Akun)`,
        tone: 'emerald'
      };
    }
    if (this.storageMode === 'CLOUD_CONNECTING') {
      return {
        mode: 'CLOUD_CONNECTING',
        label: 'Menghubungkan ke Firebase Cloud...',
        shortLabel: 'Menghubungkan Cloud...',
        tone: 'amber'
      };
    }
    if (this.storageMode === 'CLOUD_ERROR') {
      return {
        mode: 'CLOUD_ERROR',
        label: `Error Cloud Firebase: ${this.cloudError || 'Periksa Rules / Auth'}`,
        shortLabel: 'Error Cloud Firebase',
        tone: 'rose'
      };
    }
    return {
      mode: 'FIREBASE_UNCONFIGURED',
      label: 'Firebase Belum Terhubung (Mode Memori Sementara)',
      shortLabel: 'Firebase Belum Aktif',
      tone: 'amber'
    };
  }

  setCloudPersistenceHandler(handlerFn) {
    this.cloudPersistenceHandler = handlerFn;
  }

  recordApiLog(method, endpoint, statusCode, actorLabel, detail = '') {
    const entry = {
      id: `log-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      timestamp: new Date().toISOString(),
      method,
      endpoint,
      statusCode,
      actorLabel,
      detail
    };
    this.apiAuditLogs = [entry, ...this.apiAuditLogs].slice(0, 40);
  }

  verifyProtectedApiRequest(method, endpoint, expectedActorId = null) {
    const bearer = this.authService.getBearerHeader();
    try {
      const verified = this.authService.jwtService.verifyBearerToken(bearer);
      if (expectedActorId && verified.payload.sub !== expectedActorId) {
        this.recordApiLog(
          method,
          endpoint,
          403,
          verified.payload.username,
          'Token subject mismatch'
        );
        throw new Error(
          '403 Forbidden: Subjek token JWT tidak sesuai dengan pelaku aksi.'
        );
      }
      return verified.payload;
    } catch (err) {
      this.recordApiLog(method, endpoint, 401, 'UNAUTHORIZED', err.message);
      throw err;
    }
  }

  serializeForCloud() {
    return {
      sequenceCounter: this.sequenceCounter,
      updatedAt: new Date().toISOString(),
      vapidPublicKey: this.pushService?.vapidPublicKey || '',
      members: this.members.map((m) => ({ ...m })),
      divisions: this.divisions.map((d) => ({ ...d })),
      mentorChangeRequests: this.mentorChangeRequests.map((r) => ({ ...r })),
      discipleshipReports: this.discipleshipReports.map((r) => ({ ...r })),
      events: this.events.map((ev) => ({
        ...ev,
        comments: ev.comments.map((c) => ({ ...c })),
        serviceRoster: ev.serviceRoster.map((s) => ({ ...s })),
        attendances: ev.attendances.map((a) => ({ ...a }))
      })),
      prayerRequests: this.prayerRequests.map((p) => ({
        ...p,
        supporterIds: [...p.supporterIds]
      })),
      financeTransactions: this.financeTransactions.map((f) => ({ ...f })),
      notifications: this.notifications.map((n) => ({ ...n }))
    };
  }

  hydrateFromCloud(data) {
    if (!data || typeof data !== 'object') return;
    try {
      const rawMembers = normalizeFirestoreArray(data.members).filter(
        (m) => m && typeof m === 'object'
      );
      this.cloudDiagnostics.rawMemberCount = rawMembers.length;

      if (typeof data.sequenceCounter === 'number') {
        this.sequenceCounter = data.sequenceCounter;
      }
      if (rawMembers.length > 0) {
        this.members = rawMembers.map((m) => new Member(m));
      }

      const rawDivisions = normalizeFirestoreArray(data.divisions).filter(Boolean);
      this.divisions = rawDivisions.map((d) => new Division(d));

      const rawMentorReqs = normalizeFirestoreArray(
        data.mentorChangeRequests
      ).filter(Boolean);
      this.mentorChangeRequests = rawMentorReqs.map(
        (r) => new MentorChangeRequest(r)
      );

      const rawReports = normalizeFirestoreArray(
        data.discipleshipReports
      ).filter(Boolean);
      this.discipleshipReports = rawReports.map(
        (r) => new DiscipleshipReport(r)
      );

      const rawEvents = normalizeFirestoreArray(data.events).filter(Boolean);
      this.events = rawEvents.map((ev) => new FellowshipEvent(ev));

      const rawPrayers = normalizeFirestoreArray(data.prayerRequests).filter(
        Boolean
      );
      this.prayerRequests = rawPrayers.map((p) => new PrayerRequest(p));

      const rawFinance = normalizeFirestoreArray(
        data.financeTransactions
      ).filter(Boolean);
      this.financeTransactions = rawFinance.map(
        (f) => new FinanceTransaction(f)
      );

      const rawNotifs = normalizeFirestoreArray(data.notifications).filter(
        Boolean
      );
      this.notifications = rawNotifs.map((n) => new NotificationItem(n));

      if (data.vapidPublicKey !== undefined && this.pushService) {
        this.pushService.vapidPublicKey = String(data.vapidPublicKey || '');
      }

      const currentUser = this.authService.getCurrentUser();
      if (currentUser && this.authService.activeSession) {
        try {
          this.authService.jwtService.verifyBearerToken(
            this.authService.getBearerHeader()
          );
          this.authService.activeSession =
            this.authService.jwtService.issueTokenPair(currentUser);
        } catch {
          // ignore
        }
        this.dispatchOsPushForUnreadNotifications(currentUser.id);
      }

      this.cloudDiagnostics.lastReadError = '';
      this.cloudDiagnostics.lastReadAtISO = new Date().toISOString();
      this.lastCloudSyncISO = data.updatedAt || new Date().toISOString();
    } catch (err) {
      console.error('Gagal mengurai data Firestore:', err);
      this.cloudDiagnostics.lastReadError =
        err?.message || 'Format dokumen Firestore tidak sesuai.';
    }
    this.listeners.forEach((fn) => fn());
  }

  dispatchOsPushForUnreadNotifications(userId) {
    if (!userId || !this.pushService) return;
    const unread = this.getUnreadNotificationsForUser(userId);
    unread.forEach((n) => {
      if (!this.pushService.pushedNotifIds.has(n.id)) {
        this.pushService.markIdAsPushed(n.id);
        this.pushService.dispatchNativeSystemNotification({
          title: `YehezkielHub • ${n.subject}`,
          body: n.message,
          tag: n.id
        });
      }
    });
  }

  resetToCleanLeaderOnly(actorId) {
    const jwtClaims = this.verifyProtectedApiRequest(
      'POST',
      '/api/v1/system/reset-clean',
      actorId
    );
    const actor = this.getMemberById(actorId);
    if (!actor || !actor.isLeader()) {
      throw new Error(
        'Hanya Leader yang dapat melakukan reset bersih database.'
      );
    }
    const cleanLeader = actor.clone();
    this.members = [cleanLeader];
    this.divisions = [];
    this.mentorChangeRequests = [];
    this.discipleshipReports = [];
    this.events = [];
    this.prayerRequests = [];
    this.financeTransactions = [];
    this.notifications = [];
    this.sequenceCounter = 1;
    this.recordApiLog(
      'POST',
      '/api/v1/system/reset-clean',
      200,
      jwtClaims.username,
      'Wiped all data except Leader'
    );
    this.notify();
    return cleanLeader;
  }

  persistToCloud() {
    const serialized = this.serializeForCloud();
    if (
      this.cloudPersistenceHandler &&
      this.storageMode !== 'CLOUD_CONNECTING' &&
      (!db || this.hasReceivedInitialCloudSnapshot) &&
      !this.cloudDiagnostics?.autoSeedBlockedReason
    ) {
      this.cloudPersistenceHandler(serialized);
    }
  }

  subscribe(listener) {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  notify(shouldSyncCloud = true) {
    const currentUser = this.authService.getCurrentUser();
    if (currentUser) {
      this.dispatchOsPushForUnreadNotifications(currentUser.id);
    }
    if (shouldSyncCloud) {
      this.persistToCloud();
    }
    this.listeners.forEach((fn) => fn());
  }

  getAllMembers() {
    return [...this.members];
  }

  getApprovedMembers() {
    return this.members.filter((m) => m.status === MEMBER_STATUS.APPROVED);
  }

  getPendingMembers() {
    return this.members.filter((m) => m.status === MEMBER_STATUS.PENDING);
  }

  getMemberById(id) {
    return this.members.find((m) => m.id === id) || null;
  }

  getLeader() {
    return this.members.find((m) => m.isLeader()) || null;
  }

  getSecretary() {
    return this.members.find((m) => m.isSecretary()) || null;
  }

  getBirthdaysInMonth(targetMonth1To12 = new Date().getMonth() + 1) {
    return this.getApprovedMembers()
      .map((member) => {
        if (!member.birthDate) return null;
        const parts = String(member.birthDate).split('-');
        if (parts.length !== 3) return null;
        const birthYear = Number(parts[0]);
        const birthMonth = Number(parts[1]);
        const birthDay = Number(parts[2]);
        if (!birthMonth || !birthDay) return null;
        return {
          member,
          birthYear,
          birthMonth,
          birthDay
        };
      })
      .filter((item) => item && item.birthMonth === Number(targetMonth1To12))
      .sort((a, b) => {
        if (a.birthDay !== b.birthDay) {
          return a.birthDay - b.birthDay;
        }
        return a.member.fullName.localeCompare(b.member.fullName, 'id');
      });
  }

  generateRegistrationNumber() {
    this.sequenceCounter += 1;
    return `PSK-2026-${String(this.sequenceCounter).padStart(4, '0')}`;
  }

  registerCandidate(payload) {
    const exists = this.members.some(
      (m) =>
        m.username.toLowerCase() === payload.username.trim().toLowerCase() ||
        m.email.toLowerCase() === payload.email.trim().toLowerCase()
    );
    if (exists) {
      throw new Error('Username atau Email sudah terdaftar di sistem.');
    }
    if (
      payload.mentorId === 'EXTERNAL' &&
      !String(payload.externalMentorName || '').trim()
    ) {
      throw new Error(
        'Nama pembimbing dari luar wajib diisi jika memilih Lain-lain.'
      );
    }

    const candidate = new Member({
      id: `mem-${Date.now()}`,
      registrationNumber: null,
      username: payload.username.trim(),
      email: payload.email.trim(),
      password: payload.password,
      fullName: payload.fullName.trim(),
      gender: payload.gender,
      campus: payload.campus.trim(),
      batch: payload.batch.trim(),
      birthDate: payload.birthDate,
      address: payload.address.trim(),
      mentorId: payload.mentorId,
      externalMentorName:
        payload.mentorId === 'EXTERNAL' ? payload.externalMentorName.trim() : '',
      committeeRole: COMMITTEE_ROLES.NONE,
      status: MEMBER_STATUS.PENDING,
      createdAt: new Date().toISOString()
    });

    this.members = [candidate, ...this.members];
    this.recordApiLog(
      'POST',
      '/api/v1/auth/register',
      201,
      candidate.username,
      'Registered PENDING'
    );
    this.notify();
    return candidate;
  }

  validateCandidate(validatorId, candidateId, isApproved, notes = '') {
    const jwtClaims = this.verifyProtectedApiRequest(
      'POST',
      `/api/v1/members/${candidateId}/validate`,
      validatorId
    );
    const validator = this.getMemberById(validatorId);
    if (!validator || !validator.canValidate()) {
      throw new Error(
        'Hanya Leader atau Sekretaris yang berhak memvalidasi pendaftaran.'
      );
    }

    const idx = this.members.findIndex((m) => m.id === candidateId);
    if (idx === -1) throw new Error('Calon anggota tidak ditemukan.');

    const target = this.members[idx].clone();
    const nowISO = new Date().toISOString();
    target.validatedBy = validator.fullName;
    target.validatedAt = nowISO;
    target.validationNotes = notes;

    let notif = null;
    if (isApproved) {
      const regNo = this.generateRegistrationNumber();
      target.status = MEMBER_STATUS.APPROVED;
      target.registrationNumber = regNo;
      notif = new NotificationItem({
        id: `notif-${Date.now()}`,
        recipientId: target.id,
        recipientName: target.fullName,
        recipientEmail: target.email,
        registrationNumber: regNo,
        subject: `[Tervalidasi] Nomor Registrasi Anggota: ${regNo}`,
        message: `Selamat ${target.fullName}! Pendaftaran Anda telah divalidasi oleh ${validator.fullName}. Nomor Registrasi Anda: ${regNo}.`,
        emailBody: `Shalom ${target.fullName},\n\nPendaftaran keanggotaan persekutuan Anda telah DISETUJUI dan DIVALIDASI oleh ${validator.fullName}.\n\n• Nomor Registrasi : ${regNo}\n• Username         : ${target.username}\n• Pembimbing       : ${target.getMentorDisplayName(this.members)}\n• Catatan Validator: ${notes || 'Selamat bergabung dan bertumbuh bersama!'}\n\nTuhan Yesus memberkati,\nSekretariat YehezkielHub`,
        createdAt: nowISO
      });
    } else {
      target.status = MEMBER_STATUS.REJECTED;
      notif = new NotificationItem({
        id: `notif-${Date.now()}`,
        recipientId: target.id,
        recipientName: target.fullName,
        recipientEmail: target.email,
        subject: `[Pendaftaran Belum Disetujui] Evaluasi Data Registrasi`,
        message: `Mohon maaf ${target.fullName}, pendaftaran Anda belum dapat disetujui oleh ${validator.fullName}. Alasan: ${notes || 'Data belum lengkap.'}`,
        emailBody: `Shalom ${target.fullName},\n\nTerima kasih telah mengisi form pendaftaran. Saat ini pendaftaran Anda belum dapat disetujui oleh ${validator.fullName}.\n\nAlasan: ${notes || 'Data belum sesuai.'}\n\nSalam kasih,\nSekretariat YehezkielHub`,
        createdAt: nowISO
      });
    }

    const updated = [...this.members];
    updated[idx] = target;
    this.members = updated;
    this.notifications = [notif, ...this.notifications];
    this.recordApiLog(
      'POST',
      `/api/v1/members/${candidateId}/validate`,
      200,
      jwtClaims.username,
      isApproved ? `Approved (${target.registrationNumber})` : 'Rejected'
    );
    this.notify();
    return { member: target, notification: notif };
  }

  deleteMember(actorId, targetMemberId) {
    const jwtClaims = this.verifyProtectedApiRequest(
      'DELETE',
      `/api/v1/members/${targetMemberId}`,
      actorId
    );
    const actor = this.getMemberById(actorId);
    if (!actor || !actor.isLeader()) {
      throw new Error('Hanya Leader yang berhak menghapus data anggota.');
    }
    const target = this.getMemberById(targetMemberId);
    if (!target) {
      throw new Error('Data anggota tidak ditemukan.');
    }
    if (target.id === actor.id || target.isLeader()) {
      throw new Error('Akun Leader utama tidak dapat dihapus.');
    }

    this.members = this.members
      .filter((m) => m.id !== targetMemberId)
      .map((m) => {
        if (m.mentorId === targetMemberId) {
          const cloned = m.clone();
          cloned.mentorId = actor.id;
          cloned.externalMentorName = '';
          return cloned;
        }
        return m;
      });

    this.mentorChangeRequests = this.mentorChangeRequests.filter(
      (req) =>
        req.memberId !== targetMemberId &&
        req.requestedMentorId !== targetMemberId
    );
    this.discipleshipReports = this.discipleshipReports
      .filter((rep) => rep.disciplerId !== targetMemberId)
      .map((rep) => {
        if (rep.attendeeIds.includes(targetMemberId)) {
          const clonedRep = rep.clone();
          clonedRep.attendeeIds = clonedRep.attendeeIds.filter(
            (id) => id !== targetMemberId
          );
          return clonedRep;
        }
        return rep;
      });

    this.notifications = this.notifications.filter(
      (n) => n.recipientId !== targetMemberId
    );

    this.recordApiLog(
      'DELETE',
      `/api/v1/members/${targetMemberId}`,
      200,
      jwtClaims.username,
      `Deleted member ${target.fullName} (${target.registrationNumber || 'PENDING'})`
    );
    this.notify();
    return target;
  }

  updateOwnProfile(actorId, payload) {
    const jwtClaims = this.verifyProtectedApiRequest(
      'PUT',
      '/api/v1/members/me',
      actorId
    );
    const idx = this.members.findIndex((m) => m.id === actorId);
    if (idx === -1) throw new Error('Anggota tidak ditemukan.');
    const target = this.members[idx].clone();
    target.updatePersonalData(payload);
    const updated = [...this.members];
    updated[idx] = target;
    this.members = updated;
    this.recordApiLog(
      'PUT',
      '/api/v1/members/me',
      200,
      jwtClaims.username,
      'Updated personal profile'
    );
    this.notify();
    return target;
  }

  submitMentorChangeRequest(
    actorId,
    { requestedMentorId, requestedExternalMentorName = '', reason = '' }
  ) {
    const jwtClaims = this.verifyProtectedApiRequest(
      'POST',
      '/api/v1/mentor-requests',
      actorId
    );
    const member = this.getMemberById(actorId);
    if (!member) throw new Error('Anggota tidak ditemukan.');
    if (requestedMentorId === member.id) {
      throw new Error('Tidak dapat memilih diri sendiri sebagai pembimbing.');
    }
    if (
      requestedMentorId === 'EXTERNAL' &&
      !requestedExternalMentorName.trim()
    ) {
      throw new Error('Nama pembimbing dari luar wajib diisi.');
    }

    const req = new MentorChangeRequest({
      id: `mreq-${Date.now()}`,
      memberId: member.id,
      memberName: member.fullName,
      memberRegNumber: member.registrationNumber,
      previousMentorId: member.mentorId,
      previousExternalMentorName: member.externalMentorName,
      requestedMentorId,
      requestedExternalMentorName:
        requestedMentorId === 'EXTERNAL'
          ? requestedExternalMentorName.trim()
          : '',
      reason: reason.trim() || 'Penyesuaian kelompok pemuridan',
      status: REQUEST_STATUS.PENDING
    });

    this.mentorChangeRequests = [req, ...this.mentorChangeRequests];
    this.recordApiLog(
      'POST',
      '/api/v1/mentor-requests',
      201,
      jwtClaims.username,
      `Request ID: ${req.id}`
    );
    this.notify();
    return req;
  }

  getPendingMentorChangeRequests() {
    return this.mentorChangeRequests.filter(
      (r) => r.status === REQUEST_STATUS.PENDING
    );
  }

  validateMentorChangeRequest(
    validatorId,
    requestId,
    isApproved,
    reviewNotes = ''
  ) {
    const jwtClaims = this.verifyProtectedApiRequest(
      'PUT',
      `/api/v1/mentor-requests/${requestId}/validate`,
      validatorId
    );
    const validator = this.getMemberById(validatorId);
    if (!validator || !validator.canValidate()) {
      throw new Error(
        'Hanya Leader atau Sekretaris yang dapat memvalidasi perubahan pembimbing.'
      );
    }

    const rIdx = this.mentorChangeRequests.findIndex((r) => r.id === requestId);
    if (rIdx === -1) throw new Error('Data pengajuan tidak ditemukan.');
    const req = this.mentorChangeRequests[rIdx].clone();
    const mIdx = this.members.findIndex((m) => m.id === req.memberId);
    if (mIdx === -1) throw new Error('Anggota tidak ditemukan.');

    const member = this.members[mIdx].clone();
    req.status = isApproved
      ? REQUEST_STATUS.APPROVED
      : REQUEST_STATUS.REJECTED;
    req.reviewedBy = validator.fullName;
    req.reviewedAt = new Date().toISOString();
    req.reviewNotes = reviewNotes;

    if (isApproved) {
      member.updateMentorRelation(
        req.requestedMentorId,
        req.requestedExternalMentorName
      );
      const updatedMembers = [...this.members];
      updatedMembers[mIdx] = member;
      this.members = updatedMembers;
    }

    const updatedReqs = [...this.mentorChangeRequests];
    updatedReqs[rIdx] = req;
    this.mentorChangeRequests = updatedReqs;

    const newMentorLabel = req.getMentorLabel(
      req.requestedMentorId,
      req.requestedExternalMentorName,
      this.members
    );
    const notif = new NotificationItem({
      id: `notif-mreq-${Date.now()}`,
      recipientId: member.id,
      recipientName: member.fullName,
      recipientEmail: member.email,
      registrationNumber: member.registrationNumber,
      subject: isApproved
        ? `[Disetujui] Perubahan Pembimbing ke ${newMentorLabel}`
        : `[Ditolak] Pengajuan Perubahan Pembimbing`,
      message: isApproved
        ? `Pengajuan perubahan pembimbing Anda ke ${newMentorLabel} telah disetujui oleh ${validator.fullName}.`
        : `Pengajuan perubahan pembimbing Anda belum disetujui oleh ${validator.fullName}.`,
      emailBody: `Shalom ${member.fullName},\n\nPengajuan perubahan pembimbing Anda telah diproses oleh ${validator.fullName} dengan status: ${isApproved ? 'DISETUJUI' : 'DITOLAK'
        }.\n• Pembimbing Baru: ${newMentorLabel}\n• Catatan: ${reviewNotes || '-'}\n\nSalam kasih,\nSekretariat YehezkielHub`
    });

    this.notifications = [notif, ...this.notifications];
    this.recordApiLog(
      'PUT',
      `/api/v1/mentor-requests/${requestId}/validate`,
      200,
      jwtClaims.username,
      req.status
    );
    this.notify();
    return { member, notification: notif, request: req };
  }

  directUpdateMemberMentor(
    actorId,
    targetMemberId,
    { mentorId, externalMentorName = '', notes = '' }
  ) {
    const jwtClaims = this.verifyProtectedApiRequest(
      'PUT',
      `/api/v1/members/${targetMemberId}/mentor`,
      actorId
    );
    const actor = this.getMemberById(actorId);
    if (!actor || !actor.canValidate()) {
      throw new Error(
        'Hanya Leader atau Sekretaris yang dapat mengubah pembimbing secara langsung.'
      );
    }
    const idx = this.members.findIndex((m) => m.id === targetMemberId);
    if (idx === -1) throw new Error('Anggota tidak ditemukan.');
    if (mentorId === targetMemberId) {
      throw new Error(
        'Anggota tidak dapat menjadi pembimbing bagi dirinya sendiri.'
      );
    }

    const target = this.members[idx].clone();
    target.updateMentorRelation(mentorId, externalMentorName);
    const updated = [...this.members];
    updated[idx] = target;
    this.members = updated;

    const notif = new NotificationItem({
      id: `notif-dm-${Date.now()}`,
      recipientId: target.id,
      recipientName: target.fullName,
      recipientEmail: target.email,
      registrationNumber: target.registrationNumber,
      subject: `[Pembaruan Pembimbing] Pembimbing Anda Diperbarui oleh ${actor.fullName}`,
      message: `${actor.fullName} telah memperbarui pembimbing Anda menjadi ${target.getMentorDisplayName(this.members)}.`,
      emailBody: `Shalom ${target.fullName},\n\nData pembimbing Anda telah diperbarui secara langsung oleh ${actor.fullName}.\n• Pembimbing Saat Ini: ${target.getMentorDisplayName(this.members)}\n• Catatan: ${notes || '-'}\n\nTuhan Yesus memberkati!`
    });
    this.notifications = [notif, ...this.notifications];
    this.recordApiLog(
      'PUT',
      `/api/v1/members/${targetMemberId}/mentor`,
      200,
      jwtClaims.username,
      'Direct mentor update'
    );
    this.notify();
    return { member: target, notification: notif };
  }

  getAllDivisions() {
    return [...this.divisions];
  }

  createDivision(actorId, { code, name, description }) {
    const jwtClaims = this.verifyProtectedApiRequest(
      'POST',
      '/api/v1/divisions',
      actorId
    );
    const actor = this.getMemberById(actorId);
    if (!actor || !actor.isLeader()) {
      throw new Error('Hanya Leader yang berhak menambah divisi baru.');
    }
    if (!code?.trim() || !name?.trim()) {
      throw new Error('Kode dan Nama Divisi wajib diisi.');
    }
    const div = new Division({
      id: `div-${Date.now()}`,
      code,
      name,
      description
    });
    this.divisions = [...this.divisions, div];
    this.recordApiLog(
      'POST',
      '/api/v1/divisions',
      201,
      jwtClaims.username,
      `Created [${div.code}] ${div.name}`
    );
    this.notify();
    return div;
  }

  updateDivision(actorId, divisionId, { code, name, description }) {
    const jwtClaims = this.verifyProtectedApiRequest(
      'PUT',
      `/api/v1/divisions/${divisionId}`,
      actorId
    );
    const actor = this.getMemberById(actorId);
    if (!actor || !actor.isLeader()) {
      throw new Error('Hanya Leader yang berhak mengubah divisi.');
    }
    const idx = this.divisions.findIndex((d) => d.id === divisionId);
    if (idx === -1) throw new Error('Divisi tidak ditemukan.');

    const oldName = this.divisions[idx].name;
    const target = this.divisions[idx].clone();
    target.updateDetails({ code, name, description });

    const updatedDivs = [...this.divisions];
    updatedDivs[idx] = target;
    this.divisions = updatedDivs;

    if (oldName !== target.name) {
      this.members = this.members.map((m) => {
        if (m.divisionName === oldName) {
          const c = m.clone();
          c.divisionName = target.name;
          return c;
        }
        return m;
      });
    }
    this.recordApiLog(
      'PUT',
      `/api/v1/divisions/${divisionId}`,
      200,
      jwtClaims.username,
      `Updated ${target.name}`
    );
    this.notify();
    return target;
  }

  deleteDivision(actorId, divisionId) {
    const jwtClaims = this.verifyProtectedApiRequest(
      'DELETE',
      `/api/v1/divisions/${divisionId}`,
      actorId
    );
    const actor = this.getMemberById(actorId);
    if (!actor || !actor.isLeader()) {
      throw new Error('Hanya Leader yang berhak menghapus divisi.');
    }
    const target = this.divisions.find((d) => d.id === divisionId);
    if (!target) throw new Error('Divisi tidak ditemukan.');

    this.divisions = this.divisions.filter((d) => d.id !== divisionId);
    this.members = this.members.map((m) => {
      if (m.divisionName === target.name) {
        const c = m.clone();
        c.divisionName = '';
        if (
          c.committeeRole === COMMITTEE_ROLES.KOORD_DIVISI ||
          c.committeeRole === COMMITTEE_ROLES.ANGGOTA_DIVISI
        ) {
          c.committeeRole = COMMITTEE_ROLES.NONE;
          c.hasEventAccess = false;
        }
        return c;
      }
      return m;
    });
    this.recordApiLog(
      'DELETE',
      `/api/v1/divisions/${divisionId}`,
      200,
      jwtClaims.username,
      `Deleted ${target.name}`
    );
    this.notify();
    return target;
  }

  grantSecretaryAccess(actorId, targetMemberId, note = '') {
    const jwtClaims = this.verifyProtectedApiRequest(
      'POST',
      `/api/v1/roles/secretary/${targetMemberId}`,
      actorId
    );
    const actor = this.getMemberById(actorId);
    if (!actor || !actor.isLeader()) {
      throw new Error('Hanya Leader yang berhak memberikan akses Sekretaris.');
    }
    const target = this.getMemberById(targetMemberId);
    if (!target || target.status !== MEMBER_STATUS.APPROVED) {
      throw new Error('Anggota tidak valid.');
    }
    if (target.isLeader()) {
      throw new Error('Leader sudah memiliki wewenang tertinggi.');
    }

    this.members = this.members.map((m) => {
      if (m.isSecretary() && m.id !== targetMemberId) {
        const prev = m.clone();
        prev.committeeRole = COMMITTEE_ROLES.NONE;
        prev.divisionName = '';
        prev.hasEventAccess = false;
        return prev;
      }
      if (m.id === targetMemberId) {
        const next = m.clone();
        next.committeeRole = COMMITTEE_ROLES.SEKRETARIS;
        next.divisionName = '';
        next.hasEventAccess = false;
        return next;
      }
      return m;
    });

    const updatedTarget = this.getMemberById(targetMemberId);
    const notif = new NotificationItem({
      id: `notif-sec-${Date.now()}`,
      recipientId: updatedTarget.id,
      recipientName: updatedTarget.fullName,
      recipientEmail: updatedTarget.email,
      registrationNumber: updatedTarget.registrationNumber,
      subject: `[Hak Akses Sekretaris Diberikan] Penunjukan oleh Leader`,
      message: `Leader ${actor.fullName} telah memberikan akses Sekretaris Persekutuan kepada Anda.`,
      emailBody: `Shalom ${updatedTarget.fullName},\n\nLeader ${actor.fullName} telah memberikan hak akses SEKRETARIS kepada akun Anda.\nCatatan: ${note || 'Selamat melayani!'}`
    });
    this.notifications = [notif, ...this.notifications];
    this.recordApiLog(
      'POST',
      `/api/v1/roles/secretary/${targetMemberId}`,
      200,
      jwtClaims.username,
      `Granted to ${updatedTarget.username}`
    );
    this.notify();
    return { member: updatedTarget, notification: notif };
  }

  revokeSecretaryAccess(actorId, targetMemberId, note = '') {
    const jwtClaims = this.verifyProtectedApiRequest(
      'DELETE',
      `/api/v1/roles/secretary/${targetMemberId}`,
      actorId
    );
    const actor = this.getMemberById(actorId);
    if (!actor || !actor.isLeader()) {
      throw new Error('Hanya Leader yang berhak mencabut akses Sekretaris.');
    }
    const idx = this.members.findIndex((m) => m.id === targetMemberId);
    if (idx === -1) throw new Error('Anggota tidak ditemukan.');

    const target = this.members[idx].clone();
    target.committeeRole = COMMITTEE_ROLES.NONE;
    target.divisionName = '';
    const updated = [...this.members];
    updated[idx] = target;
    this.members = updated;

    const notif = new NotificationItem({
      id: `notif-revsec-${Date.now()}`,
      recipientId: target.id,
      recipientName: target.fullName,
      recipientEmail: target.email,
      registrationNumber: target.registrationNumber,
      subject: `[Hak Akses Sekretaris Dicabut] Pembaruan Peran`,
      message: `Leader ${actor.fullName} telah mencabut akses Sekretaris dari akun Anda.`,
      emailBody: `Shalom ${target.fullName},\n\nHak akses Sekretaris pada akun Anda telah dinonaktifkan oleh Leader ${actor.fullName}.\nCatatan: ${note || 'Terima kasih atas pelayanan Anda.'}`
    });
    this.notifications = [notif, ...this.notifications];
    this.recordApiLog(
      'DELETE',
      `/api/v1/roles/secretary/${targetMemberId}`,
      200,
      jwtClaims.username,
      `Revoked from ${target.username}`
    );
    this.notify();
    return { member: target, notification: notif };
  }

  assignCommitteeRole(actorId, targetMemberId, newRole, divisionName = '') {
    const jwtClaims = this.verifyProtectedApiRequest(
      'PUT',
      `/api/v1/members/${targetMemberId}/role`,
      actorId
    );
    const actor = this.getMemberById(actorId);
    if (!actor || !actor.isLeader()) {
      throw new Error('Hanya Leader yang dapat mengubah jabatan pengurus.');
    }
    const idx = this.members.findIndex((m) => m.id === targetMemberId);
    if (idx === -1) throw new Error('Anggota tidak ditemukan.');

    const target = this.members[idx].clone();
    const needsDiv =
      newRole === COMMITTEE_ROLES.KOORD_DIVISI ||
      newRole === COMMITTEE_ROLES.ANGGOTA_DIVISI;
    target.committeeRole = newRole;
    target.divisionName = needsDiv
      ? divisionName || this.divisions[0]?.name || ''
      : '';
    if (newRole !== COMMITTEE_ROLES.KOORD_DIVISI) {
      target.hasEventAccess = false;
    }

    const updated = [...this.members];
    updated[idx] = target;
    this.members = updated;
    this.recordApiLog(
      'PUT',
      `/api/v1/members/${targetMemberId}/role`,
      200,
      jwtClaims.username,
      `Role -> ${newRole}`
    );
    this.notify();
    return target;
  }

  getPersonalDiscipleshipTree(viewerId) {
    const approved = this.getApprovedMembers();
    const viewer = approved.find((m) => m.id === viewerId);
    if (!viewer) return null;
    const upline = viewer.getMentorLineage(approved);
    const downline = viewer.getPersonalDownlineTree(approved);
    return { viewer, upline, downline };
  }

  createDiscipleshipReport(
    actorId,
    {
      meetingDate,
      materialCategory,
      bookChapterTitle,
      attendeeIds = [],
      notes = ''
    }
  ) {
    const jwtClaims = this.verifyProtectedApiRequest(
      'POST',
      '/api/v1/discipleship-reports',
      actorId
    );
    const actor = this.getMemberById(actorId);
    const approved = this.getApprovedMembers();
    if (!actor || !actor.isDiscipler(approved)) {
      throw new Error(
        'Hanya Pemurid yang memiliki anak murid aktif yang dapat membuat laporan pemuridan.'
      );
    }
    if (!meetingDate) throw new Error('Tanggal pertemuan wajib diisi.');
    if (!DISCIPLESHIP_BOOK_OPTIONS.includes(materialCategory)) {
      throw new Error('Pilih materi pemuridan yang valid.');
    }
    if (!String(bookChapterTitle || '').trim()) {
      throw new Error('Field "Bab buku - Judul" wajib diisi.');
    }
    if (!Array.isArray(attendeeIds) || attendeeIds.length === 0) {
      throw new Error('Ceklis minimal 1 anak murid yang hadir.');
    }

    const report = new DiscipleshipReport({
      id: `drep-${Date.now()}`,
      disciplerId: actor.id,
      disciplerName: actor.fullName,
      disciplerRegNumber: actor.registrationNumber,
      meetingDate,
      materialCategory,
      bookChapterTitle: bookChapterTitle.trim(),
      attendeeIds,
      notes
    });

    this.discipleshipReports = [report, ...this.discipleshipReports];
    this.recordApiLog(
      'POST',
      '/api/v1/discipleship-reports',
      201,
      jwtClaims.username,
      report.getFormattedMaterialLabel()
    );
    this.notify();
    return report;
  }

  getReportsRelatedToMember(memberId) {
    return this.discipleshipReports
      .filter((r) => r.isRelatedToMember(memberId))
      .sort((a, b) => new Date(b.meetingDate) - new Date(a.meetingDate));
  }

  getDivisionCoordinators() {
    return this.members.filter((m) => m.isDivisionCoordinator());
  }

  getAuthorizedEventCoordinators() {
    return this.members.filter((m) => m.canManageEvents());
  }

  setCoordinatorEventAccess(actorId, targetCoordinatorId, grantAccess) {
    const jwtClaims = this.verifyProtectedApiRequest(
      'PUT',
      `/api/v1/events/access/${targetCoordinatorId}`,
      actorId
    );
    const actor = this.getMemberById(actorId);
    if (!actor || !actor.isLeader()) {
      throw new Error(
        'Hanya Leader yang dapat memberikan atau mencabut hak akses Modul Acara kepada Koordinator Divisi.'
      );
    }
    const idx = this.members.findIndex((m) => m.id === targetCoordinatorId);
    if (idx === -1) throw new Error('Koordinator tidak ditemukan.');

    const target = this.members[idx].clone();
    if (!target.isDivisionCoordinator()) {
      throw new Error(
        'Akses Modul Acara hanya dapat diberikan kepada Koordinator Divisi.'
      );
    }
    target.hasEventAccess = Boolean(grantAccess);

    const updated = [...this.members];
    updated[idx] = target;
    this.members = updated;

    const notif = new NotificationItem({
      id: `notif-evacc-${Date.now()}`,
      recipientId: target.id,
      recipientName: target.fullName,
      recipientEmail: target.email,
      registrationNumber: target.registrationNumber,
      subject: grantAccess
        ? `[Akses Modul Acara Diaktifkan] Otorisasi Koord. Divisi`
        : `[Akses Modul Acara Dinonaktifkan] Pencabutan Otorisasi`,
      message: grantAccess
        ? `Leader ${actor.fullName} telah memberikan hak akses penuh Modul Event/Acara kepada Anda.`
        : `Leader ${actor.fullName} telah mencabut hak akses Modul Event/Acara dari akun Anda.`,
      emailBody: `Shalom ${target.fullName},\n\nStatus akses Modul Manajemen Event/Acara untuk jabatan Anda (${target.getRoleBadgeInfo().label}) telah diperbarui oleh Leader ${actor.fullName} menjadi: ${grantAccess ? 'AKTIF (DIBERIKAN)' : 'NONAKTIF (DICABUT)'
        }.`
    });
    this.notifications = [notif, ...this.notifications];
    this.recordApiLog(
      'PUT',
      `/api/v1/events/access/${targetCoordinatorId}`,
      200,
      jwtClaims.username,
      `EventAccess=${grantAccess}`
    );
    this.notify();
    return { member: target, notification: notif };
  }

  getAllEvents() {
    const now = new Date();
    return [...this.events].sort((a, b) => {
      const aPast = a.getDynamicStatus(now) === EVENT_STATUS.SUDAH_BERLALU;
      const bPast = b.getDynamicStatus(now) === EVENT_STATUS.SUDAH_BERLALU;
      if (aPast !== bPast) return aPast ? 1 : -1;
      return !aPast
        ? new Date(a.eventDate) - new Date(b.eventDate)
        : new Date(b.eventDate) - new Date(a.eventDate);
    });
  }

  createEvent(actorId, payload) {
    const jwtClaims = this.verifyProtectedApiRequest(
      'POST',
      '/api/v1/events',
      actorId
    );
    const actor = this.getMemberById(actorId);
    if (!actor || !actor.canManageEvents()) {
      throw new Error(
        'Hanya Koordinator Divisi yang telah diberi akses oleh Leader yang dapat membuat acara.'
      );
    }
    if (
      !payload.title?.trim() ||
      !payload.eventDate ||
      !payload.eventTime?.trim() ||
      !payload.location?.trim()
    ) {
      throw new Error('Nama Acara, Tanggal, Waktu, dan Lokasi wajib diisi.');
    }

    const ev = new FellowshipEvent({
      id: `evt-${Date.now()}`,
      title: payload.title,
      eventDate: payload.eventDate,
      eventTime: payload.eventTime,
      location: payload.location,
      posterUrl: payload.posterUrl,
      posterTheme: payload.posterTheme,
      description: payload.description,
      divisionName: actor.divisionName || 'Acara & Ibadah',
      createdById: actor.id,
      createdByName: actor.fullName
    });
    this.events = [ev, ...this.events];
    this.recordApiLog(
      'POST',
      '/api/v1/events',
      201,
      jwtClaims.username,
      ev.title
    );
    this.notify();
    return ev;
  }

  updateEvent(actorId, eventId, payload) {
    const jwtClaims = this.verifyProtectedApiRequest(
      'PUT',
      `/api/v1/events/${eventId}`,
      actorId
    );
    const actor = this.getMemberById(actorId);
    if (!actor || !actor.canManageEvents()) {
      throw new Error(
        'Hanya Koordinator Divisi berakses yang dapat mengubah acara.'
      );
    }
    const idx = this.events.findIndex((e) => e.id === eventId);
    if (idx === -1) throw new Error('Acara tidak ditemukan.');

    const target = this.events[idx].clone();
    target.updateDetails(payload);
    const updated = [...this.events];
    updated[idx] = target;
    this.events = updated;
    this.recordApiLog(
      'PUT',
      `/api/v1/events/${eventId}`,
      200,
      jwtClaims.username,
      target.title
    );
    this.notify();
    return target;
  }

  deleteEvent(actorId, eventId) {
    const jwtClaims = this.verifyProtectedApiRequest(
      'DELETE',
      `/api/v1/events/${eventId}`,
      actorId
    );
    const actor = this.getMemberById(actorId);
    if (!actor || !actor.canManageEvents()) {
      throw new Error(
        'Hanya Koordinator Divisi berakses yang dapat menghapus acara.'
      );
    }
    const target = this.events.find((e) => e.id === eventId);
    if (!target) throw new Error('Acara tidak ditemukan.');
    this.events = this.events.filter((e) => e.id !== eventId);
    this.recordApiLog(
      'DELETE',
      `/api/v1/events/${eventId}`,
      200,
      jwtClaims.username,
      target.title
    );
    this.notify();
    return target;
  }

  addEventComment(actorId, eventId, content) {
    const jwtClaims = this.verifyProtectedApiRequest(
      'POST',
      `/api/v1/events/${eventId}/comments`,
      actorId
    );
    const actor = this.getMemberById(actorId);
    if (!actor || actor.status !== MEMBER_STATUS.APPROVED) {
      throw new Error('Hanya anggota tervalidasi yang dapat berkomentar.');
    }
    if (!String(content || '').trim()) {
      throw new Error('Komentar tidak boleh kosong.');
    }
    const idx = this.events.findIndex((e) => e.id === eventId);
    if (idx === -1) throw new Error('Acara tidak ditemukan.');

    const target = this.events[idx].clone();
    const comment = new EventComment({
      id: `cmt-${Date.now()}`,
      eventId,
      memberId: actor.id,
      memberName: actor.fullName,
      memberRegNumber: actor.registrationNumber,
      memberRoleLabel: actor.getRoleBadgeInfo().label,
      content
    });
    target.addComment(comment);

    const updated = [...this.events];
    updated[idx] = target;
    this.events = updated;
    this.recordApiLog(
      'POST',
      `/api/v1/events/${eventId}/comments`,
      201,
      jwtClaims.username,
      content.slice(0, 32)
    );
    this.notify();
    return comment;
  }

  rsvpOrCheckInEvent(actorId, eventId, mode = 'RSVP') {
    const jwtClaims = this.verifyProtectedApiRequest(
      'POST',
      `/api/v1/events/${eventId}/attendance`,
      actorId
    );
    const actor = this.getMemberById(actorId);
    if (!actor || actor.status !== MEMBER_STATUS.APPROVED) {
      throw new Error(
        'Hanya anggota tervalidasi yang dapat mengisi presensi acara.'
      );
    }
    const idx = this.events.findIndex((e) => e.id === eventId);
    if (idx === -1) throw new Error('Acara tidak ditemukan.');

    const target = this.events[idx].clone();
    const record = target.upsertAttendance(actor, mode);

    const updated = [...this.events];
    updated[idx] = target;
    this.events = updated;
    this.recordApiLog(
      'POST',
      `/api/v1/events/${eventId}/attendance`,
      200,
      jwtClaims.username,
      `${mode} on ${target.title}`
    );
    this.notify();
    return record;
  }

  assignEventServant(actorId, eventId, { roleName, memberId, notes = '' }) {
    const jwtClaims = this.verifyProtectedApiRequest(
      'POST',
      `/api/v1/events/${eventId}/roster`,
      actorId
    );
    const actor = this.getMemberById(actorId);
    if (!actor || !actor.canManageEvents()) {
      throw new Error(
        'Hanya Leader atau Koordinator Divisi berakses yang dapat mengatur jadwal pelayan.'
      );
    }
    const idx = this.events.findIndex((e) => e.id === eventId);
    if (idx === -1) throw new Error('Acara tidak ditemukan.');
    const servant = this.getMemberById(memberId);
    if (!servant || servant.status !== MEMBER_STATUS.APPROVED) {
      throw new Error('Anggota pelayan tidak ditemukan.');
    }

    const target = this.events[idx].clone();
    const assignment = target.addServiceAssignment({
      id: `srv-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      eventId,
      roleName,
      memberId: servant.id,
      memberName: servant.fullName,
      memberRegNumber: servant.registrationNumber,
      notes
    });

    const updated = [...this.events];
    updated[idx] = target;
    this.events = updated;

    const notif = new NotificationItem({
      id: `notif-srv-${Date.now()}`,
      recipientId: servant.id,
      recipientName: servant.fullName,
      recipientEmail: servant.email,
      registrationNumber: servant.registrationNumber,
      subject: `[Jadwal Pelayanan] ${roleName} — ${target.title}`,
      message: `Anda ditugaskan melayani sebagai ${roleName} pada acara "${target.title}" (${formatDateID(target.eventDate)}).`,
      emailBody: `Shalom ${servant.fullName},\n\nAnda telah dijadwalkan untuk melayani pada acara persekutuan:\n\n• Nama Acara : ${target.title}\n• Peran      : ${roleName}\n• Tanggal    : ${formatDateID(target.eventDate)} (${target.eventTime})\n• Lokasi     : ${target.location}\n• Catatan    : ${notes || 'Mari mempersiapkan hati dan hadir tepat waktu.'}\n\nDitugaskan oleh: ${actor.fullName}\nSekretariat YehezkielHub`
    });
    this.notifications = [notif, ...this.notifications];

    this.recordApiLog(
      'POST',
      `/api/v1/events/${eventId}/roster`,
      201,
      jwtClaims.username,
      `${roleName}: ${servant.username}`
    );
    this.notify();
    return { assignment, notification: notif };
  }

  removeEventServant(actorId, eventId, assignmentId) {
    const jwtClaims = this.verifyProtectedApiRequest(
      'DELETE',
      `/api/v1/events/${eventId}/roster/${assignmentId}`,
      actorId
    );
    const actor = this.getMemberById(actorId);
    if (!actor || !actor.canManageEvents()) {
      throw new Error('Tidak memiliki otoritas menghapus jadwal pelayan.');
    }
    const idx = this.events.findIndex((e) => e.id === eventId);
    if (idx === -1) throw new Error('Acara tidak ditemukan.');

    const target = this.events[idx].clone();
    target.removeServiceAssignment(assignmentId);

    const updated = [...this.events];
    updated[idx] = target;
    this.events = updated;
    this.recordApiLog(
      'DELETE',
      `/api/v1/events/${eventId}/roster/${assignmentId}`,
      200,
      jwtClaims.username,
      'Removed servant assignment'
    );
    this.notify();
    return target;
  }

  createPrayerRequest(
    actorId,
    { title, content, visibility = PRAYER_VISIBILITY.PUBLIC }
  ) {
    const jwtClaims = this.verifyProtectedApiRequest(
      'POST',
      '/api/v1/prayers',
      actorId
    );
    const actor = this.getMemberById(actorId);
    if (!actor || actor.status !== MEMBER_STATUS.APPROVED) {
      throw new Error(
        'Hanya anggota aktif yang dapat membagikan pokok doa.'
      );
    }
    if (!String(title || '').trim() || !String(content || '').trim()) {
      throw new Error('Judul dan isi pokok doa wajib diisi.');
    }

    const prayer = new PrayerRequest({
      id: `pray-${Date.now()}`,
      memberId: actor.id,
      memberName: actor.fullName,
      memberRegNumber: actor.registrationNumber,
      campus: actor.campus,
      title,
      content,
      visibility,
      supporterIds: [actor.id]
    });

    this.prayerRequests = [prayer, ...this.prayerRequests];
    this.recordApiLog(
      'POST',
      '/api/v1/prayers',
      201,
      jwtClaims.username,
      prayer.title
    );
    this.notify();
    return prayer;
  }

  togglePrayerSupport(actorId, prayerId) {
    this.verifyProtectedApiRequest(
      'POST',
      `/api/v1/prayers/${prayerId}/support`,
      actorId
    );
    const idx = this.prayerRequests.findIndex((p) => p.id === prayerId);
    if (idx === -1) throw new Error('Pokok doa tidak ditemukan.');

    const target = this.prayerRequests[idx].clone();
    if (target.supporterIds.includes(actorId)) {
      target.supporterIds = target.supporterIds.filter((id) => id !== actorId);
    } else {
      target.supporterIds = [...target.supporterIds, actorId];
    }

    const updated = [...this.prayerRequests];
    updated[idx] = target;
    this.prayerRequests = updated;
    this.notify();
    return target;
  }

  markPrayerAnswered(actorId, prayerId, testimony = '') {
    const jwtClaims = this.verifyProtectedApiRequest(
      'PUT',
      `/api/v1/prayers/${prayerId}/answered`,
      actorId
    );
    const actor = this.getMemberById(actorId);
    const idx = this.prayerRequests.findIndex((p) => p.id === prayerId);
    if (idx === -1) throw new Error('Pokok doa tidak ditemukan.');
    const target = this.prayerRequests[idx].clone();
    if (target.memberId !== actorId && !actor?.isLeader()) {
      throw new Error(
        'Hanya pemilik pokok doa atau Leader yang dapat menandai doa telah dijawab.'
      );
    }

    target.isAnswered = true;
    target.testimony =
      String(testimony || '').trim() ||
      'Puji Tuhan, doa ini telah dijawab Tuhan!';
    target.answeredAt = new Date().toISOString();

    const updated = [...this.prayerRequests];
    updated[idx] = target;
    this.prayerRequests = updated;
    this.recordApiLog(
      'PUT',
      `/api/v1/prayers/${prayerId}/answered`,
      200,
      jwtClaims.username,
      'Marked answered'
    );
    this.notify();
    return target;
  }

  deletePrayerRequest(actorId, prayerId) {
    this.verifyProtectedApiRequest(
      'DELETE',
      `/api/v1/prayers/${prayerId}`,
      actorId
    );
    const actor = this.getMemberById(actorId);
    const target = this.prayerRequests.find((p) => p.id === prayerId);
    if (!target) throw new Error('Pokok doa tidak ditemukan.');
    if (target.memberId !== actorId && !actor?.isLeader()) {
      throw new Error(
        'Hanya pembuat pokok doa atau Leader yang dapat menghapus.'
      );
    }
    this.prayerRequests = this.prayerRequests.filter((p) => p.id !== prayerId);
    this.notify();
    return target;
  }

  getVisiblePrayerRequestsForUser(viewerId) {
    const viewer = this.getMemberById(viewerId);
    if (!viewer) return [];
    return this.prayerRequests.filter((p) => {
      if (p.visibility === PRAYER_VISIBILITY.PUBLIC) return true;
      if (p.memberId === viewer.id) return true;
      if (viewer.isLeader()) return true;
      const author = this.getMemberById(p.memberId);
      if (author && author.mentorId === viewer.id) return true;
      return false;
    });
  }

  getTreasurer() {
    return this.members.find((m) => m.isTreasurer()) || null;
  }

  grantTreasurerAccess(actorId, targetMemberId, note = '') {
    const jwtClaims = this.verifyProtectedApiRequest(
      'POST',
      `/api/v1/roles/treasurer/${targetMemberId}`,
      actorId
    );
    const actor = this.getMemberById(actorId);
    if (!actor || !actor.isLeader()) {
      throw new Error('Hanya Leader yang berhak menunjuk Bendahara.');
    }
    const target = this.getMemberById(targetMemberId);
    if (!target || target.status !== MEMBER_STATUS.APPROVED) {
      throw new Error('Anggota tidak valid.');
    }

    this.members = this.members.map((m) => {
      if (m.isTreasurer() && m.id !== targetMemberId) {
        const prev = m.clone();
        prev.committeeRole = COMMITTEE_ROLES.NONE;
        prev.divisionName = '';
        return prev;
      }
      if (m.id === targetMemberId) {
        const next = m.clone();
        next.committeeRole = COMMITTEE_ROLES.BENDAHARA;
        next.divisionName = '';
        return next;
      }
      return m;
    });

    const updatedTarget = this.getMemberById(targetMemberId);
    const notif = new NotificationItem({
      id: `notif-treas-${Date.now()}`,
      recipientId: updatedTarget.id,
      recipientName: updatedTarget.fullName,
      recipientEmail: updatedTarget.email,
      registrationNumber: updatedTarget.registrationNumber,
      subject: `[Hak Akses Bendahara Diberikan] Penunjukan oleh Leader`,
      message: `Leader ${actor.fullName} telah menunjuk Anda sebagai Bendahara Persekutuan.`,
      emailBody: `Shalom ${updatedTarget.fullName},\n\nLeader ${actor.fullName} telah memberikan hak akses BENDAHARA kepada akun Anda untuk mengelola Modul Kas & Persembahan.\nCatatan: ${note || 'Selamat melayani dengan setia!'}`
    });
    this.notifications = [notif, ...this.notifications];
    this.recordApiLog(
      'POST',
      `/api/v1/roles/treasurer/${targetMemberId}`,
      200,
      jwtClaims.username,
      `Granted Treasurer to ${updatedTarget.username}`
    );
    this.notify();
    return { member: updatedTarget, notification: notif };
  }

  createFinanceTransaction(actorId, payload) {
    const jwtClaims = this.verifyProtectedApiRequest(
      'POST',
      '/api/v1/finance/transactions',
      actorId
    );
    const actor = this.getMemberById(actorId);
    if (!actor || !actor.canManageFinance()) {
      throw new Error(
        'Hanya Leader atau Bendahara yang dapat mencatat transaksi kas & persembahan.'
      );
    }
    const amountNum = Number(payload.amount || 0);
    if (amountNum <= 0) {
      throw new Error('Nominal transaksi harus lebih besar dari Rp 0.');
    }

    const tx = new FinanceTransaction({
      id: `fin-${Date.now()}`,
      type: payload.type || FINANCE_TYPES.INCOME,
      category: payload.category || 'Persembahan Ibadah Raya',
      amount: amountNum,
      divisionName: payload.divisionName || 'Umum / Persekutuan',
      description: payload.description || '',
      transactionDate: payload.transactionDate || getOffsetDateISO(0),
      recordedById: actor.id,
      recordedByName: actor.fullName
    });

    this.financeTransactions = [tx, ...this.financeTransactions];
    this.recordApiLog(
      'POST',
      '/api/v1/finance/transactions',
      201,
      jwtClaims.username,
      `${tx.type}: ${tx.amount}`
    );
    this.notify();
    return tx;
  }

  deleteFinanceTransaction(actorId, transactionId) {
    this.verifyProtectedApiRequest(
      'DELETE',
      `/api/v1/finance/transactions/${transactionId}`,
      actorId
    );
    const actor = this.getMemberById(actorId);
    if (!actor || !actor.canManageFinance()) {
      throw new Error('Hanya Leader atau Bendahara yang dapat menghapus transaksi.');
    }
    const target = this.financeTransactions.find((t) => t.id === transactionId);
    if (!target) throw new Error('Transaksi tidak ditemukan.');
    this.financeTransactions = this.financeTransactions.filter(
      (t) => t.id !== transactionId
    );
    this.notify();
    return target;
  }

  getFinanceSummary() {
    let totalIncome = 0;
    let totalExpense = 0;
    this.financeTransactions.forEach((t) => {
      if (t.type === FINANCE_TYPES.INCOME) totalIncome += Number(t.amount || 0);
      else totalExpense += Number(t.amount || 0);
    });
    return {
      totalIncome,
      totalExpense,
      balance: totalIncome - totalExpense,
      transactions: [...this.financeTransactions].sort(
        (a, b) => new Date(b.transactionDate) - new Date(a.transactionDate)
      )
    };
  }

  getNotificationsForUser(userId) {
    return this.notifications.filter((n) => n.recipientId === userId);
  }

  getUnreadNotificationsForUser(userId) {
    return this.notifications.filter(
      (n) => n.recipientId === userId && !n.isRead
    );
  }

  markNotificationAsRead(userId, notificationId) {
    let changed = false;
    this.notifications = this.notifications.map((n) => {
      if (n.id === notificationId && n.recipientId === userId && !n.isRead) {
        changed = true;
        const cloned = n.clone();
        cloned.markAsRead();
        return cloned;
      }
      return n;
    });
    if (changed) {
      this.notify();
    }
  }

  markAllNotificationsAsRead(userId) {
    let changed = false;
    this.notifications = this.notifications.map((n) => {
      if (n.recipientId === userId && !n.isRead) {
        changed = true;
        const cloned = n.clone();
        cloned.markAsRead();
        return cloned;
      }
      return n;
    });
    if (changed) {
      this.notify();
    }
  }
}

// ============================================================================
// 3. INITIAL SYSTEM STATE (TANPA DATA DUMMY — HANYA AKUN UTAMA LEADER)
// ============================================================================

function createInitialSystem() {
  const members = [
    new Member({
      id: 'mem-1',
      registrationNumber: 'PSK-2026-0001',
      username: 'yehezkiel.p',
      email: 'yehezkiel@yehezkielhub.org',
      password: 'password123',
      fullName: 'Yehezkiel',
      gender: 'Laki-laki',
      campus: '-',
      batch: '2026',
      birthDate: '2000-01-01',
      address: '-',
      mentorId: 'EXTERNAL',
      externalMentorName: 'Pembimbing Rohani',
      committeeRole: COMMITTEE_ROLES.LEADER,
      status: MEMBER_STATUS.APPROVED
    })
  ];

  return new FellowshipManager({
    members,
    divisions: [],
    mentorRequests: [],
    discipleshipReports: [],
    events: [],
    notifications: [],
    sequenceCounter: 1
  });
}

// ============================================================================
// 4. KOMPONEN BADGE, DIAGNOSTIK FIREBASE & MODAL BUKTI EMAIL
// ============================================================================

function CommitteeRoleBadge({ member }) {
  const roleStyles = {
    [COMMITTEE_ROLES.LEADER]:
      'bg-amber-500/15 text-amber-300 border-amber-500/40',
    [COMMITTEE_ROLES.SEKRETARIS]:
      'bg-indigo-500/15 text-indigo-300 border-indigo-500/40',
    [COMMITTEE_ROLES.BENDAHARA]:
      'bg-emerald-500/15 text-emerald-300 border-emerald-500/40',
    [COMMITTEE_ROLES.KOORD_DIVISI]:
      'bg-purple-500/15 text-purple-300 border-purple-500/40',
    [COMMITTEE_ROLES.ANGGOTA_DIVISI]:
      'bg-sky-500/15 text-sky-300 border-sky-500/40',
    [COMMITTEE_ROLES.NONE]: 'bg-zinc-800 text-zinc-300 border-zinc-700'
  };
  const info = member.getRoleBadgeInfo();
  const badgeStyle =
    roleStyles[member.committeeRole] || roleStyles[COMMITTEE_ROLES.NONE];

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold border ${badgeStyle}`}
    >
      {member.isLeader() && <Crown className="w-3.5 h-3.5 text-amber-400" />}
      <span>{info.label}</span>
    </span>
  );
}

function AcademicStatusBadge({ member }) {
  const isAlumni = member.academicStatus === ACADEMIC_STATUS.ALUMNI;
  return (
    <span
      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-semibold border ${isAlumni
          ? 'bg-amber-500/15 text-amber-300 border-amber-500/30'
          : 'bg-sky-500/15 text-sky-300 border-sky-500/30'
        }`}
    >
      <GraduationCap className="w-3 h-3" />
      <span>{member.academicStatus || ACADEMIC_STATUS.MAHASISWA_AKTIF}</span>
    </span>
  );
}

function DiscipleshipBadges({ member, allMembers }) {
  const isDiscipler = member.isDiscipler(allMembers);
  const menteeCount = member.getDirectMentees(allMembers).length;
  return (
    <div className="flex flex-wrap items-center gap-1.5">
      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-medium bg-teal-500/15 text-teal-300 border border-teal-500/30">
        <BookOpen className="w-3 h-3" />
        Murid
      </span>
      {isDiscipler && (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/40">
          <Award className="w-3 h-3 text-emerald-400" />
          Pemurid ({menteeCount} Anak Murid)
        </span>
      )}
    </div>
  );
}

function EventStatusBadge({ event }) {
  const status = event.getDynamicStatus();
  const isUpcoming = status === EVENT_STATUS.AKAN_DATANG;
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-extrabold border shadow-sm ${isUpcoming
          ? 'bg-emerald-500 text-zinc-950 border-emerald-400'
          : 'bg-zinc-800/90 text-zinc-300 border-zinc-600'
        }`}
    >
      {isUpcoming ? (
        <Sparkles className="w-3.5 h-3.5" />
      ) : (
        <Clock className="w-3.5 h-3.5" />
      )}
      <span>{status}</span>
    </span>
  );
}

function FirebaseDiagnosticsCard({
  manager,
  firestorePath,
  onChangeFirestorePath,
  onForceReload,
  compact = false
}) {
  const diag = manager.cloudDiagnostics;
  const [showPathForm, setShowPathForm] = useState(false);
  const [draftPath, setDraftPath] = useState(firestorePath);

  useEffect(() => {
    setDraftPath(firestorePath);
  }, [firestorePath]);

  const handleApplyPath = (e) => {
    e.preventDefault();
    if (!onChangeFirestorePath) return;
    const clean = {
      appId: String(draftPath.appId || '').trim() || appId,
      collectionName:
        String(draftPath.collectionName || '').trim() || DEFAULT_COLLECTION_NAME,
      docId: String(draftPath.docId || '').trim() || CLOUD_DOC_ID
    };
    onChangeFirestorePath(clean);
    setShowPathForm(false);
  };

  return (
    <div
      className={`${compact ? 'p-3 rounded-2xl' : 'p-4 rounded-2xl'
        } bg-zinc-950 border border-zinc-800 text-[11px] space-y-2 text-zinc-300`}
    >
      <div className="flex items-center justify-between gap-2">
        <span className="font-extrabold text-indigo-400 inline-flex items-center gap-1.5">
          <Database className="w-3.5 h-3.5" />
          Diagnostik Pembacaan Firebase
        </span>
        {onForceReload && (
          <button
            type="button"
            onClick={onForceReload}
            className="px-2.5 py-1 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-100 font-bold inline-flex items-center gap-1"
          >
            <RefreshCw className="w-3 h-3" />
            <span>Cek Ulang Server</span>
          </button>
        )}
      </div>

      <div className="space-y-1 font-mono text-[10px] leading-relaxed">
        <p>
          <span className="text-zinc-500">Project ID:</span>{' '}
          <strong className="text-zinc-100">
            {firebaseProjectId || '(kosong)'}
          </strong>{' '}
          <span className="text-zinc-500">({firebaseConfigSource})</span>
        </p>
        <p>
          <span className="text-zinc-500">Auth Status:</span>{' '}
          <strong
            className={
              diag.authStatus === 'AUTHENTICATED'
                ? 'text-emerald-400'
                : 'text-amber-400'
            }
          >
            {diag.authStatus}
          </strong>
          {diag.authUid ? ` (uid: ${diag.authUid.slice(0, 10)}...)` : ''}
        </p>
        <p className="break-all">
          <span className="text-zinc-500">Path Baca:</span>{' '}
          <strong className="text-sky-300">{diag.firestorePath}</strong>
        </p>
        <p>
          <span className="text-zinc-500">Dokumen:</span>{' '}
          <strong
            className={
              diag.docExists === true
                ? 'text-emerald-400'
                : diag.docExists === false
                  ? 'text-amber-400'
                  : 'text-zinc-400'
            }
          >
            {diag.docExists === true
              ? `DITEMUKAN (${diag.rawMemberCount} anggota di Cloud)`
              : diag.docExists === false
                ? 'TIDAK ADA DI PATH INI'
                : 'Belum diperiksa'}
          </strong>
          {diag.fromCache === true
            ? ' • [dari Cache]'
            : diag.fromCache === false
              ? ' • [dari Server]'
              : ''}
        </p>
      </div>

      {(manager.cloudError || diag.lastReadError || diag.lastWriteError) && (
        <div className="p-2.5 rounded-xl bg-rose-500/15 border border-rose-500/30 text-rose-300 text-[10px] font-semibold leading-relaxed">
          {manager.cloudError || diag.lastReadError || diag.lastWriteError}
        </div>
      )}

      {diag.discoveredDocIds?.length > 0 && (
        <div className="p-2.5 rounded-xl bg-amber-500/15 border border-amber-500/40 text-amber-200 space-y-1.5">
          <p className="font-extrabold text-[10px]">
            Dokumen lain ditemukan di koleksi "{firestorePath.collectionName}":
          </p>
          <div className="flex flex-wrap gap-1.5">
            {diag.discoveredDocIds.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() =>
                  onChangeFirestorePath?.({
                    ...firestorePath,
                    docId: item.id
                  })
                }
                className="px-2.5 py-1 rounded-lg bg-amber-400 text-zinc-950 font-extrabold text-[10px]"
              >
                Baca "{item.id}" ({item.memberCount} akun)
              </button>
            ))}
          </div>
        </div>
      )}

      {onChangeFirestorePath && (
        <div>
          <button
            type="button"
            onClick={() => setShowPathForm(!showPathForm)}
            className="text-[10px] font-bold text-indigo-400 hover:underline"
          >
            {showPathForm
              ? 'Tutup Pengaturan Path Firestore'
              : 'Data tersimpan di appId / nama dokumen lain? Ubah Path'}
          </button>

          {showPathForm && (
            <form onSubmit={handleApplyPath} className="mt-2 space-y-1.5">
              <input
                type="text"
                value={draftPath.appId}
                onChange={(e) =>
                  setDraftPath({ ...draftPath, appId: e.target.value })
                }
                placeholder="appId (default: yehezkielhub-local-app)"
                className="w-full px-2.5 py-1.5 rounded-lg bg-zinc-900 border border-zinc-700 text-[10px] font-mono text-zinc-100"
              />
              <input
                type="text"
                value={draftPath.collectionName}
                onChange={(e) =>
                  setDraftPath({ ...draftPath, collectionName: e.target.value })
                }
                placeholder="collection (default: koinonia_database)"
                className="w-full px-2.5 py-1.5 rounded-lg bg-zinc-900 border border-zinc-700 text-[10px] font-mono text-zinc-100"
              />
              <input
                type="text"
                value={draftPath.docId}
                onChange={(e) =>
                  setDraftPath({ ...draftPath, docId: e.target.value })
                }
                placeholder="docId (default: main_store_clean_v2)"
                className="w-full px-2.5 py-1.5 rounded-lg bg-zinc-900 border border-zinc-700 text-[10px] font-mono text-zinc-100"
              />
              <button
                type="submit"
                className="w-full py-1.5 rounded-lg bg-indigo-600 text-white font-extrabold text-[10px]"
              >
                Terapkan & Baca Path Ini
              </button>
            </form>
          )}
        </div>
      )}
    </div>
  );
}

function ValidationResultModal({ data, onClose }) {
  if (!data || !data.notification) return null;
  const { notification } = data;
  return (
    <KonstaSheet
      opened={Boolean(data)}
      onClose={onClose}
      title="Notifikasi & Bukti Email"
      subtitle={`Terkirim ke ${notification.recipientEmail}`}
    >
      <div className="space-y-3 text-xs pb-2">
        {notification.registrationNumber && (
          <div className="p-3.5 rounded-2xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-between gap-2">
            <span className="font-bold text-emerald-400">
              Nomor Registrasi Anggota:
            </span>
            <span className="font-mono text-sm font-extrabold text-emerald-400">
              {notification.registrationNumber}
            </span>
          </div>
        )}
        <div className="p-4 rounded-2xl bg-zinc-950 border border-zinc-800 font-mono space-y-2">
          <div className="text-amber-400 font-bold border-b border-zinc-800 pb-2">
            Subjek: {notification.subject}
          </div>
          <pre className="whitespace-pre-wrap text-[11px] leading-relaxed text-zinc-300">
            {notification.emailBody}
          </pre>
        </div>
        <button
          onClick={onClose}
          className="k-touchable w-full py-3 rounded-2xl bg-indigo-600 hover:bg-indigo-500 text-white font-extrabold text-sm shadow-lg"
        >
          Selesai & Tutup
        </button>
      </div>
    </KonstaSheet>
  );
}

// ============================================================================
// 5. PORTAL LOGIN & FORM REGISTRASI PUBLIK (CLEAN PRODUCTION)
// ============================================================================

function AuthPortalView({
  manager,
  onLoginSuccess,
  onRegisterSuccess
}) {
  const { setTheme, setMode, isIos, isDark } = useKonstaTheme();
  const [tab, setTab] = useState('LOGIN');
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const approvedMembers = manager.getApprovedMembers();

  const [regForm, setRegForm] = useState({
    fullName: '',
    gender: 'Laki-laki',
    campus: '',
    batch: '2026',
    birthDate: '',
    address: '',
    username: '',
    email: '',
    password: '',
    mentorId: approvedMembers[0]?.id || 'EXTERNAL',
    externalMentorName: ''
  });

  const handleLogin = (e) => {
    e.preventDefault();
    setErrorMsg('');
    try {
      const user = manager.authService.login(identifier, password);
      onLoginSuccess(user);
    } catch (err) {
      setErrorMsg(err.message);
    }
  };

  const handleRegister = (e) => {
    e.preventDefault();
    setErrorMsg('');
    try {
      const created = manager.registerCandidate(regForm);
      manager.authService.loginById(created.id);
      onRegisterSuccess(created);
    } catch (err) {
      setErrorMsg(err.message);
    }
  };

  const inputRowClass = `w-full px-3.5 py-3 text-sm bg-transparent focus:outline-none ${isDark
      ? 'text-white placeholder-zinc-500'
      : 'text-black placeholder-zinc-400'
    }`;

  return (
    <div
      className={`min-h-[100dvh] w-full flex items-center justify-center p-0 md:p-6 transition-colors ${isDark ? 'bg-[#09090b]' : 'bg-zinc-200/70'
        }`}
    >
      <div
        className={`w-full md:max-w-[430px] min-h-[100dvh] md:min-h-[820px] md:max-h-[92vh] md:rounded-[40px] md:shadow-2xl md:border ${isDark
            ? 'k-app-canvas md:border-white/15 bg-black text-white'
            : 'k-app-canvas md:border-black/10 bg-[#f2f2f7] text-black'
          } flex flex-col overflow-hidden`}
      >
        <div className="k-pt-safe px-4 pb-2 flex items-center justify-between gap-2">
          <div className="inline-flex items-center gap-1 p-1 rounded-full bg-zinc-500/15">
            <button
              type="button"
              onClick={() => setTheme('ios')}
              className={`k-touchable px-2.5 py-1 rounded-full text-[10px] font-extrabold ${isIos
                  ? isDark
                    ? 'bg-zinc-700 text-white'
                    : 'bg-white text-black shadow-sm'
                  : 'opacity-60'
                }`}
            >
              iOS
            </button>
            <button
              type="button"
              onClick={() => setTheme('material')}
              className={`k-touchable px-2.5 py-1 rounded-full text-[10px] font-extrabold ${!isIos
                  ? isDark
                    ? 'bg-indigo-600 text-white'
                    : 'bg-indigo-600 text-white shadow-sm'
                  : 'opacity-60'
                }`}
            >
              Android
            </button>
          </div>
          <button
            type="button"
            onClick={() => setMode(isDark ? 'light' : 'dark')}
            className={`k-touchable w-8 h-8 rounded-full flex items-center justify-center ${isDark
                ? 'bg-zinc-800 text-amber-300'
                : 'bg-white text-indigo-600 shadow-sm'
              }`}
            title="Ganti Dark / Light Mode"
          >
            {isDark ? (
              <Sun className="w-4 h-4" />
            ) : (
              <Moon className="w-4 h-4" />
            )}
          </button>
        </div>

        <div className="flex-1 overflow-y-auto k-scroll-area px-5 pt-4 pb-10 flex flex-col justify-center gap-4">
          <div className="flex flex-col items-center text-center space-y-2">
            <BrandLogo sizeClass="w-20 h-20" />
            <div>
              <h1 className="text-2xl font-black tracking-tight">
                YehezkielHub
              </h1>
              <p
                className={`text-xs mt-0.5 ${isDark ? 'text-zinc-400' : 'text-zinc-500'
                  }`}
              >
                Yehezkiel Ministry 1997 • Portal Anggota & Pemuridan
              </p>
            </div>
          </div>

          <KonstaSegmented
            value={tab}
            onChange={(val) => {
              setTab(val);
              setErrorMsg('');
            }}
            options={[
              { value: 'LOGIN', label: 'Masuk Akun' },
              { value: 'REGISTER', label: 'Daftar Baru' }
            ]}
          />

          {errorMsg && (
            <div className="p-3.5 rounded-2xl bg-rose-500/15 border border-rose-500/30 text-rose-500 text-xs font-semibold flex items-start gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{errorMsg}</span>
            </div>
          )}

          {tab === 'LOGIN' ? (
            <form onSubmit={handleLogin} className="space-y-4">
              <KonstaList>
                <div className="px-3.5 pt-2.5 pb-1">
                  <label
                    className={`block text-[10px] font-bold uppercase tracking-wider ${isDark ? 'text-zinc-400' : 'text-zinc-500'
                      }`}
                  >
                    Username atau Email
                  </label>
                  <input
                    type="text"
                    required
                    value={identifier}
                    onChange={(e) => setIdentifier(e.target.value)}
                    placeholder="Leader: yehezkiel.p"
                    className={`${inputRowClass} px-0 py-2`}
                  />
                </div>
                <div className="px-3.5 pt-2.5 pb-1 relative">
                  <label
                    className={`block text-[10px] font-bold uppercase tracking-wider ${isDark ? 'text-zinc-400' : 'text-zinc-500'
                      }`}
                  >
                    Password
                  </label>
                  <div className="flex items-center">
                    <input
                      type={showPass ? 'text' : 'password'}
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Masukkan password..."
                      className={`${inputRowClass} px-0 py-2 pr-8`}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPass(!showPass)}
                      className="p-1.5 opacity-60 hover:opacity-100"
                    >
                      {showPass ? (
                        <EyeOff className="w-4 h-4" />
                      ) : (
                        <Eye className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                </div>
              </KonstaList>

              <button
                type="submit"
                className={`k-touchable w-full py-3.5 font-extrabold text-sm flex items-center justify-center gap-2 text-white shadow-lg ${isIos
                    ? 'rounded-2xl bg-[#007aff] hover:bg-[#0071e3] shadow-[#007aff]/25'
                    : 'rounded-full bg-[#6750a4] hover:bg-[#5a4494] shadow-[#6750a4]/25'
                  }`}
              >
                <LogIn className="w-4 h-4" />
                Masuk ke YehezkielHub
              </button>
            </form>
          ) : (
            <form onSubmit={handleRegister} className="space-y-3">
              <KonstaBlockTitle className="!px-1 !pt-0">
                Biodata Pribadi
              </KonstaBlockTitle>
              <KonstaList>
                <input
                  type="text"
                  required
                  value={regForm.fullName}
                  onChange={(e) =>
                    setRegForm({ ...regForm, fullName: e.target.value })
                  }
                  placeholder="Nama Lengkap *"
                  className={inputRowClass}
                />
                <div className="flex divide-x divide-zinc-500/20">
                  <select
                    value={regForm.gender}
                    onChange={(e) =>
                      setRegForm({ ...regForm, gender: e.target.value })
                    }
                    className={`${inputRowClass} w-1/2`}
                  >
                    <option value="Laki-laki">Laki-laki</option>
                    <option value="Perempuan">Perempuan</option>
                  </select>
                  <input
                    type="number"
                    required
                    value={regForm.batch}
                    onChange={(e) =>
                      setRegForm({ ...regForm, batch: e.target.value })
                    }
                    placeholder="Angkatan *"
                    className={`${inputRowClass} w-1/2`}
                  />
                </div>
                <input
                  type="text"
                  required
                  value={regForm.campus}
                  onChange={(e) =>
                    setRegForm({ ...regForm, campus: e.target.value })
                  }
                  placeholder="Nama Kampus *"
                  className={inputRowClass}
                />
                <div className="px-3.5 py-2 flex items-center justify-between gap-2">
                  <span className="text-xs opacity-60 shrink-0">Tgl Lahir *</span>
                  <input
                    type="date"
                    required
                    value={regForm.birthDate}
                    onChange={(e) =>
                      setRegForm({ ...regForm, birthDate: e.target.value })
                    }
                    className={`${inputRowClass} !py-1 !px-0 text-right`}
                  />
                </div>
                <input
                  type="text"
                  required
                  value={regForm.address}
                  onChange={(e) =>
                    setRegForm({ ...regForm, address: e.target.value })
                  }
                  placeholder="Alamat Domisili *"
                  className={inputRowClass}
                />
              </KonstaList>

              <KonstaBlockTitle className="!px-1">
                Akun & Pembimbing Pemuridan
              </KonstaBlockTitle>
              <KonstaList>
                <input
                  type="text"
                  required
                  value={regForm.username}
                  onChange={(e) =>
                    setRegForm({ ...regForm, username: e.target.value })
                  }
                  placeholder="Username *"
                  className={inputRowClass}
                />
                <input
                  type="email"
                  required
                  value={regForm.email}
                  onChange={(e) =>
                    setRegForm({ ...regForm, email: e.target.value })
                  }
                  placeholder="Email *"
                  className={inputRowClass}
                />
                <input
                  type="password"
                  required
                  value={regForm.password}
                  onChange={(e) =>
                    setRegForm({ ...regForm, password: e.target.value })
                  }
                  placeholder="Password *"
                  className={inputRowClass}
                />
                <select
                  value={regForm.mentorId}
                  onChange={(e) =>
                    setRegForm({ ...regForm, mentorId: e.target.value })
                  }
                  className={inputRowClass}
                >
                  {approvedMembers.map((m) => (
                    <option key={m.id} value={m.id}>
                      Pembimbing: {m.fullName}
                    </option>
                  ))}
                  <option value="EXTERNAL">
                    Lain-lain (Pembimbing Luar Persekutuan)
                  </option>
                </select>
                {regForm.mentorId === 'EXTERNAL' && (
                  <input
                    type="text"
                    required
                    value={regForm.externalMentorName}
                    onChange={(e) =>
                      setRegForm({
                        ...regForm,
                        externalMentorName: e.target.value
                      })
                    }
                    placeholder="Nama Pembimbing Eksternal *"
                    className={inputRowClass}
                  />
                )}
              </KonstaList>

              <button
                type="submit"
                className={`k-touchable w-full py-3.5 font-extrabold text-sm flex items-center justify-center gap-2 text-zinc-950 shadow-lg ${isIos ? 'rounded-2xl bg-emerald-400' : 'rounded-full bg-emerald-400'
                  }`}
              >
                <UserPlus className="w-4 h-4" />
                Kirim Pendaftaran Anggota
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// 6. VIEW UTAMA: DASHBOARD, EVENT/ACARA, LAPORAN PEMURIDAN, POHON, DIREKTORI, DLL.
// ============================================================================

function OverviewDashboardView({
  manager,
  currentUser,
  onNavigate,
  onCommentAdded,
  onToast
}) {
  const { isIos, isDark } = useKonstaTheme();
  const approvedMembers = manager.getApprovedMembers();
  const pendingMembers = manager.getPendingMembers();
  const pendingMentorRequests = manager.getPendingMentorChangeRequests();
  const allEvents = manager.getAllEvents();
  const myRelatedReports = manager.getReportsRelatedToMember(currentUser.id);
  const myCurriculum = currentUser.getCurriculumProgress(
    manager.discipleshipReports
  );
  const myHealth = currentUser.getDiscipleshipHealthStatus(
    approvedMembers,
    manager.discipleshipReports
  );
  const financeSummary = manager.getFinanceSummary();
  const visiblePrayers = manager.getVisiblePrayerRequestsForUser(
    currentUser.id
  );
  const pushStatus = manager.pushService.getDevicePushStatus();

  const now = new Date();
  const currentMonthNumber = now.getMonth() + 1;
  const currentDayNumber = now.getDate();

  const MONTH_NAMES_ID = [
    'Januari',
    'Februari',
    'Maret',
    'April',
    'Mei',
    'Juni',
    'Juli',
    'Agustus',
    'September',
    'Oktober',
    'November',
    'Desember'
  ];

  const [selectedBirthdayMonth, setSelectedBirthdayMonth] =
    useState(currentMonthNumber);
  const [eventFilter, setEventFilter] = useState('ALL');
  const [commentInputs, setCommentInputs] = useState({});
  const [previewPoster, setPreviewPoster] = useState(null);

  const monthlyBirthdays = manager.getBirthdaysInMonth(selectedBirthdayMonth);

  const filteredEvents = allEvents.filter((ev) => {
    const status = ev.getDynamicStatus();
    if (eventFilter === 'UPCOMING') return status === EVENT_STATUS.AKAN_DATANG;
    if (eventFilter === 'PAST') return status === EVENT_STATUS.SUDAH_BERLALU;
    return true;
  });

  const handleSendComment = (e, eventId) => {
    e.preventDefault();
    const content = (commentInputs[eventId] || '').trim();
    if (!content) return;
    try {
      manager.addEventComment(currentUser.id, eventId, content);
      setCommentInputs((prev) => ({ ...prev, [eventId]: '' }));
      if (onCommentAdded) onCommentAdded();
    } catch (err) {
      if (onToast) onToast(err.message);
    }
  };

  const quickActions = [
    { id: 'reports', label: 'Lapor', icon: ClipboardList, bg: 'bg-amber-500' },
    { id: 'tree', label: 'Pohon', icon: GitFork, bg: 'bg-emerald-500' },
    { id: 'prayers', label: 'Doa', icon: Heart, bg: 'bg-rose-500' },
    { id: 'directory', label: 'Anggota', icon: Users, bg: 'bg-indigo-500' },
    { id: 'finance', label: 'Kas', icon: Wallet, bg: 'bg-teal-500' },
    ...(currentUser.canManageEvents() || currentUser.isLeader()
      ? [{ id: 'events', label: 'Acara', icon: Calendar, bg: 'bg-purple-500' }]
      : []),
    ...(currentUser.canValidate()
      ? [
        {
          id: 'validation',
          label: 'Validasi',
          icon: ShieldCheck,
          bg: 'bg-sky-500',
          badge: pendingMembers.length + pendingMentorRequests.length
        }
      ]
      : []),
    { id: 'profile', label: 'Profil', icon: Edit3, bg: 'bg-zinc-600' }
  ];

  return (
    <div className="space-y-4">
      <div className="k-dark-card bg-gradient-to-r from-zinc-900 via-indigo-950/80 to-zinc-900 rounded-3xl p-4 sm:p-5 border border-white/10 text-white shadow-lg space-y-3">
        <div className="flex items-start justify-between gap-3 k-keep-row">
          <div className="min-w-0 space-y-1">
            <span className="inline-block font-mono text-[10px] px-2 py-0.5 rounded-full bg-white/15 text-amber-300 font-bold">
              {currentUser.registrationNumber}
            </span>
            <h1 className="text-xl font-black tracking-tight leading-tight k-keep-white">
              Shalom, {currentUser.fullName}!
            </h1>
            <p className="text-[11px] text-zinc-300 truncate">
              {currentUser.getRoleBadgeInfo().label} • Pembimbing:{' '}
              <strong className="text-amber-300">
                {currentUser.getMentorDisplayName(approvedMembers)}
              </strong>
            </p>
          </div>
          <div className="w-11 h-11 rounded-2xl bg-white/10 border border-white/15 flex items-center justify-center shrink-0">
            <Crown className="w-5 h-5 text-amber-300" />
          </div>
        </div>

        <div className="flex flex-wrap gap-1.5">
          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-white/15 text-white k-keep-white">
            {currentUser.academicStatus || ACADEMIC_STATUS.MAHASISWA_AKTIF}
          </span>
          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/25 text-emerald-200 k-keep-white">
            BDK-PK: {myCurriculum.percentage}%
          </span>
          {myHealth.isDiscipler && (
            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-400/25 text-amber-200 k-keep-white">
              {myHealth.label}
            </span>
          )}
        </div>
      </div>

      {pushStatus.permission !== 'granted' && (
        <div
          onClick={() => onNavigate('notifications')}
          className={`k-touchable cursor-pointer rounded-2xl p-3.5 border flex items-center justify-between gap-3 k-keep-row ${isDark
              ? 'bg-indigo-950/50 border-indigo-500/40'
              : 'bg-indigo-50 border-indigo-200'
            }`}
        >
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-indigo-600 flex items-center justify-center text-white shrink-0">
              <BellRing className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <p className="text-xs font-extrabold truncate">
                Aktifkan Push Notification HP
              </p>
              <p className="text-[11px] opacity-75 truncate">
                {pushStatus.needsIOSHomeScreen
                  ? 'iPhone: Ketuk Share → Add to Home Screen dulu'
                  : 'Terima notif jadwal & pengumuman saat layar terkunci'}
              </p>
            </div>
          </div>
          <ChevronRight className="w-4 h-4 opacity-60 shrink-0" />
        </div>
      )}

      <div>
        <KonstaBlockTitle>Menu Cepat</KonstaBlockTitle>
        <div className="grid grid-cols-4 k-keep-grid-4 gap-2">
          {quickActions.map((act) => {
            const Icon = act.icon;
            return (
              <button
                key={act.id}
                type="button"
                onClick={() => onNavigate(act.id)}
                className={`k-touchable relative p-2.5 flex flex-col items-center justify-center gap-1.5 bg-zinc-900 border border-zinc-800 ${isIos ? 'rounded-2xl' : 'rounded-xl'
                  }`}
              >
                <div
                  className={`relative w-10 h-10 ${isIos ? 'rounded-xl' : 'rounded-full'
                    } ${act.bg} flex items-center justify-center text-white shadow-sm`}
                >
                  <Icon className="w-5 h-5" />
                  {act.badge > 0 && (
                    <span className="absolute -top-1 -right-1 min-w-[16px] h-[16px] px-1 rounded-full bg-rose-600 text-white text-[9px] font-black flex items-center justify-center">
                      {act.badge}
                    </span>
                  )}
                </div>
                <span className="text-[11px] font-bold truncate max-w-full">
                  {act.label}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="grid grid-cols-2 k-keep-grid-2 gap-2.5">
        <div
          onClick={() => onNavigate('directory')}
          className="k-touchable cursor-pointer bg-zinc-900 p-3.5 rounded-2xl border border-zinc-800 flex items-center justify-between gap-2 k-keep-row"
        >
          <div className="min-w-0">
            <span className="text-[10px] font-bold text-zinc-400 block">
              Anggota Aktif
            </span>
            <p className="text-lg font-black mt-0.5">
              {approvedMembers.length}
            </p>
          </div>
          <Users className="w-5 h-5 text-indigo-400 shrink-0" />
        </div>

        <div
          onClick={() => onNavigate('reports')}
          className="k-touchable cursor-pointer bg-zinc-900 p-3.5 rounded-2xl border border-zinc-800 flex items-center justify-between gap-2 k-keep-row"
        >
          <div className="min-w-0">
            <span className="text-[10px] font-bold text-zinc-400 block">
              Pertemuan Saya
            </span>
            <p className="text-lg font-black text-emerald-400 mt-0.5">
              {myRelatedReports.length}x
            </p>
          </div>
          <ClipboardList className="w-5 h-5 text-emerald-400 shrink-0" />
        </div>

        <div
          onClick={() => onNavigate('prayers')}
          className="k-touchable cursor-pointer bg-zinc-900 p-3.5 rounded-2xl border border-zinc-800 flex items-center justify-between gap-2 k-keep-row"
        >
          <div className="min-w-0">
            <span className="text-[10px] font-bold text-zinc-400 block">
              Pokok Doa
            </span>
            <p className="text-lg font-black text-rose-400 mt-0.5">
              {visiblePrayers.length}
            </p>
          </div>
          <Heart className="w-5 h-5 text-rose-400 shrink-0" />
        </div>

        <div
          onClick={() => onNavigate('finance')}
          className="k-touchable cursor-pointer bg-zinc-900 p-3.5 rounded-2xl border border-zinc-800 flex items-center justify-between gap-2 k-keep-row"
        >
          <div className="min-w-0">
            <span className="text-[10px] font-bold text-zinc-400 block">
              Saldo Kas
            </span>
            <p className="text-xs font-black text-amber-400 mt-1 truncate">
              {formatRupiah(financeSummary.balance)}
            </p>
          </div>
          <Wallet className="w-5 h-5 text-amber-400 shrink-0" />
        </div>
      </div>

      <div>
        <KonstaBlockTitle>
          <span>
            Ulang Tahun • {MONTH_NAMES_ID[selectedBirthdayMonth - 1]} (
            {monthlyBirthdays.length})
          </span>
          <select
            value={selectedBirthdayMonth}
            onChange={(e) => setSelectedBirthdayMonth(Number(e.target.value))}
            className="text-[11px] font-bold rounded-lg px-2 py-0.5 bg-zinc-900 border border-zinc-800 normal-case tracking-normal"
          >
            {MONTH_NAMES_ID.map((mName, idx) => (
              <option key={mName} value={idx + 1}>
                {mName}
                {idx + 1 === currentMonthNumber ? ' (Ini)' : ''}
              </option>
            ))}
          </select>
        </KonstaBlockTitle>

        <div className="bg-zinc-900 rounded-2xl border border-zinc-800 p-3.5">
          {monthlyBirthdays.length === 0 ? (
            <p className="text-xs text-zinc-500 text-center py-2">
              Belum ada ulang tahun di bulan{' '}
              {MONTH_NAMES_ID[selectedBirthdayMonth - 1]}.
            </p>
          ) : (
            <div className="flex gap-2.5 overflow-x-auto k-scroll-area pb-1">
              {monthlyBirthdays.map((item, idx) => {
                const isToday =
                  selectedBirthdayMonth === currentMonthNumber &&
                  item.birthDay === currentDayNumber;
                return (
                  <div
                    key={item.member.id}
                    className={`shrink-0 w-36 p-3 rounded-2xl border flex flex-col gap-1.5 ${isToday
                        ? 'bg-amber-400/20 border-amber-400'
                        : 'bg-zinc-950 border-zinc-800'
                      }`}
                  >
                    <div className="flex items-center justify-between k-keep-row">
                      <span
                        className={`text-sm font-black ${isToday ? 'text-amber-400' : 'text-indigo-400'
                          }`}
                      >
                        {String(item.birthDay).padStart(2, '0')}{' '}
                        {MONTH_NAMES_ID[item.birthMonth - 1].slice(0, 3)}
                      </span>
                      <span className="text-[10px] font-bold text-zinc-500">
                        {isToday ? '🎂' : `#${idx + 1}`}
                      </span>
                    </div>
                    <p className="text-xs font-extrabold truncate">
                      {item.member.fullName}
                    </p>
                    <span className="text-[10px] text-zinc-400 truncate">
                      {item.member.campus}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      <div>
        <KonstaBlockTitle>
          <span>Progres Kurikulum Pemuridan ({myCurriculum.percentage}%)</span>
          <span>
            {myCurriculum.completedBooksCount}/{myCurriculum.totalBooks} Buku
          </span>
        </KonstaBlockTitle>
        <div className="bg-zinc-900 rounded-2xl border border-zinc-800 p-4 space-y-3">
          <div className="w-full h-2 rounded-full bg-zinc-950 overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-emerald-500 to-indigo-500 rounded-full transition-all duration-500"
              style={{ width: `${Math.max(5, myCurriculum.percentage)}%` }}
            />
          </div>
          <div className="grid grid-cols-3 k-keep-grid-3 gap-2">
            {myCurriculum.bookBreakdown.map((b) => {
              const active = b.totalSessions > 0;
              return (
                <div
                  key={b.book}
                  className={`p-2.5 rounded-xl border text-center ${active
                      ? 'bg-emerald-500/15 border-emerald-500/40'
                      : 'bg-zinc-950 border-zinc-800 opacity-70'
                    }`}
                >
                  <div className="flex items-center justify-center gap-1">
                    <span className="text-xs font-extrabold">{b.book}</span>
                    {active && (
                      <CheckCircle className="w-3 h-3 text-emerald-400" />
                    )}
                  </div>
                  <p className="text-[10px] text-zinc-400 mt-0.5">
                    {b.totalSessions}x sesi
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <div className="space-y-3">
        <KonstaBlockTitle>
          <span>Agenda & Event ({allEvents.length})</span>
        </KonstaBlockTitle>
        <KonstaSegmented
          value={eventFilter}
          onChange={setEventFilter}
          options={[
            { value: 'ALL', label: 'Semua' },
            { value: 'UPCOMING', label: 'Akan Datang' },
            { value: 'PAST', label: 'Berlalu' }
          ]}
        />

        {filteredEvents.length === 0 ? (
          <div className="p-6 rounded-2xl bg-zinc-900 border border-zinc-800 text-center text-xs text-zinc-500">
            Belum ada event atau acara persekutuan yang dijadwalkan.
          </div>
        ) : (
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
            {filteredEvents.map((ev) => {
              const myAtt = ev.attendances?.find(
                (a) => a.memberId === currentUser.id
              );
              const rsvpCount =
                ev.attendances?.filter((a) => a.status === 'RSVP').length || 0;
              const hadirCount =
                ev.attendances?.filter((a) => a.status === 'HADIR').length || 0;

              return (
                <div
                  key={ev.id}
                  className="bg-zinc-900 rounded-3xl border border-zinc-800 overflow-hidden shadow-md flex flex-col"
                >
                  <div
                    onClick={() => setPreviewPoster(ev)}
                    className="relative h-44 bg-zinc-950 cursor-pointer overflow-hidden"
                  >
                    <img
                      src={ev.posterUrl}
                      alt={ev.title}
                      className="w-full h-full object-cover"
                    />
                    <div className="k-poster-overlay absolute inset-0 bg-gradient-to-t from-zinc-950 via-transparent to-zinc-950/40" />
                    <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2 k-keep-row">
                      <span className="px-2.5 py-0.5 rounded-full bg-black/70 text-white k-keep-white text-[10px] font-bold">
                        {ev.divisionName}
                      </span>
                      <EventStatusBadge event={ev} />
                    </div>
                    <h3 className="absolute bottom-3 left-3.5 right-3.5 text-base font-black text-white k-keep-white leading-snug">
                      {ev.title}
                    </h3>
                  </div>

                  <div className="p-3.5 space-y-2.5 text-xs">
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-zinc-300 font-semibold">
                      <span className="inline-flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5 text-indigo-400" />
                        {formatDateID(ev.eventDate)}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5 text-emerald-400" />
                        {ev.eventTime}
                      </span>
                      <span className="inline-flex items-center gap-1 text-zinc-400">
                        <MapPin className="w-3.5 h-3.5 text-rose-400" />
                        {ev.location}
                      </span>
                    </div>

                    {ev.serviceRoster?.length > 0 && (
                      <div className="flex flex-wrap gap-1">
                        {ev.serviceRoster.map((srv) => (
                          <span
                            key={srv.id}
                            className="px-2 py-0.5 rounded-lg bg-zinc-950 border border-zinc-800 text-[10px]"
                          >
                            <strong className="text-amber-400">
                              {srv.roleName}:
                            </strong>{' '}
                            {srv.memberName}
                          </span>
                        ))}
                      </div>
                    )}

                    <div className="flex items-center gap-2 k-keep-row">
                      <button
                        type="button"
                        onClick={() => {
                          manager.rsvpOrCheckInEvent(
                            currentUser.id,
                            ev.id,
                            'RSVP'
                          );
                          if (onToast) onToast(`RSVP "${ev.title}" tercatat!`);
                        }}
                        className={`k-touchable flex-1 py-2 rounded-xl text-[11px] font-bold ${myAtt?.status === 'RSVP'
                            ? 'bg-indigo-600 text-white'
                            : 'bg-zinc-800 text-zinc-200'
                          }`}
                      >
                        RSVP ({rsvpCount})
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          manager.rsvpOrCheckInEvent(
                            currentUser.id,
                            ev.id,
                            'HADIR'
                          );
                          if (onToast)
                            onToast(`Check-In "${ev.title}" berhasil!`);
                        }}
                        className={`k-touchable flex-1 py-2 rounded-xl text-[11px] font-extrabold inline-flex items-center justify-center gap-1 ${myAtt?.status === 'HADIR'
                            ? 'bg-emerald-500 text-zinc-950'
                            : 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                          }`}
                      >
                        <UserCheck className="w-3.5 h-3.5" />
                        Hadir ({hadirCount})
                      </button>
                    </div>

                    {ev.comments.length > 0 && (
                      <div className="space-y-1.5 pt-1 max-h-28 overflow-y-auto k-scroll-area">
                        {ev.comments.map((c) => (
                          <div
                            key={c.id}
                            className="p-2 rounded-xl bg-zinc-950 border border-zinc-800 text-[11px]"
                          >
                            <span className="font-bold">{c.memberName}: </span>
                            <span className="text-zinc-300">{c.content}</span>
                          </div>
                        ))}
                      </div>
                    )}

                    <form
                      onSubmit={(e) => handleSendComment(e, ev.id)}
                      className="flex gap-1.5 pt-1 k-keep-row"
                    >
                      <input
                        type="text"
                        value={commentInputs[ev.id] || ''}
                        onChange={(e) =>
                          setCommentInputs({
                            ...commentInputs,
                            [ev.id]: e.target.value
                          })
                        }
                        placeholder="Tulis komentar..."
                        className="flex-1 min-w-0 px-3 py-2 rounded-full bg-zinc-950 border border-zinc-800 text-xs focus:outline-none focus:border-indigo-500"
                      />
                      <button
                        type="submit"
                        className="k-touchable w-9 h-9 rounded-full bg-indigo-600 text-white flex items-center justify-center shrink-0"
                      >
                        <Send className="w-3.5 h-3.5" />
                      </button>
                    </form>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {previewPoster && (
        <div
          onClick={() => setPreviewPoster(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-sm p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-zinc-900 border border-zinc-700 rounded-3xl max-w-md w-full overflow-hidden shadow-2xl"
          >
            <img
              src={previewPoster.posterUrl}
              alt={previewPoster.title}
              className="w-full max-h-80 object-contain bg-zinc-950"
            />
            <div className="p-4 flex items-center justify-between gap-3 k-keep-row">
              <div className="min-w-0">
                <h4 className="font-extrabold truncate">{previewPoster.title}</h4>
                <p className="text-[11px] text-zinc-400 truncate">
                  {formatDateID(previewPoster.eventDate)} •{' '}
                  {previewPoster.location}
                </p>
              </div>
              <button
                onClick={() => setPreviewPoster(null)}
                className="k-touchable px-4 py-2 rounded-full bg-zinc-800 text-xs font-bold shrink-0"
              >
                Tutup
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="space-y-2">
        <KonstaBlockTitle>
          <span>Riwayat Pemuridan Saya ({myRelatedReports.length})</span>
          <button
            type="button"
            onClick={() => onNavigate('reports')}
            className="text-indigo-400 normal-case font-bold"
          >
            Lihat Semua
          </button>
        </KonstaBlockTitle>
        {myRelatedReports.length === 0 ? (
          <div className="p-5 rounded-2xl bg-zinc-900 border border-zinc-800 text-center text-xs text-zinc-500">
            Belum ada laporan pertemuan pemuridan.
          </div>
        ) : (
          <div className="space-y-2">
            {myRelatedReports.slice(0, 3).map((rep) => (
              <div
                key={rep.id}
                onClick={() => onNavigate('reports')}
                className="k-touchable cursor-pointer p-3.5 rounded-2xl bg-zinc-900 border border-zinc-800 flex items-center justify-between gap-3 text-xs k-keep-row"
              >
                <div className="min-w-0 space-y-0.5">
                  <span className="text-[10px] font-bold text-indigo-400 block">
                    {rep.materialCategory} • {formatDateID(rep.meetingDate)}
                  </span>
                  <p className="font-extrabold truncate">
                    {rep.bookChapterTitle}
                  </p>
                  <p className="text-[11px] text-zinc-400 truncate">
                    Pemurid: {rep.disciplerName}
                  </p>
                </div>
                <ChevronRight className="w-4 h-4 text-zinc-500 shrink-0" />
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function EventManagementView({
  manager,
  currentUser,
  onEventSaved,
  onEventDeleted,
  onAccessChanged
}) {
  const canManage = currentUser.canManageEvents();
  const isLeader = currentUser.isLeader();
  const coordinators = manager.getDivisionCoordinators();
  const approvedMembers = manager.getApprovedMembers();
  const allEvents = manager.getAllEvents();

  const [form, setForm] = useState({
    title: '',
    eventDate: getOffsetDateISO(7),
    eventTime: '17:00 - 19:30 WIB',
    location: '',
    posterTheme: 'ROYAL_WORSHIP',
    posterUrl: '',
    description: ''
  });
  const [editingEvent, setEditingEvent] = useState(null);
  const [rosterForms, setRosterForms] = useState({});
  const [errorMsg, setErrorMsg] = useState('');

  const inputClass =
    'w-full px-3.5 py-2.5 rounded-xl bg-zinc-950 border border-zinc-700 text-zinc-100 placeholder-zinc-500 text-xs focus:outline-none focus:border-indigo-500';

  const handlePosterFile = (e, isEdit = false) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const url = String(reader.result || '');
      if (isEdit && editingEvent) {
        setEditingEvent({ ...editingEvent, posterUrl: url });
      } else {
        setForm({ ...form, posterUrl: url });
      }
    };
    reader.readAsDataURL(file);
  };

  const handleCreate = (e) => {
    e.preventDefault();
    setErrorMsg('');
    try {
      const ev = manager.createEvent(currentUser.id, form);
      setForm({
        title: '',
        eventDate: getOffsetDateISO(7),
        eventTime: '17:00 - 19:30 WIB',
        location: '',
        posterTheme: 'ROYAL_WORSHIP',
        posterUrl: '',
        description: ''
      });
      onEventSaved(ev, 'CREATED');
    } catch (err) {
      setErrorMsg(err.message);
    }
  };

  const handleUpdate = (e) => {
    e.preventDefault();
    setErrorMsg('');
    try {
      const ev = manager.updateEvent(
        currentUser.id,
        editingEvent.id,
        editingEvent
      );
      setEditingEvent(null);
      onEventSaved(ev, 'UPDATED');
    } catch (err) {
      setErrorMsg(err.message);
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-zinc-900 rounded-3xl p-6 border border-zinc-800 text-white">
        <span className="text-xs font-extrabold uppercase tracking-wider text-amber-400">
          Modul Event & Acara Persekutuan
        </span>
        <h1 className="text-2xl font-extrabold mt-1">
          Insert, Update & Delete Acara (Contoh: Ibadah Raya)
        </h1>
        <p className="text-xs text-zinc-400 mt-1">
          Modul ini hanya dapat diakses oleh{' '}
          <strong className="text-zinc-200">Koordinator Divisi tertentu</strong>{' '}
          yang telah diberikan aksesnya oleh{' '}
          <strong className="text-amber-300">Leader</strong>.
        </p>
      </div>

      {errorMsg && (
        <div className="p-4 rounded-2xl bg-rose-500/15 border border-rose-500/30 text-rose-300 text-xs font-bold">
          {errorMsg}
        </div>
      )}

      {isLeader && (
        <div className="bg-zinc-900/90 rounded-3xl border border-indigo-500/30 p-6 shadow-md space-y-4">
          <h2 className="text-base font-extrabold text-white">
            Otoritas Leader: Beri / Cabut Akses Modul Acara kepada Koordinator
            Divisi
          </h2>
          {coordinators.length === 0 ? (
            <p className="text-xs text-zinc-400">
              Belum ada anggota yang menjabat sebagai Koordinator Divisi. Anda
              dapat membuat Divisi di menu <strong>Manajemen Divisi</strong> lalu
              menunjuk Koordinator Divisi di menu{' '}
              <strong>Direktori & Pengurus</strong>.
            </p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {coordinators.map((c) => (
                <div
                  key={c.id}
                  className={`p-4 rounded-2xl border flex flex-col justify-between gap-3 ${c.hasEventAccess
                      ? 'bg-emerald-950/30 border-emerald-500/40'
                      : 'bg-zinc-950 border-zinc-800'
                    }`}
                >
                  <div>
                    <span className="text-[10px] font-mono font-bold text-indigo-400">
                      {c.registrationNumber}
                    </span>
                    <h3 className="text-sm font-extrabold text-white">
                      {c.fullName}
                    </h3>
                    <p className="text-xs text-purple-300 font-semibold">
                      Koord. Divisi {c.divisionName}
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        const res = manager.setCoordinatorEventAccess(
                          currentUser.id,
                          c.id,
                          !c.hasEventAccess
                        );
                        onAccessChanged(res, !c.hasEventAccess);
                      }}
                      className={`flex-1 py-2 px-3 rounded-xl text-xs font-extrabold transition-colors ${c.hasEventAccess
                          ? 'bg-rose-600 hover:bg-rose-500 text-white'
                          : 'bg-emerald-500 hover:bg-emerald-400 text-zinc-950'
                        }`}
                    >
                      {c.hasEventAccess ? 'Cabut Akses' : 'Beri Akses Acara'}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {!canManage ? (
        <div className="bg-amber-500/10 border border-amber-500/30 rounded-3xl p-6 text-xs text-amber-200 space-y-2">
          <p className="font-extrabold text-sm text-amber-300">
            Formulir Insert / Update / Delete Acara Khusus Koordinator Divisi
            Berakses
          </p>
          <p className="text-zinc-300">
            Silakan login menggunakan akun Koordinator Divisi yang telah
            diberikan akses acara oleh Leader.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <form
            onSubmit={handleCreate}
            className="lg:col-span-5 bg-zinc-900 rounded-3xl border border-zinc-800 p-6 shadow-md space-y-4"
          >
            <h2 className="text-base font-extrabold text-white">
              + Tambah Event / Acara Baru
            </h2>
            <div>
              <label className="block text-xs font-bold text-zinc-300 mb-1">
                Nama Acara (Contoh: Ibadah Raya) *
              </label>
              <input
                type="text"
                required
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                placeholder="Contoh: Ibadah Raya Persekutuan Kampus"
                className={inputClass}
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-zinc-300 mb-1">
                  Tanggal Acara *
                </label>
                <input
                  type="date"
                  required
                  value={form.eventDate}
                  onChange={(e) =>
                    setForm({ ...form, eventDate: e.target.value })
                  }
                  className={inputClass}
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-zinc-300 mb-1">
                  Waktu *
                </label>
                <input
                  type="text"
                  required
                  value={form.eventTime}
                  onChange={(e) =>
                    setForm({ ...form, eventTime: e.target.value })
                  }
                  placeholder="17:00 - 19:30 WIB"
                  className={inputClass}
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-bold text-zinc-300 mb-1">
                Tempat / Lokasi *
              </label>
              <input
                type="text"
                required
                value={form.location}
                onChange={(e) => setForm({ ...form, location: e.target.value })}
                placeholder="Aula Student Center / Gedung Ibadah..."
                className={inputClass}
              />
            </div>
            <div className="p-3.5 rounded-2xl bg-zinc-950 border border-zinc-800 space-y-2.5">
              <label className="block text-xs font-bold text-zinc-300">
                Poster Acara *
              </label>
              <select
                value={form.posterTheme}
                onChange={(e) =>
                  setForm({ ...form, posterTheme: e.target.value })
                }
                className={inputClass}
              >
                {POSTER_THEMES.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.label}
                  </option>
                ))}
              </select>
              <div className="flex gap-2">
                <label className="px-3 py-2 rounded-xl bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 text-xs font-bold text-zinc-200 cursor-pointer inline-flex items-center gap-1.5 shrink-0">
                  <Upload className="w-3.5 h-3.5 text-indigo-400" />
                  <span>Upload Poster</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => handlePosterFile(e, false)}
                    className="hidden"
                  />
                </label>
                <input
                  type="text"
                  value={form.posterUrl}
                  onChange={(e) =>
                    setForm({ ...form, posterUrl: e.target.value })
                  }
                  placeholder="Atau URL gambar poster..."
                  className={inputClass}
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-bold text-zinc-300 mb-1">
                Deskripsi Acara
              </label>
              <textarea
                rows={2}
                value={form.description}
                onChange={(e) =>
                  setForm({ ...form, description: e.target.value })
                }
                className={inputClass}
              />
            </div>
            <button
              type="submit"
              className="w-full py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-extrabold text-xs transition-colors"
            >
              Simpan & Publikasikan Acara
            </button>
          </form>

          <div className="lg:col-span-7 space-y-4">
            {allEvents.length === 0 ? (
              <div className="p-6 rounded-3xl bg-zinc-900 border border-zinc-800 text-center text-xs text-zinc-500">
                Belum ada acara yang terdaftar.
              </div>
            ) : (
              allEvents.map((ev) => (
                <div
                  key={ev.id}
                  className="bg-zinc-900 rounded-3xl border border-zinc-800 overflow-hidden shadow-md grid grid-cols-1 sm:grid-cols-12"
                >
                  <div className="sm:col-span-5 bg-zinc-950 relative min-h-[160px]">
                    <img
                      src={ev.posterUrl}
                      alt={ev.title}
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute top-2.5 left-2.5">
                      <EventStatusBadge event={ev} />
                    </div>
                  </div>
                  <div className="sm:col-span-7 p-4 flex flex-col justify-between gap-2 text-xs">
                    <div className="space-y-1">
                      <h3 className="text-sm font-extrabold text-white">
                        {ev.title}
                      </h3>
                      <p className="text-zinc-300 font-semibold">
                        📅 {formatDateID(ev.eventDate)} • ⏰ {ev.eventTime}
                      </p>
                      <p className="text-zinc-400">📍 {ev.location}</p>
                    </div>

                    <div className="p-3 rounded-2xl bg-zinc-950 border border-zinc-800 space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] font-extrabold text-amber-400 flex items-center gap-1">
                          <Music className="w-3.5 h-3.5" />
                          Jadwal Pelayan ({ev.serviceRoster?.length || 0})
                        </span>
                        <span className="text-[11px] text-emerald-400 font-bold">
                          Presensi: {ev.attendances?.length || 0} Orang
                        </span>
                      </div>

                      {ev.serviceRoster?.length > 0 && (
                        <div className="flex flex-wrap gap-1.5">
                          {ev.serviceRoster.map((srv) => (
                            <span
                              key={srv.id}
                              className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-lg bg-zinc-900 border border-zinc-700 text-[11px]"
                            >
                              <strong className="text-indigo-300">
                                {srv.roleName}:
                              </strong>
                              <span className="text-zinc-200">
                                {srv.memberName}
                              </span>
                              <button
                                type="button"
                                onClick={() =>
                                  manager.removeEventServant(
                                    currentUser.id,
                                    ev.id,
                                    srv.id
                                  )
                                }
                                className="text-rose-400 hover:text-rose-300"
                              >
                                <X className="w-3 h-3" />
                              </button>
                            </span>
                          ))}
                        </div>
                      )}

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-1.5 pt-1">
                        <select
                          value={
                            rosterForms[ev.id]?.roleName ||
                            MINISTRY_SERVICE_ROLES[0]
                          }
                          onChange={(e) =>
                            setRosterForms({
                              ...rosterForms,
                              [ev.id]: {
                                ...(rosterForms[ev.id] || {}),
                                roleName: e.target.value,
                                memberId:
                                  rosterForms[ev.id]?.memberId ||
                                  approvedMembers[0]?.id
                              }
                            })
                          }
                          className="px-2.5 py-1.5 rounded-lg bg-zinc-900 border border-zinc-700 text-[11px] text-zinc-100"
                        >
                          {MINISTRY_SERVICE_ROLES.map((r) => (
                            <option key={r} value={r}>
                              {r}
                            </option>
                          ))}
                        </select>
                        <select
                          value={
                            rosterForms[ev.id]?.memberId ||
                            approvedMembers[0]?.id ||
                            ''
                          }
                          onChange={(e) =>
                            setRosterForms({
                              ...rosterForms,
                              [ev.id]: {
                                ...(rosterForms[ev.id] || {}),
                                roleName:
                                  rosterForms[ev.id]?.roleName ||
                                  MINISTRY_SERVICE_ROLES[0],
                                memberId: e.target.value
                              }
                            })
                          }
                          className="px-2.5 py-1.5 rounded-lg bg-zinc-900 border border-zinc-700 text-[11px] text-zinc-100"
                        >
                          {approvedMembers.map((m) => (
                            <option key={m.id} value={m.id}>
                              {m.fullName}
                            </option>
                          ))}
                        </select>
                        <button
                          type="button"
                          onClick={() => {
                            const roleName =
                              rosterForms[ev.id]?.roleName ||
                              MINISTRY_SERVICE_ROLES[0];
                            const memberId =
                              rosterForms[ev.id]?.memberId ||
                              approvedMembers[0]?.id;
                            if (!memberId) return;
                            const res = manager.assignEventServant(
                              currentUser.id,
                              ev.id,
                              { roleName, memberId }
                            );
                            onAccessChanged(res);
                          }}
                          className="px-3 py-1.5 rounded-lg bg-amber-400 hover:bg-amber-300 text-zinc-950 font-extrabold text-[11px]"
                        >
                          + Tugaskan Pelayan
                        </button>
                      </div>
                    </div>

                    <div className="flex items-center justify-between pt-2 border-t border-zinc-800">
                      <span className="text-zinc-500">
                        {ev.comments.length} komentar
                      </span>
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            setEditingEvent({
                              id: ev.id,
                              title: ev.title,
                              eventDate: ev.eventDate,
                              eventTime: ev.eventTime,
                              location: ev.location,
                              posterTheme: ev.posterTheme,
                              posterUrl: ev.posterUrl.startsWith(
                                'data:image/svg+xml'
                              )
                                ? ''
                                : ev.posterUrl,
                              description: ev.description
                            })
                          }
                          className="px-3 py-1.5 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-200 font-bold"
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            const removed = manager.deleteEvent(
                              currentUser.id,
                              ev.id
                            );
                            onEventDeleted(removed);
                          }}
                          className="px-3 py-1.5 rounded-xl bg-rose-500/15 hover:bg-rose-500/25 text-rose-300 border border-rose-500/30 font-bold"
                        >
                          Hapus
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {editingEvent && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
          <form
            onSubmit={handleUpdate}
            className="bg-zinc-900 border border-zinc-700 rounded-3xl max-w-md w-full p-6 space-y-3 shadow-2xl"
          >
            <h3 className="text-base font-extrabold text-white">Edit Acara</h3>
            <input
              type="text"
              required
              value={editingEvent.title}
              onChange={(e) =>
                setEditingEvent({ ...editingEvent, title: e.target.value })
              }
              className={inputClass}
            />
            <div className="grid grid-cols-2 gap-2">
              <input
                type="date"
                required
                value={editingEvent.eventDate}
                onChange={(e) =>
                  setEditingEvent({
                    ...editingEvent,
                    eventDate: e.target.value
                  })
                }
                className={inputClass}
              />
              <input
                type="text"
                required
                value={editingEvent.eventTime}
                onChange={(e) =>
                  setEditingEvent({
                    ...editingEvent,
                    eventTime: e.target.value
                  })
                }
                className={inputClass}
              />
            </div>
            <input
              type="text"
              required
              value={editingEvent.location}
              onChange={(e) =>
                setEditingEvent({ ...editingEvent, location: e.target.value })
              }
              className={inputClass}
            />
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setEditingEvent(null)}
                className="px-4 py-2 rounded-xl bg-zinc-800 text-zinc-300 text-xs font-bold"
              >
                Batal
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold"
              >
                Simpan Perubahan
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

function DiscipleshipReportView({ manager, currentUser, onReportCreated }) {
  const approvedMembers = manager.getApprovedMembers();
  const directMentees = currentUser.getDirectMentees(approvedMembers);
  const isDiscipler = directMentees.length > 0;
  const myRelatedReports = manager.getReportsRelatedToMember(currentUser.id);
  const allDisciplers = approvedMembers.filter((m) =>
    m.isDiscipler(approvedMembers)
  );

  const handleExportReportsCsv = () => {
    const headers = [
      'ID Laporan',
      'Tanggal Pertemuan',
      'Nama Pemurid',
      'No Reg Pemurid',
      'Kategori Materi',
      'Bab Buku - Judul',
      'Anak Murid Hadir',
      'Catatan'
    ];
    const rows = manager.discipleshipReports.map((r) => [
      r.id,
      r.meetingDate,
      r.disciplerName,
      r.disciplerRegNumber,
      r.materialCategory,
      r.bookChapterTitle,
      r.attendeeIds
        .map((id) => manager.getMemberById(id)?.fullName || id)
        .join('; '),
      r.notes
    ]);
    downloadCsvFile(
      `rekap-laporan-pemuridan-${getOffsetDateISO(0)}.csv`,
      headers,
      rows
    );
  };

  const [form, setForm] = useState({
    meetingDate: getOffsetDateISO(0),
    materialCategory: 'BDK-1',
    bookChapterTitle: '',
    attendeeIds: directMentees.map((m) => m.id),
    notes: ''
  });
  const [errorMsg, setErrorMsg] = useState('');

  const inputClass =
    'w-full px-3.5 py-2.5 rounded-xl bg-zinc-950 border border-zinc-700 text-zinc-100 placeholder-zinc-500 text-xs focus:outline-none focus:border-indigo-500';

  const toggleAttendee = (id) => {
    setForm((prev) => ({
      ...prev,
      attendeeIds: prev.attendeeIds.includes(id)
        ? prev.attendeeIds.filter((item) => item !== id)
        : [...prev.attendeeIds, id]
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setErrorMsg('');
    try {
      const created = manager.createDiscipleshipReport(currentUser.id, form);
      setForm({
        ...form,
        bookChapterTitle: '',
        notes: ''
      });
      onReportCreated(created);
    } catch (err) {
      setErrorMsg(err.message);
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-zinc-900 rounded-3xl p-6 border border-zinc-800 text-white flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-extrabold uppercase tracking-wider text-emerald-400">
            Modul Pemuridan (Discipleship Reporting & Health Tracker)
          </span>
          <h1 className="text-2xl font-extrabold mt-1">
            Laporan Pertemuan Pemuridan & Kehadiran Anak Murid
          </h1>
          <p className="text-xs text-zinc-400 mt-1">
            Setiap Pemurid dapat melaporkan pertemuan pemuridan (Tanggal, Opsi
            Materi BDK-1 s/d PK-3 atau Lain-lain, Bab buku - Judul, serta Ceklis
            Anak Murid yang hadir).
          </p>
        </div>
        {currentUser.canValidate() && (
          <button
            type="button"
            onClick={handleExportReportsCsv}
            className="px-4 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-zinc-950 text-xs font-extrabold inline-flex items-center gap-1.5 shrink-0"
          >
            <Download className="w-4 h-4" />
            Export Excel/CSV Rekap Pemuridan
          </button>
        )}
      </div>

      {/* Monitoring Keaktifan Kelompok Pemuridan — Khusus Leader & Sekretaris */}
      {currentUser.canValidate() && allDisciplers.length > 0 && (
        <div className="bg-zinc-900 rounded-3xl border border-zinc-800 p-6 space-y-3">
          <h2 className="text-sm font-extrabold text-white flex items-center gap-2">
            <Activity className="w-4 h-4 text-emerald-400" />
            Indikator Keaktifan Kelompok Pemuridan (Discipleship Health Alert)
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {allDisciplers.map((d) => {
              const health = d.getDiscipleshipHealthStatus(
                approvedMembers,
                manager.discipleshipReports
              );
              const mentees = d.getDirectMentees(approvedMembers);
              return (
                <div
                  key={d.id}
                  className="p-3.5 rounded-2xl bg-zinc-950 border border-zinc-800 flex items-center justify-between gap-2 text-xs"
                >
                  <div>
                    <p className="font-extrabold text-white">{d.fullName}</p>
                    <span className="text-[11px] text-zinc-400">
                      {mentees.length} Anak Murid • {health.label}
                    </span>
                  </div>
                  <span
                    className={`px-2.5 py-1 rounded-full text-[10px] font-black ${health.level === 'GREEN'
                        ? 'bg-emerald-500 text-zinc-950'
                        : health.level === 'YELLOW'
                          ? 'bg-amber-400 text-zinc-950'
                          : 'bg-rose-500 text-white'
                      }`}
                  >
                    {health.level === 'GREEN'
                      ? 'AKTIF'
                      : health.level === 'YELLOW'
                        ? 'WARNING'
                        : 'PASIF'}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {errorMsg && (
        <div className="p-4 rounded-2xl bg-rose-500/15 border border-rose-500/30 text-rose-300 text-xs font-bold">
          {errorMsg}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-5 bg-zinc-900 rounded-3xl border border-zinc-800 p-6 shadow-md">
          {!isDiscipler ? (
            <div className="space-y-3 text-xs text-zinc-400">
              <p className="font-extrabold text-white text-sm">
                Anda Saat Ini Berstatus Murid (Belum Memiliki Anak Murid Binaan)
              </p>
              <p>
                Formulir pembuatan laporan pertemuan khusus bagi anggota yang
                memuridkan (Pemurid). Anda tetap dapat melihat seluruh riwayat
                pertemuan pemuridan yang melibatkan Anda di sebelah kanan.
              </p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <h2 className="text-base font-extrabold text-white">
                + Buat Laporan Pertemuan Pemuridan
              </h2>

              <div>
                <label className="block text-xs font-bold text-zinc-300 mb-1">
                  1. Tanggal Pertemuan Pemuridan *
                </label>
                <input
                  type="date"
                  required
                  value={form.meetingDate}
                  onChange={(e) =>
                    setForm({ ...form, meetingDate: e.target.value })
                  }
                  className={inputClass}
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-zinc-300 mb-1.5">
                  2. Pilih Materi Pemuridan *
                </label>
                <div className="grid grid-cols-4 gap-1.5">
                  {DISCIPLESHIP_BOOK_OPTIONS.map((opt) => (
                    <button
                      key={opt}
                      type="button"
                      onClick={() =>
                        setForm({ ...form, materialCategory: opt })
                      }
                      className={`py-2 px-2 rounded-xl text-xs font-extrabold border transition-colors ${form.materialCategory === opt
                          ? 'bg-indigo-600 text-white border-indigo-500'
                          : 'bg-zinc-950 text-zinc-300 border-zinc-800 hover:bg-zinc-800'
                        }`}
                    >
                      {opt}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-zinc-300 mb-1">
                  3. Bab buku - Judul ({form.materialCategory}) *
                </label>
                <input
                  type="text"
                  required
                  value={form.bookChapterTitle}
                  onChange={(e) =>
                    setForm({ ...form, bookChapterTitle: e.target.value })
                  }
                  placeholder={
                    form.materialCategory === 'Lain-lain'
                      ? 'Isi Bab buku - Judul materi di luar opsi buku...'
                      : `Contoh: Bab 1 - Dasar Pertumbuhan Rohani (${form.materialCategory})`
                  }
                  className={inputClass}
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-zinc-300 mb-1.5">
                  4. Ceklis Anak Murid yang Hadir ({form.attendeeIds.length}{' '}
                  terpilih) *
                </label>
                <div className="space-y-2">
                  {directMentees.map((mentee) => {
                    const checked = form.attendeeIds.includes(mentee.id);
                    return (
                      <label
                        key={mentee.id}
                        onClick={() => toggleAttendee(mentee.id)}
                        className={`p-3 rounded-2xl border flex items-center justify-between cursor-pointer text-xs transition-colors ${checked
                            ? 'bg-emerald-950/40 border-emerald-500/50 text-emerald-200 font-bold'
                            : 'bg-zinc-950 border-zinc-800 text-zinc-400'
                          }`}
                      >
                        <div>
                          <p className="text-zinc-100">{mentee.fullName}</p>
                          <span className="text-[10px] text-zinc-500">
                            {mentee.campus} • {mentee.registrationNumber}
                          </span>
                        </div>
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => { }}
                          className="w-4 h-4 accent-emerald-500"
                        />
                      </label>
                    );
                  })}
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-zinc-300 mb-1">
                  Catatan Pokok Doa / Evaluasi (Opsional)
                </label>
                <textarea
                  rows={2}
                  value={form.notes}
                  onChange={(e) => setForm({ ...form, notes: e.target.value })}
                  className={inputClass}
                />
              </div>

              <button
                type="submit"
                className="w-full py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-extrabold text-xs transition-colors"
              >
                Simpan Laporan Pertemuan Pemuridan
              </button>
            </form>
          )}
        </div>

        <div className="lg:col-span-7 bg-zinc-900 rounded-3xl border border-zinc-800 p-6 shadow-md space-y-4">
          <h2 className="text-base font-extrabold text-white">
            Riwayat Pertemuan Berkaitan dengan {currentUser.fullName} (
            {myRelatedReports.length})
          </h2>
          {myRelatedReports.length === 0 ? (
            <p className="text-xs text-zinc-500">
              Belum ada laporan pertemuan pemuridan.
            </p>
          ) : (
            <div className="space-y-3">
              {myRelatedReports.map((rep) => {
                const attendeeNames = rep.attendeeIds
                  .map((id) => manager.getMemberById(id)?.fullName)
                  .filter(Boolean);
                return (
                  <div
                    key={rep.id}
                    className="p-4 rounded-2xl border border-zinc-800 bg-zinc-950 space-y-1.5 text-xs"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-extrabold text-indigo-400">
                        {rep.getFormattedMaterialLabel()}
                      </span>
                      <span className="font-bold text-zinc-400">
                        {formatDateID(rep.meetingDate)}
                      </span>
                    </div>
                    <p className="text-zinc-300">
                      <strong className="text-zinc-400">Pemurid:</strong>{' '}
                      {rep.disciplerName} •{' '}
                      <strong className="text-zinc-400">Hadir:</strong>{' '}
                      {attendeeNames.join(', ')}
                    </p>
                    {rep.notes && (
                      <p className="text-zinc-400 italic">{rep.notes}</p>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function DiscipleshipTreeView({ manager, currentUser }) {
  const treeData = manager.getPersonalDiscipleshipTree(currentUser.id);
  if (!treeData) return null;

  const renderDownlineNode = (node) => (
    <div
      key={node.member.id}
      className="pl-4 border-l-2 border-emerald-500/40 space-y-2 mt-2"
    >
      <div className="p-3.5 rounded-2xl bg-zinc-950 border border-zinc-800 shadow-sm flex flex-wrap items-center justify-between gap-2">
        <div>
          <span className="text-[10px] font-extrabold uppercase text-emerald-400">
            Generasi {node.generation} (Anak Murid)
          </span>
          <h4 className="text-sm font-extrabold text-white">
            {node.member.fullName}
          </h4>
          <p className="text-xs text-zinc-400">
            {node.member.campus} ({node.member.batch}) •{' '}
            {node.member.registrationNumber}
          </p>
        </div>
        <CommitteeRoleBadge member={node.member} />
      </div>
      {node.children.length > 0 && (
        <div className="space-y-2">
          {node.children.map((child) => renderDownlineNode(child))}
        </div>
      )}
    </div>
  );

  return (
    <div className="space-y-6">
      <div className="bg-zinc-900 rounded-3xl p-6 border border-zinc-800 text-white">
        <span className="text-xs font-extrabold uppercase tracking-wider text-emerald-400">
          Privasi Pohon Pemuridan Personal
        </span>
        <h1 className="text-2xl font-extrabold mt-1">
          Pohon Pemuridan Pribadi: {currentUser.fullName}
        </h1>
        <p className="text-xs text-zinc-400 mt-1">
          Sesuai kebijakan privasi pemuridan, halaman ini hanya menampilkan
          garis pembimbing di atas Anda (Upline) dan cabang anak murid binaan di
          bawah Anda (Downline).
        </p>
      </div>

      <div className="bg-zinc-900 rounded-3xl border border-zinc-800 p-6 space-y-3">
        <h2 className="text-xs font-extrabold uppercase tracking-wider text-indigo-400">
          1. Garis Pembimbing Rohani di Atas Anda (Upline)
        </h2>
        <div className="flex flex-wrap items-center gap-3">
          {treeData.upline.map((up) => (
            <div
              key={up.id}
              className="p-3.5 rounded-2xl bg-zinc-950 border border-indigo-500/30 text-xs"
            >
              <span className="text-[10px] font-bold text-indigo-400 block">
                {up.roleLabel}
              </span>
              <p className="font-extrabold text-white mt-0.5">{up.fullName}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="bg-gradient-to-r from-emerald-950 via-teal-950 to-zinc-900 rounded-3xl p-6 border border-emerald-500/40 text-white shadow-lg">
        <span className="text-[10px] font-extrabold uppercase tracking-wider text-emerald-400">
          2. Posisi Anda Saat Ini (Titik Pusat)
        </span>
        <h3 className="text-xl font-extrabold mt-1">{currentUser.fullName}</h3>
        <p className="text-xs text-emerald-200/80 mt-0.5">
          {currentUser.registrationNumber} • {currentUser.campus} (Angkatan{' '}
          {currentUser.batch})
        </p>
      </div>

      <div className="bg-zinc-900 rounded-3xl border border-zinc-800 p-6 space-y-3">
        <h2 className="text-xs font-extrabold uppercase tracking-wider text-emerald-400">
          3. Cabang Anak Murid Binaan di Bawah Anda (Downline)
        </h2>
        {treeData.downline.length === 0 ? (
          <p className="text-xs text-zinc-500">
            Saat ini Anda belum memiliki cabang anak murid di bawah Anda.
          </p>
        ) : (
          <div className="space-y-3">
            {treeData.downline.map((node) => renderDownlineNode(node))}
          </div>
        )}
      </div>
    </div>
  );
}

function SelfProfileAndMentorView({
  manager,
  currentUser,
  onProfileSaved,
  onMentorRequested
}) {
  const approvedMembers = manager
    .getApprovedMembers()
    .filter((m) => m.id !== currentUser.id);
  const [form, setForm] = useState({
    fullName: currentUser.fullName,
    gender: currentUser.gender,
    campus: currentUser.campus,
    batch: currentUser.batch,
    academicStatus:
      currentUser.academicStatus || ACADEMIC_STATUS.MAHASISWA_AKTIF,
    birthDate: currentUser.birthDate,
    address: currentUser.address,
    email: currentUser.email,
    password: ''
  });

  const [mentorReq, setMentorReq] = useState({
    requestedMentorId: approvedMembers[0]?.id || 'EXTERNAL',
    requestedExternalMentorName: '',
    reason: ''
  });

  const inputClass =
    'w-full px-3.5 py-2.5 rounded-xl bg-zinc-950 border border-zinc-700 text-zinc-100 placeholder-zinc-500 text-xs focus:outline-none focus:border-indigo-500';

  const handleSaveProfile = (e) => {
    e.preventDefault();
    const updated = manager.updateOwnProfile(currentUser.id, form);
    onProfileSaved(updated);
  };

  const handleRequestMentor = (e) => {
    e.preventDefault();
    const req = manager.submitMentorChangeRequest(currentUser.id, mentorReq);
    setMentorReq({ ...mentorReq, reason: '' });
    onMentorRequested(req);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      <form
        onSubmit={handleSaveProfile}
        className="lg:col-span-7 bg-zinc-900 rounded-3xl border border-zinc-800 p-6 shadow-md space-y-4"
      >
        <h2 className="text-base font-extrabold text-white">
          Ubah Data Pribadi Mandiri (Kecuali Pembimbing)
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
          <div>
            <label className="font-bold text-zinc-300 block mb-1">
              Nama Lengkap
            </label>
            <input
              type="text"
              required
              value={form.fullName}
              onChange={(e) => setForm({ ...form, fullName: e.target.value })}
              className={inputClass}
            />
          </div>
          <div>
            <label className="font-bold text-zinc-300 block mb-1">
              Jenis Kelamin
            </label>
            <select
              value={form.gender}
              onChange={(e) => setForm({ ...form, gender: e.target.value })}
              className={inputClass}
            >
              <option value="Laki-laki">Laki-laki</option>
              <option value="Perempuan">Perempuan</option>
            </select>
          </div>
          <div>
            <label className="font-bold text-zinc-300 block mb-1">Kampus</label>
            <input
              type="text"
              required
              value={form.campus}
              onChange={(e) => setForm({ ...form, campus: e.target.value })}
              className={inputClass}
            />
          </div>
          <div>
            <label className="font-bold text-zinc-300 block mb-1">
              Angkatan
            </label>
            <input
              type="text"
              required
              value={form.batch}
              onChange={(e) => setForm({ ...form, batch: e.target.value })}
              className={inputClass}
            />
          </div>
          <div>
            <label className="font-bold text-zinc-300 block mb-1">
              Status Akademik (Mahasiswa / Alumni)
            </label>
            <select
              value={form.academicStatus}
              onChange={(e) =>
                setForm({ ...form, academicStatus: e.target.value })
              }
              className={inputClass}
            >
              <option value={ACADEMIC_STATUS.MAHASISWA_AKTIF}>
                Mahasiswa Aktif
              </option>
              <option value={ACADEMIC_STATUS.ALUMNI}>Alumni</option>
            </select>
          </div>
          <div>
            <label className="font-bold text-zinc-300 block mb-1">
              Tanggal Lahir
            </label>
            <input
              type="date"
              required
              value={form.birthDate}
              onChange={(e) => setForm({ ...form, birthDate: e.target.value })}
              className={inputClass}
            />
          </div>
          <div>
            <label className="font-bold text-zinc-300 block mb-1">Email</label>
            <input
              type="email"
              required
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className={inputClass}
            />
          </div>
        </div>
        <div className="text-xs">
          <label className="font-bold text-zinc-300 block mb-1">Alamat</label>
          <input
            type="text"
            required
            value={form.address}
            onChange={(e) => setForm({ ...form, address: e.target.value })}
            className={inputClass}
          />
        </div>
        <div className="text-xs">
          <label className="font-bold text-zinc-300 block mb-1">
            Password Baru (Kosongkan jika tidak diubah)
          </label>
          <input
            type="password"
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
            placeholder="Masukkan password baru..."
            className={inputClass}
          />
        </div>
        <button
          type="submit"
          className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-extrabold transition-colors"
        >
          Simpan Perubahan Biodata
        </button>
      </form>

      <form
        onSubmit={handleRequestMentor}
        className="lg:col-span-5 bg-zinc-900 rounded-3xl border border-zinc-800 p-6 shadow-md space-y-4 text-xs"
      >
        <div className="p-3.5 rounded-2xl bg-amber-500/10 border border-amber-500/30">
          <span className="font-bold text-amber-300 block">
            Pembimbing Saat Ini (Terkunci):
          </span>
          <p className="text-sm font-extrabold text-white mt-0.5">
            {currentUser.getMentorDisplayName(manager.getAllMembers())}
          </p>
        </div>
        <h3 className="text-sm font-extrabold text-white">
          Ajukan Perubahan Pembimbing (Validasi Leader / Sekretaris)
        </h3>
        <div>
          <label className="font-bold text-zinc-300 block mb-1">
            Pilih Pembimbing Baru
          </label>
          <select
            value={mentorReq.requestedMentorId}
            onChange={(e) =>
              setMentorReq({ ...mentorReq, requestedMentorId: e.target.value })
            }
            className={inputClass}
          >
            {approvedMembers.map((m) => (
              <option key={m.id} value={m.id}>
                {m.fullName} ({m.campus})
              </option>
            ))}
            <option value="EXTERNAL">
              Lain-lain (Pembimbing Luar Persekutuan)
            </option>
          </select>
        </div>
        {mentorReq.requestedMentorId === 'EXTERNAL' && (
          <input
            type="text"
            required
            value={mentorReq.requestedExternalMentorName}
            onChange={(e) =>
              setMentorReq({
                ...mentorReq,
                requestedExternalMentorName: e.target.value
              })
            }
            placeholder="Nama pembimbing dari luar..."
            className={inputClass}
          />
        )}
        <div>
          <label className="font-bold text-zinc-300 block mb-1">
            Alasan Pengajuan
          </label>
          <textarea
            rows={2}
            required
            value={mentorReq.reason}
            onChange={(e) =>
              setMentorReq({ ...mentorReq, reason: e.target.value })
            }
            placeholder="Jelaskan alasan perubahan pembimbing..."
            className={inputClass}
          />
        </div>
        <button
          type="submit"
          className="w-full py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-zinc-950 font-extrabold transition-colors"
        >
          Kirim Pengajuan ke Leader / Sekretaris
        </button>
      </form>
    </div>
  );
}

function MemberDirectoryView({
  manager,
  currentUser,
  onNotificationResult,
  onToast
}) {
  const approvedMembers = manager.getApprovedMembers();
  const divisions = manager.getAllDivisions();
  const [search, setSearch] = useState('');
  const [selectedMemberId, setSelectedMemberId] = useState(
    approvedMembers[0]?.id || null
  );
  const [confirmDeleteMember, setConfirmDeleteMember] = useState(null);

  const selectedMember =
    approvedMembers.find((m) => m.id === selectedMemberId) ||
    approvedMembers[0] ||
    null;

  const [directMentorId, setDirectMentorId] = useState(
    selectedMember?.mentorId || 'EXTERNAL'
  );
  const [directExtMentor, setDirectExtMentor] = useState(
    selectedMember?.externalMentorName || ''
  );

  useEffect(() => {
    if (selectedMember) {
      setDirectMentorId(selectedMember.mentorId || 'EXTERNAL');
      setDirectExtMentor(selectedMember.externalMentorName || '');
    }
  }, [selectedMemberId, selectedMember]);

  const filtered = approvedMembers.filter((m) => {
    const q = search.toLowerCase();
    return (
      m.fullName.toLowerCase().includes(q) ||
      m.campus.toLowerCase().includes(q) ||
      (m.registrationNumber || '').toLowerCase().includes(q)
    );
  });

  const inputClass =
    'w-full px-3.5 py-2 rounded-xl bg-zinc-950 border border-zinc-700 text-zinc-100 placeholder-zinc-500 text-xs focus:outline-none focus:border-indigo-500';

  const handleConfirmDelete = () => {
    if (!confirmDeleteMember) return;
    try {
      const deleted = manager.deleteMember(
        currentUser.id,
        confirmDeleteMember.id
      );
      setConfirmDeleteMember(null);
      const remaining = manager.getApprovedMembers();
      setSelectedMemberId(remaining[0]?.id || null);
      onToast(
        `Data anggota ${deleted.fullName} (${deleted.registrationNumber}) berhasil dihapus.`
      );
    } catch (err) {
      setConfirmDeleteMember(null);
      onToast(err.message);
    }
  };

  const handleExportMembersCsv = () => {
    const headers = [
      'No Registrasi',
      'Nama Lengkap',
      'Username',
      'Email',
      'Jenis Kelamin',
      'Kampus',
      'Angkatan',
      'Status Akademik',
      'Tanggal Lahir',
      'Alamat',
      'Jabatan Pengurus',
      'Divisi',
      'Pembimbing'
    ];
    const rows = approvedMembers.map((m) => [
      m.registrationNumber || '',
      m.fullName,
      m.username,
      m.email,
      m.gender,
      m.campus,
      m.batch,
      m.academicStatus || ACADEMIC_STATUS.MAHASISWA_AKTIF,
      m.birthDate,
      m.address,
      m.getRoleBadgeInfo().label,
      m.divisionName || '-',
      m.getMentorDisplayName(approvedMembers)
    ]);
    downloadCsvFile(
      `data-anggota-yehezkielhub-${getOffsetDateISO(0)}.csv`,
      headers,
      rows
    );
    onToast('Data anggota berhasil di-export ke file CSV/Excel!');
  };

  return (
    <div className="space-y-6">
      <div className="bg-zinc-900 rounded-3xl p-6 border border-zinc-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-extrabold uppercase tracking-wider text-indigo-400">
            Direktori Anggota & Struktur Kepengurusan
          </span>
          <h1 className="text-2xl font-extrabold text-white mt-1">
            Data Anggota, Status Pemurid & Hak Akses Pengurus (
            {approvedMembers.length})
          </h1>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {currentUser.canValidate() && (
            <button
              type="button"
              onClick={handleExportMembersCsv}
              className="px-3.5 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-zinc-950 text-xs font-extrabold inline-flex items-center gap-1.5"
            >
              <Download className="w-4 h-4" />
              Export CSV / Excel
            </button>
          )}
          <div className="relative w-full sm:w-64">
            <Search className="w-4 h-4 text-zinc-500 absolute left-3.5 top-2.5" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari nama, kampus, no reg..."
              className="w-full pl-9 pr-4 py-2 rounded-xl bg-zinc-950 border border-zinc-700 text-xs text-zinc-100 placeholder-zinc-500 focus:outline-none focus:border-indigo-500"
            />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          {filtered.map((m) => {
            const isSelected = selectedMember?.id === m.id;
            return (
              <div
                key={m.id}
                onClick={() => setSelectedMemberId(m.id)}
                className={`p-4 rounded-2xl border cursor-pointer transition-all space-y-2.5 ${isSelected
                    ? 'bg-zinc-900 border-indigo-500 shadow-lg shadow-indigo-500/10'
                    : 'bg-zinc-900/70 border-zinc-800 hover:border-zinc-700'
                  }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="font-mono text-[10px] text-amber-400 font-bold">
                      {m.registrationNumber}
                    </span>
                    <h3 className="text-sm font-extrabold text-white">
                      {m.fullName}
                    </h3>
                    <p className="text-[11px] text-zinc-400">
                      {m.campus} • Angkatan {m.batch}
                    </p>
                  </div>
                  {currentUser.isLeader() && !m.isLeader() && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setConfirmDeleteMember(m);
                      }}
                      title={`Hapus anggota ${m.fullName}`}
                      className="p-1.5 rounded-xl bg-rose-500/15 hover:bg-rose-600 text-rose-300 hover:text-white border border-rose-500/30 transition-colors"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
                <div className="flex flex-wrap gap-1.5">
                  <CommitteeRoleBadge member={m} />
                  <DiscipleshipBadges
                    member={m}
                    allMembers={approvedMembers}
                  />
                </div>
                <p className="text-[11px] text-zinc-400 pt-1 border-t border-zinc-800/80">
                  Pembimbing:{' '}
                  <strong className="text-zinc-200">
                    {m.getMentorDisplayName(approvedMembers)}
                  </strong>
                </p>
              </div>
            );
          })}
        </div>

        {selectedMember && (
          <div className="lg:col-span-5 bg-zinc-900 rounded-3xl border border-zinc-800 p-6 space-y-5 text-xs sticky top-6">
            <div className="border-b border-zinc-800 pb-4 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-xs text-amber-400 font-bold">
                  {selectedMember.registrationNumber}
                </span>
                {currentUser.isLeader() && !selectedMember.isLeader() && (
                  <button
                    type="button"
                    onClick={() => setConfirmDeleteMember(selectedMember)}
                    className="px-3 py-1.5 rounded-xl bg-rose-500/15 hover:bg-rose-600 text-rose-300 hover:text-white border border-rose-500/30 font-extrabold inline-flex items-center gap-1.5 transition-colors"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Hapus Anggota</span>
                  </button>
                )}
              </div>
              <h2 className="text-lg font-extrabold text-white">
                {selectedMember.fullName}
              </h2>
              <div className="flex flex-wrap gap-1.5">
                <CommitteeRoleBadge member={selectedMember} />
                <AcademicStatusBadge member={selectedMember} />
                <DiscipleshipBadges
                  member={selectedMember}
                  allMembers={approvedMembers}
                />
              </div>
              <div className="text-zinc-400 space-y-1 pt-2">
                <p>
                  Kampus:{' '}
                  <strong className="text-zinc-200">
                    {selectedMember.campus} ({selectedMember.batch}) •{' '}
                    {selectedMember.academicStatus ||
                      ACADEMIC_STATUS.MAHASISWA_AKTIF}
                  </strong>
                </p>
                <p>
                  Tgl Lahir:{' '}
                  <strong className="text-zinc-200">
                    {formatDateID(selectedMember.birthDate)}
                  </strong>
                </p>
                <p>
                  Alamat:{' '}
                  <strong className="text-zinc-200">
                    {selectedMember.address}
                  </strong>
                </p>
                <p>
                  Pembimbing:{' '}
                  <strong className="text-amber-300">
                    {selectedMember.getMentorDisplayName(approvedMembers)}
                  </strong>
                </p>
              </div>
            </div>

            {currentUser.isLeader() && !selectedMember.isLeader() && (
              <div className="p-4 rounded-2xl bg-zinc-950 border border-zinc-800 space-y-3">
                <h3 className="font-extrabold text-amber-400 flex items-center gap-1.5">
                  <Crown className="w-4 h-4" />
                  Otoritas Leader: Akses Sekretaris & Jabatan Divisi
                </h3>
                <div className="flex flex-wrap gap-2">
                  {selectedMember.isSecretary() ? (
                    <button
                      type="button"
                      onClick={() => {
                        const res = manager.revokeSecretaryAccess(
                          currentUser.id,
                          selectedMember.id,
                          'Dicabut oleh Leader'
                        );
                        onNotificationResult(res);
                      }}
                      className="w-full py-2 px-3 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-bold"
                    >
                      Hapus / Cabut Akses Sekretaris
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => {
                        const res = manager.grantSecretaryAccess(
                          currentUser.id,
                          selectedMember.id,
                          'Diberikan akses Sekretaris oleh Leader'
                        );
                        onNotificationResult(res);
                      }}
                      className="w-full py-2 px-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold"
                    >
                      Beri Akses Sekretaris kepada{' '}
                      {selectedMember.fullName.split(' ')[0]}
                    </button>
                  )}
                </div>

                <div className="pt-2 border-t border-zinc-800 space-y-2">
                  <label className="block font-bold text-zinc-300">
                    Tetapkan Jabatan Kepengurusan
                  </label>
                  <select
                    value={selectedMember.committeeRole}
                    onChange={(e) => {
                      manager.assignCommitteeRole(
                        currentUser.id,
                        selectedMember.id,
                        e.target.value,
                        selectedMember.divisionName || divisions[0]?.name || ''
                      );
                      onToast(`Jabatan ${selectedMember.fullName} diperbarui.`);
                    }}
                    className={inputClass}
                  >
                    <option value={COMMITTEE_ROLES.NONE}>
                      Anggota Biasa (Non-Pengurus)
                    </option>
                    <option value={COMMITTEE_ROLES.SEKRETARIS}>
                      Sekretaris
                    </option>
                    <option value={COMMITTEE_ROLES.BENDAHARA}>
                      Bendahara
                    </option>
                    <option value={COMMITTEE_ROLES.KOORD_DIVISI}>
                      Koordinator Divisi
                    </option>
                    <option value={COMMITTEE_ROLES.ANGGOTA_DIVISI}>
                      Anggota Divisi
                    </option>
                  </select>

                  {(selectedMember.committeeRole ===
                    COMMITTEE_ROLES.KOORD_DIVISI ||
                    selectedMember.committeeRole ===
                    COMMITTEE_ROLES.ANGGOTA_DIVISI) && (
                      <select
                        value={selectedMember.divisionName}
                        onChange={(e) => {
                          manager.assignCommitteeRole(
                            currentUser.id,
                            selectedMember.id,
                            selectedMember.committeeRole,
                            e.target.value
                          );
                          onToast(`Divisi ${selectedMember.fullName} diperbarui.`);
                        }}
                        className={inputClass}
                      >
                        {divisions.length === 0 ? (
                          <option value="">
                            Belum ada divisi (Buat di Manajemen Divisi)
                          </option>
                        ) : (
                          divisions.map((d) => (
                            <option key={d.id} value={d.name}>
                              Divisi {d.name}
                            </option>
                          ))
                        )}
                      </select>
                    )}
                </div>
              </div>
            )}

            {currentUser.canValidate() && (
              <div className="p-4 rounded-2xl bg-zinc-950 border border-zinc-800 space-y-3">
                <h3 className="font-extrabold text-emerald-400">
                  Ubah Pembimbing Secara Langsung (Leader / Sekretaris)
                </h3>
                <select
                  value={directMentorId}
                  onChange={(e) => setDirectMentorId(e.target.value)}
                  className={inputClass}
                >
                  {approvedMembers
                    .filter((m) => m.id !== selectedMember.id)
                    .map((m) => (
                      <option key={m.id} value={m.id}>
                        {m.fullName} ({m.campus})
                      </option>
                    ))}
                  <option value="EXTERNAL">Lain-lain (Pembimbing Luar)</option>
                </select>
                {directMentorId === 'EXTERNAL' && (
                  <input
                    type="text"
                    value={directExtMentor}
                    onChange={(e) => setDirectExtMentor(e.target.value)}
                    placeholder="Nama pembimbing dari luar..."
                    className={inputClass}
                  />
                )}
                <button
                  type="button"
                  onClick={() => {
                    const res = manager.directUpdateMemberMentor(
                      currentUser.id,
                      selectedMember.id,
                      {
                        mentorId: directMentorId,
                        externalMentorName: directExtMentor,
                        notes: 'Diperbarui langsung oleh pengurus validator'
                      }
                    );
                    onNotificationResult(res);
                  }}
                  className="w-full py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-extrabold"
                >
                  Simpan Pembimbing Baru
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      {confirmDeleteMember && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
          <div className="bg-zinc-900 border border-zinc-700 rounded-3xl max-w-md w-full p-6 space-y-4 shadow-2xl text-xs">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-2xl bg-rose-500/15 border border-rose-500/30 flex items-center justify-center text-rose-400 shrink-0">
                <Trash2 className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-extrabold text-white">
                  Konfirmasi Hapus Anggota
                </h3>
                <p className="text-zinc-400">
                  Otoritas Eksklusif Leader Persekutuan
                </p>
              </div>
            </div>
            <p className="text-zinc-300 leading-relaxed">
              Apakah Anda yakin ingin menghapus anggota{' '}
              <strong className="text-white">
                {confirmDeleteMember.fullName}
              </strong>{' '}
              ({confirmDeleteMember.registrationNumber}) dari sistem? Jika
              anggota ini membimbing murid lain, maka relasi pembimbing murid
              tersebut akan dialihkan secara aman ke Leader.
            </p>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setConfirmDeleteMember(null)}
                className="px-4 py-2 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-200 font-bold"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={handleConfirmDelete}
                className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-extrabold inline-flex items-center gap-1.5"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Ya, Hapus Permanen</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function PrayerWallView({ manager, currentUser, onToast }) {
  const visiblePrayers = manager.getVisiblePrayerRequestsForUser(
    currentUser.id
  );
  const [form, setForm] = useState({
    title: '',
    content: '',
    visibility: PRAYER_VISIBILITY.PUBLIC
  });
  const [testimonyInputs, setTestimonyInputs] = useState({});

  const inputClass =
    'w-full px-3.5 py-2.5 rounded-xl bg-zinc-950 border border-zinc-700 text-zinc-100 placeholder-zinc-500 text-xs focus:outline-none focus:border-indigo-500';

  const handleSubmit = (e) => {
    e.preventDefault();
    try {
      manager.createPrayerRequest(currentUser.id, form);
      setForm({
        title: '',
        content: '',
        visibility: PRAYER_VISIBILITY.PUBLIC
      });
      onToast('Pokok doa berhasil dibagikan ke persekutuan!');
    } catch (err) {
      onToast(err.message);
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-zinc-900 rounded-3xl p-6 border border-zinc-800 text-white">
        <span className="text-xs font-extrabold uppercase tracking-wider text-rose-400">
          Komunitas & Kepedulian Anggota
        </span>
        <h1 className="text-2xl font-extrabold mt-1">
          Dinding Pokok Doa & Kesaksian (Prayer Wall)
        </h1>
        <p className="text-xs text-zinc-400 mt-1">
          Saling menopang dalam doa. Anda dapat membagikan pokok doa untuk
          seluruh anggota atau khusus kepada Pembimbing & Leader.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-5 bg-zinc-900 rounded-3xl border border-zinc-800 p-6 space-y-4 text-xs"
        >
          <h2 className="text-base font-extrabold text-white flex items-center gap-2">
            <Heart className="w-4 h-4 text-rose-400" />
            + Bagikan Pokok Doa Baru
          </h2>
          <div>
            <label className="block font-bold text-zinc-300 mb-1">
              Judul Pokok Doa *
            </label>
            <input
              type="text"
              required
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              placeholder="Contoh: Persiapan Sidang Skripsi / Kesehatan Keluarga"
              className={inputClass}
            />
          </div>
          <div>
            <label className="block font-bold text-zinc-300 mb-1">
              Rincian Pergumulan / Pokok Doa *
            </label>
            <textarea
              rows={3}
              required
              value={form.content}
              onChange={(e) => setForm({ ...form, content: e.target.value })}
              placeholder="Tuliskan pokok doa yang ingin didoakan bersama..."
              className={inputClass}
            />
          </div>
          <div>
            <label className="block font-bold text-zinc-300 mb-1">
              Visibilitas Pokok Doa
            </label>
            <select
              value={form.visibility}
              onChange={(e) => setForm({ ...form, visibility: e.target.value })}
              className={inputClass}
            >
              <option value={PRAYER_VISIBILITY.PUBLIC}>
                Publik (Seluruh Anggota Persekutuan)
              </option>
              <option value={PRAYER_VISIBILITY.MENTOR_LEADER}>
                Khusus Pembimbing & Leader Saja
              </option>
            </select>
          </div>
          <button
            type="submit"
            className="w-full py-3 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-extrabold transition-colors"
          >
            Kirim Pokok Doa
          </button>
        </form>

        <div className="lg:col-span-7 space-y-4">
          {visiblePrayers.length === 0 ? (
            <div className="p-6 rounded-3xl bg-zinc-900 border border-zinc-800 text-center text-xs text-zinc-500">
              Belum ada pokok doa yang dibagikan.
            </div>
          ) : (
            visiblePrayers.map((p) => {
              const supported = p.supporterIds.includes(currentUser.id);
              const isOwnerOrLeader =
                p.memberId === currentUser.id || currentUser.isLeader();

              return (
                <div
                  key={p.id}
                  className={`p-5 rounded-3xl border space-y-3 text-xs ${p.isAnswered
                      ? 'bg-emerald-950/20 border-emerald-500/40'
                      : 'bg-zinc-900 border-zinc-800'
                    }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="font-extrabold text-white text-sm">
                        {p.title}
                      </span>
                      {p.visibility === PRAYER_VISIBILITY.MENTOR_LEADER && (
                        <span className="px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 text-[10px] font-bold">
                          Khusus Pembimbing & Leader
                        </span>
                      )}
                      {p.isAnswered && (
                        <span className="px-2.5 py-0.5 rounded-full bg-emerald-500 text-zinc-950 text-[10px] font-extrabold">
                          ✨ Doa Dijawab!
                        </span>
                      )}
                    </div>
                    <span className="text-[11px] text-zinc-400">
                      Oleh{' '}
                      <strong className="text-zinc-200">{p.memberName}</strong>{' '}
                      • {formatDateTimeID(p.createdAt)}
                    </span>
                  </div>

                  <p className="text-zinc-300 leading-relaxed">{p.content}</p>

                  {p.isAnswered && p.testimony && (
                    <div className="p-3.5 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-200">
                      <span className="font-extrabold text-[11px] uppercase block text-emerald-400">
                        Kesaksian Jawaban Doa:
                      </span>
                      <p className="mt-0.5">{p.testimony}</p>
                    </div>
                  )}

                  <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-zinc-800">
                    <button
                      type="button"
                      onClick={() =>
                        manager.togglePrayerSupport(currentUser.id, p.id)
                      }
                      className={`px-3.5 py-2 rounded-xl font-extrabold inline-flex items-center gap-1.5 transition-colors ${supported
                          ? 'bg-rose-600 text-white'
                          : 'bg-zinc-800 hover:bg-zinc-700 text-zinc-200'
                        }`}
                    >
                      <span>
                        🙏 Saya Ikut Mendoakan ({p.supporterIds.length})
                      </span>
                    </button>

                    {isOwnerOrLeader && !p.isAnswered && (
                      <div className="flex items-center gap-2 flex-1 sm:flex-initial justify-end">
                        <input
                          type="text"
                          value={testimonyInputs[p.id] || ''}
                          onChange={(e) =>
                            setTestimonyInputs({
                              ...testimonyInputs,
                              [p.id]: e.target.value
                            })
                          }
                          placeholder="Tulis kesaksian singkat..."
                          className="px-3 py-1.5 rounded-xl bg-zinc-950 border border-zinc-700 text-zinc-100 text-xs"
                        />
                        <button
                          type="button"
                          onClick={() => {
                            manager.markPrayerAnswered(
                              currentUser.id,
                              p.id,
                              testimonyInputs[p.id]
                            );
                            onToast(
                              'Puji Tuhan! Pokok doa ditandai telah dijawab.'
                            );
                          }}
                          className="px-3 py-1.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-extrabold shrink-0"
                        >
                          Tandai Dijawab
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}

function FinanceManagementView({
  manager,
  currentUser,
  onToast,
  onNotificationResult
}) {
  const summary = manager.getFinanceSummary();
  const canManage = currentUser.canManageFinance();
  const approvedMembers = manager.getApprovedMembers();
  const divisions = manager.getAllDivisions();
  const currentTreasurer = manager.getTreasurer();

  const [form, setForm] = useState({
    type: FINANCE_TYPES.INCOME,
    category: 'Persembahan Ibadah Raya',
    amount: '',
    divisionName: 'Umum / Persekutuan',
    transactionDate: getOffsetDateISO(0),
    description: ''
  });
  const [selectedTreasurerId, setSelectedTreasurerId] = useState(
    currentTreasurer?.id ||
    approvedMembers.find((m) => !m.isLeader())?.id ||
    ''
  );

  const inputClass =
    'w-full px-3.5 py-2.5 rounded-xl bg-zinc-950 border border-zinc-700 text-zinc-100 placeholder-zinc-500 text-xs focus:outline-none focus:border-indigo-500';

  const handleCreateTx = (e) => {
    e.preventDefault();
    try {
      manager.createFinanceTransaction(currentUser.id, form);
      setForm({ ...form, amount: '', description: '' });
      onToast('Transaksi kas & persembahan berhasil dicatat!');
    } catch (err) {
      onToast(err.message);
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-zinc-900 rounded-3xl p-6 border border-zinc-800 text-white">
        <span className="text-xs font-extrabold uppercase tracking-wider text-emerald-400">
          Modul Administrasi & Keuangan Persekutuan
        </span>
        <h1 className="text-2xl font-extrabold mt-1">
          Kas, Persembahan Ibadah Raya & Pengeluaran Divisi
        </h1>
        <p className="text-xs text-zinc-400 mt-1">
          Dikelola secara transparan oleh{' '}
          <strong className="text-white">Bendahara</strong> dan{' '}
          <strong className="text-amber-300">Leader</strong>.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-zinc-900 p-5 rounded-2xl border border-zinc-800 flex items-center justify-between">
          <div>
            <span className="text-xs text-zinc-400 font-semibold">
              Total Pemasukan
            </span>
            <p className="text-xl font-extrabold text-emerald-400 mt-1">
              {formatRupiah(summary.totalIncome)}
            </p>
          </div>
          <TrendingUp className="w-6 h-6 text-emerald-400" />
        </div>
        <div className="bg-zinc-900 p-5 rounded-2xl border border-zinc-800 flex items-center justify-between">
          <div>
            <span className="text-xs text-zinc-400 font-semibold">
              Total Pengeluaran Divisi
            </span>
            <p className="text-xl font-extrabold text-rose-400 mt-1">
              {formatRupiah(summary.totalExpense)}
            </p>
          </div>
          <TrendingDown className="w-6 h-6 text-rose-400" />
        </div>
        <div className="bg-zinc-900 p-5 rounded-2xl border border-emerald-500/40 flex items-center justify-between">
          <div>
            <span className="text-xs text-emerald-300 font-bold">
              Saldo Kas Berjalan
            </span>
            <p className="text-2xl font-black text-white mt-1">
              {formatRupiah(summary.balance)}
            </p>
          </div>
          <Wallet className="w-6 h-6 text-amber-400" />
        </div>
      </div>

      {currentUser.isLeader() && (
        <div className="bg-zinc-900 rounded-3xl border border-indigo-500/30 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs">
          <div>
            <span className="font-extrabold text-amber-400 block">
              Otoritas Leader: Penunjukan Akses Bendahara Persekutuan
            </span>
            <p className="text-zinc-300 mt-0.5">
              Bendahara Saat Ini:{' '}
              <strong className="text-white">
                {currentTreasurer
                  ? `${currentTreasurer.fullName} (${currentTreasurer.registrationNumber})`
                  : 'Belum Ditunjuk'}
              </strong>
            </p>
          </div>
          <div className="flex items-center gap-2">
            <select
              value={selectedTreasurerId}
              onChange={(e) => setSelectedTreasurerId(e.target.value)}
              className="px-3 py-2 rounded-xl bg-zinc-950 border border-zinc-700 text-zinc-100"
            >
              <option value="">-- Pilih Anggota --</option>
              {approvedMembers
                .filter((m) => !m.isLeader())
                .map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.fullName} ({m.registrationNumber})
                  </option>
                ))}
            </select>
            <button
              type="button"
              onClick={() => {
                if (!selectedTreasurerId) return;
                const res = manager.grantTreasurerAccess(
                  currentUser.id,
                  selectedTreasurerId
                );
                onNotificationResult(res);
              }}
              className="px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-extrabold shrink-0"
            >
              Beri Akses Bendahara
            </button>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {canManage && (
          <form
            onSubmit={handleCreateTx}
            className="lg:col-span-5 bg-zinc-900 rounded-3xl border border-zinc-800 p-6 space-y-3.5 text-xs"
          >
            <h2 className="text-base font-extrabold text-white">
              + Catat Transaksi Kas / Persembahan
            </h2>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() =>
                  setForm({ ...form, type: FINANCE_TYPES.INCOME })
                }
                className={`py-2.5 rounded-xl font-extrabold border ${form.type === FINANCE_TYPES.INCOME
                    ? 'bg-emerald-500 text-zinc-950 border-emerald-400'
                    : 'bg-zinc-950 text-zinc-400 border-zinc-800'
                  }`}
              >
                + Pemasukan
              </button>
              <button
                type="button"
                onClick={() =>
                  setForm({ ...form, type: FINANCE_TYPES.EXPENSE })
                }
                className={`py-2.5 rounded-xl font-extrabold border ${form.type === FINANCE_TYPES.EXPENSE
                    ? 'bg-rose-600 text-white border-rose-500'
                    : 'bg-zinc-950 text-zinc-400 border-zinc-800'
                  }`}
              >
                - Pengeluaran
              </button>
            </div>
            <div>
              <label className="block font-bold text-zinc-300 mb-1">
                Kategori Transaksi *
              </label>
              <input
                type="text"
                required
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                placeholder="Persembahan Ibadah Raya / Konsumsi Acara..."
                className={inputClass}
              />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block font-bold text-zinc-300 mb-1">
                  Nominal (Rp) *
                </label>
                <input
                  type="number"
                  required
                  min="1"
                  value={form.amount}
                  onChange={(e) => setForm({ ...form, amount: e.target.value })}
                  placeholder="150000"
                  className={inputClass}
                />
              </div>
              <div>
                <label className="block font-bold text-zinc-300 mb-1">
                  Tanggal *
                </label>
                <input
                  type="date"
                  required
                  value={form.transactionDate}
                  onChange={(e) =>
                    setForm({ ...form, transactionDate: e.target.value })
                  }
                  className={inputClass}
                />
              </div>
            </div>
            <div>
              <label className="block font-bold text-zinc-300 mb-1">
                Pos Divisi
              </label>
              <select
                value={form.divisionName}
                onChange={(e) =>
                  setForm({ ...form, divisionName: e.target.value })
                }
                className={inputClass}
              >
                <option value="Umum / Persekutuan">Umum / Persekutuan</option>
                {divisions.map((d) => (
                  <option key={d.id} value={d.name}>
                    Divisi {d.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block font-bold text-zinc-300 mb-1">
                Keterangan
              </label>
              <input
                type="text"
                value={form.description}
                onChange={(e) =>
                  setForm({ ...form, description: e.target.value })
                }
                placeholder="Catatan transaksi..."
                className={inputClass}
              />
            </div>
            <button
              type="submit"
              className="w-full py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-extrabold"
            >
              Simpan Transaksi
            </button>
          </form>
        )}

        <div
          className={`${canManage ? 'lg:col-span-7' : 'lg:col-span-12'
            } bg-zinc-900 rounded-3xl border border-zinc-800 p-6 space-y-3 text-xs`}
        >
          <h2 className="text-base font-extrabold text-white">
            Buku Kas & Riwayat Transaksi ({summary.transactions.length})
          </h2>
          {summary.transactions.length === 0 ? (
            <p className="text-zinc-500">Belum ada catatan transaksi kas.</p>
          ) : (
            <div className="space-y-2.5">
              {summary.transactions.map((t) => {
                const isIncome = t.type === FINANCE_TYPES.INCOME;
                return (
                  <div
                    key={t.id}
                    className="p-3.5 rounded-2xl bg-zinc-950 border border-zinc-800 flex items-center justify-between gap-3"
                  >
                    <div className="space-y-0.5">
                      <div className="flex items-center gap-2">
                        <span
                          className={`px-2 py-0.5 rounded-md text-[10px] font-extrabold ${isIncome
                              ? 'bg-emerald-500/20 text-emerald-300'
                              : 'bg-rose-500/20 text-rose-300'
                            }`}
                        >
                          {t.type}
                        </span>
                        <span className="font-extrabold text-white">
                          {t.category}
                        </span>
                        <span className="text-zinc-500">• {t.divisionName}</span>
                      </div>
                      <p className="text-zinc-400">
                        {formatDateID(t.transactionDate)} • Dicatat oleh{' '}
                        {t.recordedByName}
                        {t.description ? ` — "${t.description}"` : ''}
                      </p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <span
                        className={`text-sm font-black ${isIncome ? 'text-emerald-400' : 'text-rose-400'
                          }`}
                      >
                        {isIncome ? '+' : '-'} {formatRupiah(t.amount)}
                      </span>
                      {canManage && (
                        <button
                          type="button"
                          onClick={() =>
                            manager.deleteFinanceTransaction(
                              currentUser.id,
                              t.id
                            )
                          }
                          className="p-1.5 rounded-lg bg-zinc-900 hover:bg-rose-600 text-zinc-400 hover:text-white"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function DivisionManagementView({ manager, currentUser, onSaved }) {
  const divisions = manager.getAllDivisions();
  const [form, setForm] = useState({ code: '', name: '', description: '' });
  const [editingDiv, setEditingDiv] = useState(null);
  const [errorMsg, setErrorMsg] = useState('');

  const inputClass =
    'w-full px-3.5 py-2.5 rounded-xl bg-zinc-950 border border-zinc-700 text-zinc-100 placeholder-zinc-500 text-xs focus:outline-none focus:border-indigo-500';

  const handleCreate = (e) => {
    e.preventDefault();
    setErrorMsg('');
    try {
      const created = manager.createDivision(currentUser.id, form);
      setForm({ code: '', name: '', description: '' });
      onSaved(
        `Divisi [${created.code}] ${created.name} berhasil ditambahkan!`
      );
    } catch (err) {
      setErrorMsg(err.message);
    }
  };

  const handleUpdate = (e) => {
    e.preventDefault();
    setErrorMsg('');
    try {
      const updated = manager.updateDivision(
        currentUser.id,
        editingDiv.id,
        editingDiv
      );
      setEditingDiv(null);
      onSaved(`Divisi ${updated.name} berhasil diperbarui!`);
    } catch (err) {
      setErrorMsg(err.message);
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-zinc-900 rounded-3xl p-6 border border-zinc-800 text-white">
        <span className="text-xs font-extrabold uppercase tracking-wider text-amber-400">
          Otoritas Eksklusif Leader
        </span>
        <h1 className="text-2xl font-extrabold mt-1">
          Modul Manajemen Divisi (Insert, Update & Delete Divisi)
        </h1>
      </div>

      {errorMsg && (
        <div className="p-4 rounded-2xl bg-rose-500/15 border border-rose-500/30 text-rose-300 text-xs font-bold">
          {errorMsg}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <form
          onSubmit={handleCreate}
          className="lg:col-span-5 bg-zinc-900 rounded-3xl border border-zinc-800 p-6 space-y-4"
        >
          <h2 className="text-base font-extrabold text-white">
            + Tambah Divisi Baru
          </h2>
          <div>
            <label className="block text-xs font-bold text-zinc-300 mb-1">
              Kode Divisi *
            </label>
            <input
              type="text"
              required
              value={form.code}
              onChange={(e) => setForm({ ...form, code: e.target.value })}
              placeholder="Contoh: DOA / MISI / ACR"
              className={inputClass}
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-zinc-300 mb-1">
              Nama Divisi *
            </label>
            <input
              type="text"
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="Contoh: Acara & Ibadah"
              className={inputClass}
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-zinc-300 mb-1">
              Deskripsi Pelayanan
            </label>
            <textarea
              rows={2}
              value={form.description}
              onChange={(e) =>
                setForm({ ...form, description: e.target.value })
              }
              className={inputClass}
            />
          </div>
          <button
            type="submit"
            className="w-full py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-extrabold text-xs"
          >
            Simpan Divisi Baru
          </button>
        </form>

        <div className="lg:col-span-7">
          {divisions.length === 0 ? (
            <div className="p-6 rounded-3xl bg-zinc-900 border border-zinc-800 text-center text-xs text-zinc-500">
              Belum ada divisi yang dibuat. Gunakan formulir di samping untuk
              menambahkan divisi kepengurusan.
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {divisions.map((d) => (
                <div
                  key={d.id}
                  className="p-5 rounded-3xl bg-zinc-900 border border-zinc-800 flex flex-col justify-between gap-4 text-xs"
                >
                  <div className="space-y-1.5">
                    <span className="px-2.5 py-0.5 rounded-md bg-indigo-500/20 text-indigo-300 font-mono font-bold text-[10px]">
                      {d.code}
                    </span>
                    <h3 className="text-base font-extrabold text-white">
                      {d.name}
                    </h3>
                    <p className="text-zinc-400">{d.description || '-'}</p>
                  </div>
                  <div className="flex gap-2 pt-3 border-t border-zinc-800">
                    <button
                      type="button"
                      onClick={() => setEditingDiv({ ...d })}
                      className="flex-1 py-2 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-200 font-bold"
                    >
                      Update
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        const removed = manager.deleteDivision(
                          currentUser.id,
                          d.id
                        );
                        onSaved(`Divisi ${removed.name} telah dihapus.`);
                      }}
                      className="px-3.5 py-2 rounded-xl bg-rose-500/15 hover:bg-rose-500/25 text-rose-300 border border-rose-500/30 font-bold"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {editingDiv && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
          <form
            onSubmit={handleUpdate}
            className="bg-zinc-900 border border-zinc-700 rounded-3xl max-w-md w-full p-6 space-y-3"
          >
            <h3 className="text-base font-extrabold text-white">
              Update Divisi
            </h3>
            <input
              type="text"
              required
              value={editingDiv.code}
              onChange={(e) =>
                setEditingDiv({ ...editingDiv, code: e.target.value })
              }
              className={inputClass}
            />
            <input
              type="text"
              required
              value={editingDiv.name}
              onChange={(e) =>
                setEditingDiv({ ...editingDiv, name: e.target.value })
              }
              className={inputClass}
            />
            <textarea
              rows={2}
              value={editingDiv.description}
              onChange={(e) =>
                setEditingDiv({ ...editingDiv, description: e.target.value })
              }
              className={inputClass}
            />
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setEditingDiv(null)}
                className="px-4 py-2 rounded-xl bg-zinc-800 text-zinc-300 text-xs font-bold"
              >
                Batal
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-indigo-600 text-white text-xs font-bold"
              >
                Simpan
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

function ValidationQueueView({ manager, currentUser, onValidated }) {
  const pendingMembers = manager.getPendingMembers();
  const pendingMentorReqs = manager.getPendingMentorChangeRequests();
  const allMembers = manager.getAllMembers();

  return (
    <div className="space-y-6">
      <div className="bg-zinc-900 rounded-3xl border border-zinc-800 p-6 space-y-4">
        <h2 className="text-lg font-extrabold text-white">
          1. Antrean Validasi Calon Anggota Baru ({pendingMembers.length})
        </h2>
        {pendingMembers.length === 0 ? (
          <p className="text-xs text-zinc-500">
            Tidak ada pendaftaran yang menunggu validasi.
          </p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {pendingMembers.map((cand) => (
              <div
                key={cand.id}
                className="p-4 rounded-2xl border border-amber-500/30 bg-zinc-950 space-y-2.5 text-xs"
              >
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-extrabold text-white">
                    {cand.fullName}
                  </h3>
                  <span className="text-[11px] font-mono text-amber-400">
                    @{cand.username}
                  </span>
                </div>
                <p className="text-zinc-400">
                  {cand.campus} (Angkatan {cand.batch}) • Lahir:{' '}
                  {formatDateID(cand.birthDate)}
                </p>
                <p className="text-zinc-300">
                  <strong className="text-zinc-400">Pembimbing Dipilih:</strong>{' '}
                  {cand.getMentorDisplayName(allMembers)}
                </p>
                <div className="flex gap-2 pt-2">
                  <button
                    onClick={() => {
                      const res = manager.validateCandidate(
                        currentUser.id,
                        cand.id,
                        true,
                        'Data lengkap dan tervalidasi.'
                      );
                      onValidated(res);
                    }}
                    className="flex-1 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-extrabold"
                  >
                    Accept & Terbitkan No. Registrasi
                  </button>
                  <button
                    onClick={() => {
                      const res = manager.validateCandidate(
                        currentUser.id,
                        cand.id,
                        false,
                        'Data belum lengkap.'
                      );
                      onValidated(res);
                    }}
                    className="px-3.5 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-bold"
                  >
                    Tolak
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="bg-zinc-900 rounded-3xl border border-zinc-800 p-6 space-y-4">
        <h2 className="text-lg font-extrabold text-white">
          2. Antrean Validasi Pengajuan Perubahan Pembimbing (
          {pendingMentorReqs.length})
        </h2>
        {pendingMentorReqs.length === 0 ? (
          <p className="text-xs text-zinc-500">
            Tidak ada pengajuan perubahan pembimbing.
          </p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {pendingMentorReqs.map((req) => (
              <div
                key={req.id}
                className="p-4 rounded-2xl border border-indigo-500/30 bg-zinc-950 space-y-2.5 text-xs"
              >
                <h3 className="text-sm font-extrabold text-white">
                  {req.memberName}{' '}
                  <span className="text-indigo-400 font-mono">
                    ({req.memberRegNumber})
                  </span>
                </h3>
                <p className="text-zinc-300">
                  <strong className="text-zinc-400">Pembimbing Lama:</strong>{' '}
                  {req.getMentorLabel(
                    req.previousMentorId,
                    req.previousExternalMentorName,
                    allMembers
                  )}
                </p>
                <p className="text-zinc-300">
                  <strong className="text-zinc-400">
                    Pembimbing Diajukan:
                  </strong>{' '}
                  <span className="text-amber-300 font-bold">
                    {req.getMentorLabel(
                      req.requestedMentorId,
                      req.requestedExternalMentorName,
                      allMembers
                    )}
                  </span>
                </p>
                <p className="italic text-zinc-400">
                  &ldquo;{req.reason}&rdquo;
                </p>
                <div className="flex gap-2 pt-2">
                  <button
                    onClick={() => {
                      const res = manager.validateMentorChangeRequest(
                        currentUser.id,
                        req.id,
                        true,
                        'Disetujui.'
                      );
                      onValidated(res);
                    }}
                    className="flex-1 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold"
                  >
                    Setujui Perubahan
                  </button>
                  <button
                    onClick={() => {
                      const res = manager.validateMentorChangeRequest(
                        currentUser.id,
                        req.id,
                        false,
                        'Belum disetujui.'
                      );
                      onValidated(res);
                    }}
                    className="px-3.5 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-bold"
                  >
                    Tolak
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function NotificationCenterView({ manager, currentUser, onToast }) {
  const userNotifs = manager.getNotificationsForUser(currentUser.id);
  const unreadNotifs = manager.getUnreadNotificationsForUser(currentUser.id);
  const [openedNotifIds, setOpenedNotifIds] = useState({});
  const [pushStatus, setPushStatus] = useState(() =>
    manager.pushService.getDevicePushStatus()
  );
  const [vapidInput, setVapidInput] = useState(
    () => manager.pushService.vapidPublicKey || ''
  );
  const [showPwaSetup, setShowPwaSetup] = useState(false);

  const refreshStatus = () => {
    setPushStatus(manager.pushService.getDevicePushStatus());
  };

  const handleEnablePush = async () => {
    try {
      const res = await manager.pushService.enablePushOnThisDevice(currentUser);
      refreshStatus();
      onToast(`Push Notification berhasil diaktifkan di ${res.platformLabel}!`);
    } catch (err) {
      refreshStatus();
      onToast(err.message);
    }
  };

  const handleTestPush = async () => {
    if (Notification.permission !== 'granted') {
      await handleEnablePush();
      return;
    }
    await manager.pushService.dispatchNativeSystemNotification({
      title: 'YehezkielHub • Tes Notifikasi HP',
      body: `Halo ${currentUser.fullName}, notifikasi sistem layar kunci berjalan normal!`,
      tag: `test-push-${Date.now()}`
    });
    onToast('Notifikasi uji coba dikirim ke bilah notifikasi perangkat Anda!');
  };

  return (
    <div className="space-y-6">
      <div className="bg-gradient-to-br from-zinc-900 via-indigo-950/35 to-zinc-900 rounded-3xl border border-indigo-500/35 p-6 shadow-xl space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-zinc-800 pb-4">
          <div className="flex items-start gap-3.5">
            <div className="w-12 h-12 rounded-2xl bg-indigo-600/25 border border-indigo-500/40 flex items-center justify-center text-indigo-300 shrink-0">
              <Smartphone className="w-6 h-6" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-[11px] font-extrabold uppercase tracking-wider text-indigo-400">
                  Mobile & Desktop Web Push Notification
                </span>
                <span
                  className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold ${pushStatus.permission === 'granted'
                      ? 'bg-emerald-500 text-zinc-950'
                      : pushStatus.permission === 'denied'
                        ? 'bg-rose-500 text-white'
                        : 'bg-amber-400 text-zinc-950'
                    }`}
                >
                  {pushStatus.permission === 'granted'
                    ? 'AKTIF DI PERANGKAT INI'
                    : pushStatus.permission === 'denied'
                      ? 'DIBLOKIR BROWSER'
                      : 'BELUM DIAKTIFKAN'}
                </span>
              </div>
              <h2 className="text-lg font-extrabold text-white mt-1">
                Notifikasi Layar Kunci HP (Android & iOS) Tanpa Membuka Browser
              </h2>
              <p className="text-xs text-zinc-400 mt-0.5">
                Perangkat terdeteksi:{' '}
                <strong className="text-zinc-200">
                  {pushStatus.platformLabel}
                </strong>
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleEnablePush}
              className="px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-extrabold inline-flex items-center gap-1.5 shadow-lg"
            >
              <BellRing className="w-4 h-4" />
              <span>
                {pushStatus.permission === 'granted'
                  ? 'Perbarui Izin Perangkat'
                  : 'Aktifkan Push Notification HP'}
              </span>
            </button>
            <button
              type="button"
              onClick={handleTestPush}
              className="px-4 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-zinc-950 text-xs font-extrabold inline-flex items-center gap-1.5"
            >
              <Volume2 className="w-4 h-4" />
              <span>Kirim Tes Notifikasi</span>
            </button>
            {currentUser.isLeader() && (
              <button
                type="button"
                onClick={() => setShowPwaSetup(!showPwaSetup)}
                className="px-3.5 py-2.5 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-200 text-xs font-bold"
              >
                {showPwaSetup
                  ? 'Tutup Setup PWA / VAPID'
                  : 'Setup File PWA & VAPID (Leader)'}
              </button>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
          <div className="p-3.5 rounded-2xl bg-zinc-950/90 border border-zinc-800 space-y-1">
            <span className="font-extrabold text-emerald-400 flex items-center gap-1.5">
              <Smartphone className="w-3.5 h-3.5" />
              Pengguna HP Android (Chrome / Edge / Samsung Internet)
            </span>
            <p className="text-zinc-300 leading-relaxed">
              Cukup klik tombol <strong>Aktifkan Push Notification HP</strong>{' '}
              di atas lalu pilih <strong>Izinkan (Allow)</strong>. Notifikasi
              akan langsung muncul di bilah atas HP Android sekalipun aplikasi
              browser ditutup.
            </p>
          </div>
          <div
            className={`p-3.5 rounded-2xl border space-y-1 ${pushStatus.needsIOSHomeScreen
                ? 'bg-amber-500/15 border-amber-400 text-amber-100'
                : 'bg-zinc-950/90 border-zinc-800 text-zinc-300'
              }`}
          >
            <span className="font-extrabold text-amber-300 flex items-center gap-1.5">
              <Share className="w-3.5 h-3.5" />
              Pengguna iPhone / iPad (iOS 16.4 ke atas)
            </span>
            <p className="leading-relaxed">
              Kebijakan Apple mewajibkan aplikasi web ditambahkan ke Layar
              Utama dulu: ketuk ikon <strong className="text-white">Share (Kotak Panah Atas)</strong>{' '}
              di Safari &rarr; pilih{' '}
              <strong className="text-white inline-flex items-center gap-1">
                <PlusSquare className="w-3 h-3" /> Add to Home Screen
              </strong>
              , lalu buka ikon <strong>YehezkielHub</strong> dari Home Screen
              dan tekan tombol aktifkan notifikasi.
            </p>
          </div>
        </div>

        {currentUser.isLeader() && showPwaSetup && (
          <div className="p-4 rounded-2xl bg-zinc-950 border border-zinc-800 space-y-4 text-xs">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <h3 className="font-extrabold text-white">
                  File Background Service Worker (<code>public/sw.js</code>) &
                  PWA Manifest (<code>public/manifest.json</code>)
                </h3>
                <p className="text-zinc-400 mt-0.5">
                  Letakkan kedua file ini di folder <code>public/</code>{' '}
                  project Vite Anda sebelum deploy ke Vercel agar notifikasi
                  berjalan penuh di latar belakang saat browser ditutup.
                </p>
              </div>
              <div className="flex flex-wrap gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    downloadTextFile(
                      'manifest.json',
                      manager.pushService.generatePwaManifestCode(),
                      'application/json'
                    );
                    onToast('File manifest.json berhasil di-download!');
                  }}
                  className="px-3 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold inline-flex items-center gap-1.5"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Download manifest.json</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    downloadTextFile(
                      'sw.js',
                      manager.pushService.generateServiceWorkerCode(),
                      'application/javascript'
                    );
                    onToast('File sw.js berhasil di-download!');
                  }}
                  className="px-3 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-extrabold inline-flex items-center gap-1.5"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Download sw.js</span>
                </button>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-2">
              <input
                type="text"
                value={vapidInput}
                onChange={(e) => setVapidInput(e.target.value)}
                placeholder="Tempelkan Web Push VAPID Public Key dari Firebase Cloud Messaging (opsional)..."
                className="flex-1 px-3.5 py-2 rounded-xl bg-zinc-900 border border-zinc-700 text-zinc-100 font-mono text-[11px]"
              />
              <button
                type="button"
                onClick={() => {
                  manager.pushService.saveVapidPublicKey(vapidInput);
                  onToast('VAPID Public Key berhasil disimpan!');
                }}
                className="px-4 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-zinc-950 font-extrabold shrink-0"
              >
                Simpan VAPID Key
              </button>
            </div>
          </div>
        )}
      </div>

      <div className="bg-zinc-900 rounded-3xl border border-zinc-800 p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-zinc-800 pb-4">
          <div>
            <h2 className="text-lg font-extrabold text-white">
              Kotak Masuk Notifikasi Akun & Salinan Email ({userNotifs.length})
            </h2>
            <p className="text-xs text-zinc-400 mt-0.5">
              Klik pada item notifikasi untuk membuka rincian email. Notifikasi
              yang sudah dibuka otomatis mengurangi angka notifikasi di pojok
              kanan atas.
            </p>
          </div>
          {unreadNotifs.length > 0 && (
            <button
              type="button"
              onClick={() => {
                manager.markAllNotificationsAsRead(currentUser.id);
                onToast('Semua notifikasi telah ditandai sudah dibaca.');
              }}
              className="px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-extrabold inline-flex items-center gap-1.5 self-start sm:self-auto shrink-0 transition-colors"
            >
              <CheckCircle className="w-3.5 h-3.5" />
              <span>Tandai Semua Dibaca ({unreadNotifs.length})</span>
            </button>
          )}
        </div>

        {userNotifs.length === 0 ? (
          <p className="text-xs text-zinc-500">
            Belum ada notifikasi untuk akun Anda.
          </p>
        ) : (
          <div className="space-y-3">
            {userNotifs.map((n) => {
              const isExpanded = Boolean(openedNotifIds[n.id]) || n.isRead;
              return (
                <div
                  key={n.id}
                  onClick={() => {
                    setOpenedNotifIds((prev) => ({
                      ...prev,
                      [n.id]: !prev[n.id]
                    }));
                    if (!n.isRead) {
                      manager.markNotificationAsRead(currentUser.id, n.id);
                    }
                  }}
                  className={`p-4 rounded-2xl border cursor-pointer transition-all space-y-2 text-xs ${!n.isRead
                      ? 'border-amber-500/50 bg-indigo-950/25 hover:bg-indigo-950/40 shadow-md'
                      : 'border-zinc-800 bg-zinc-950/70 hover:border-zinc-700'
                    }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      {!n.isRead ? (
                        <span className="px-2 py-0.5 rounded-full bg-amber-400 text-zinc-950 font-extrabold text-[10px]">
                          BARU • Klik untuk Buka
                        </span>
                      ) : (
                        <span className="px-2 py-0.5 rounded-full bg-zinc-800 text-zinc-400 font-semibold text-[10px]">
                          Sudah Dibaca
                        </span>
                      )}
                      <span
                        className={`font-extrabold ${!n.isRead ? 'text-amber-300' : 'text-indigo-400'
                          }`}
                      >
                        {n.subject}
                      </span>
                    </div>
                    <span className="text-zinc-500">
                      {formatDateTimeID(n.createdAt)}
                    </span>
                  </div>
                  <p className="text-zinc-300">{n.message}</p>
                  {isExpanded && (
                    <pre className="p-3.5 rounded-xl bg-zinc-900 border border-zinc-800 text-zinc-300 font-mono text-[11px] whitespace-pre-wrap mt-2">
                      {n.emailBody}
                    </pre>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

function DatabaseAndJwtSecurityView({
  manager,
  currentUser,
  firestorePath,
  onChangeFirestorePath,
  onForceReload,
  onToast,
  onConnectFirebase
}) {
  const session = manager.authService.activeSession;
  const [copiedKey, setCopiedKey] = useState('');
  const [testAlert, setTestAlert] = useState(null);
  const [showBackendCode, setShowBackendCode] = useState(false);
  const [firebaseJsonInput, setFirebaseJsonInput] = useState(() => {
    if (isValidFirebaseConfig(DEFAULT_FIREBASE_CONFIG)) {
      return JSON.stringify(DEFAULT_FIREBASE_CONFIG, null, 2);
    }
    return '';
  });

  const storageInfo = manager.getStorageStatusInfo();
  const isCloudConnected = manager.storageMode === 'CLOUD_CONNECTED';

  const sourceLabelMap = {
    GLOBAL_ENV: 'Global Environment (__firebase_config)',
    HARDCODED_CODE: 'Tertanam Permanen di src/App.jsx (Semua Perangkat)',
    RUNTIME_SESSION:
      'Koneksi Sesi Aktif (Tanpa localStorage — Segera Tanam di src/App.jsx)',
    NONE: 'Belum Dikonfigurasi (Mode Memori Sementara — Tanpa localStorage)'
  };

  const handleDownloadDatabaseJson = () => {
    const dataStr = JSON.stringify(manager.serializeForCloud(), null, 2);
    const blob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `yehezkielhub-database-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    onToast('File backup Database JSON berhasil di-download!');
  };

  const handleImportDatabaseJson = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result || '{}'));
        if (!Array.isArray(parsed.members) || parsed.members.length === 0) {
          throw new Error(
            'Format file JSON tidak valid (tabel members kosong).'
          );
        }
        manager.hydrateFromCloud(parsed);
        manager.persistToCloud();
        onToast(
          `Database berhasil di-restore (${parsed.members.length} anggota dipulihkan)!`
        );
      } catch (err) {
        onToast(`Gagal restore JSON: ${err.message}`);
      }
    };
    reader.readAsText(file);
  };

  const handleSaveFirebaseConfig = (e) => {
    e.preventDefault();
    try {
      const parsed = parseFirebaseConfigInput(firebaseJsonInput);
      if (!isValidFirebaseConfig(parsed)) {
        throw new Error(
          'Konfigurasi harus memiliki minimal "apiKey" dan "projectId" dari Firebase Console.'
        );
      }
      if (onConnectFirebase) {
        onConnectFirebase(parsed);
      }
      onToast(
        `Menghubungkan langsung ke Firebase "${parsed.projectId}" (tanpa localStorage)...`
      );
    } catch (err) {
      onToast(`Format firebaseConfig tidak valid: ${err.message}`);
    }
  };

  const handleCopyHardcodedSnippet = () => {
    try {
      const parsed = parseFirebaseConfigInput(firebaseJsonInput);
      if (!isValidFirebaseConfig(parsed)) {
        onToast('Isi apiKey dan projectId yang valid terlebih dahulu.');
        return;
      }
      const snippet = `const DEFAULT_FIREBASE_CONFIG = ${JSON.stringify(
        parsed,
        null,
        2
      )};`;
      copyText('firebase_snippet', snippet);
      onToast(
        'Snippet DEFAULT_FIREBASE_CONFIG disalin! Tempelkan di bagian atas src/App.jsx lalu git push.'
      );
    } catch (err) {
      onToast(`Format tidak valid: ${err.message}`);
    }
  };

  const copyText = (key, text) => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(text);
    }
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(''), 2000);
  };

  const handleVerifyTest = () => {
    try {
      const payload = manager.verifyProtectedApiRequest(
        'GET',
        '/api/v1/security/verify-jwt',
        currentUser.id
      );
      manager.recordApiLog(
        'GET',
        '/api/v1/security/verify-jwt',
        200,
        payload.username,
        `Signature Valid (${session?.header?.alg})`
      );
      setTestAlert({
        ok: true,
        message: `200 OK — Signature JWT Valid! Subjek: ${payload.username} (${payload.role}), JTI: ${payload.jti}`
      });
      manager.notify(false);
    } catch (err) {
      setTestAlert({ ok: false, message: err.message });
      manager.notify(false);
    }
  };

  const backendCodeSnippet = `// ============================================================================
// BACKEND API SERVER (Node.js + Express + jose JWT v5 + PostgreSQL/Prisma)
// ============================================================================
import express from 'express';
import { SignJWT, jwtVerify } from 'jose';
import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const app = express();
const prisma = new PrismaClient();
app.use(express.json());

const JWT_SECRET = new TextEncoder().encode(process.env.JWT_SECRET_KEY_2026);
const ISSUER = 'https://auth.yehezkielhub.org';
const AUDIENCE = 'https://api.yehezkielhub.org/v1';

app.post('/api/v1/auth/login', async (req, res) => {
  const { identifier, password } = req.body;
  const member = await prisma.member.findFirst({
    where: { OR: [{ username: identifier }, { email: identifier }] }
  });
  if (!member || !(await bcrypt.compare(password, member.passwordHash))) {
    return res.status(401).json({ error: 'Invalid credentials' });
  }

  const accessToken = await new SignJWT({
    sub: member.id,
    username: member.username,
    role: member.committeeRole,
    canValidate: ['LEADER', 'SEKRETARIS'].includes(member.committeeRole),
    canManageEvents: member.committeeRole === 'KOORD_DIVISI' && member.hasEventAccess
  })
    .setProtectedHeader({ alg: 'HS256', typ: 'JWT', kid: 'yehezkiel-jwt-2026-hs256-v2' })
    .setIssuedAt()
    .setIssuer(ISSUER)
    .setAudience(AUDIENCE)
    .setExpirationTime('15m')
    .sign(JWT_SECRET);

  return res.json({ tokenType: 'Bearer', accessToken });
});`;

  return (
    <div className="space-y-6">
      <div className="bg-zinc-900 rounded-3xl p-6 border border-zinc-800 text-white flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <span
              className={`px-2.5 py-0.5 rounded-full text-[11px] font-extrabold ${isCloudConnected
                  ? 'bg-emerald-500 text-zinc-950'
                  : manager.storageMode === 'CLOUD_ERROR'
                    ? 'bg-rose-500 text-white'
                    : 'bg-amber-400 text-zinc-950'
                }`}
            >
              {isCloudConnected
                ? `FIRESTORE CLOUD AKTIF (${firebaseProjectId})`
                : manager.storageMode === 'CLOUD_ERROR'
                  ? 'ERROR KONEKSI FIRESTORE'
                  : 'FIREBASE BELUM AKTIF (MEMORI)'}
            </span>
            <span className="px-2.5 py-0.5 rounded-full text-[11px] font-extrabold bg-indigo-500/20 text-indigo-300 border border-indigo-500/40">
              RFC 7519 • HS256 BEARER JWT
            </span>
          </div>
          <h1 className="text-2xl font-extrabold mt-1">
            Cloud Database Real-Time & Keamanan Backend JWT
          </h1>
          <p className="text-xs text-zinc-400">
            Status: <strong className="text-white">{storageInfo.label}</strong>{' '}
            • Sumber Config:{' '}
            <strong className="text-amber-300">
              {sourceLabelMap[firebaseConfigSource] || firebaseConfigSource}
            </strong>
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => {
              manager.authService.rotateRefreshToken();
              setTestAlert({
                ok: true,
                message:
                  'Pasangan Access Token & Refresh Token berhasil dirotasi.'
              });
              onToast('Refresh Token berhasil dirotasi!');
            }}
            className="px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-zinc-950 text-xs font-extrabold inline-flex items-center gap-1.5"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            Rotasi / Refresh JWT Token
          </button>
          <button
            onClick={() => setShowBackendCode(!showBackendCode)}
            className="px-4 py-2 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-100 text-xs font-bold inline-flex items-center gap-1.5"
          >
            <Terminal className="w-3.5 h-3.5" />
            {showBackendCode
              ? 'Tutup Kode Server Node.js'
              : 'Lihat Kode Backend Express + JWT'}
          </button>
          <button
            onClick={handleDownloadDatabaseJson}
            className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-extrabold inline-flex items-center gap-1.5"
          >
            <Download className="w-3.5 h-3.5" />
            Backup DB (.json)
          </button>
          <label className="px-4 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-zinc-950 text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer">
            <Upload className="w-3.5 h-3.5" />
            <span>Restore DB (.json)</span>
            <input
              type="file"
              accept=".json,application/json"
              onChange={handleImportDatabaseJson}
              className="hidden"
            />
          </label>
          {currentUser.isLeader() && (
            <button
              onClick={() => {
                manager.resetToCleanLeaderOnly(currentUser.id);
                onToast(
                  'Database telah di-reset bersih (hanya menyisakan akun Leader).'
                );
              }}
              className="px-4 py-2 rounded-xl bg-rose-500/15 hover:bg-rose-600 text-rose-300 hover:text-white border border-rose-500/30 text-xs font-extrabold inline-flex items-center gap-1.5"
            >
              <Trash2 className="w-3.5 h-3.5" />
              Reset Bersih Database
            </button>
          )}
        </div>
      </div>

      <FirebaseDiagnosticsCard
        manager={manager}
        firestorePath={firestorePath}
        onChangeFirestorePath={onChangeFirestorePath}
        onForceReload={onForceReload}
      />

      {(firebaseConfigSource === 'NONE' ||
        firebaseConfigSource === 'RUNTIME_SESSION') && (
          <div className="p-4 rounded-2xl bg-amber-500/15 border border-amber-500/40 text-amber-200 text-xs space-y-1">
            <p className="font-extrabold flex items-center gap-1.5">
              <AlertCircle className="w-4 h-4 shrink-0" />
              {firebaseConfigSource === 'NONE'
                ? 'Firebase Belum Terhubung (localStorage Sudah Dinonaktifkan Total)!'
                : 'Firebase Terhubung untuk Sesi Ini Saja (Tanpa localStorage)!'}
            </p>
            <p className="text-zinc-300 leading-relaxed">
              {firebaseConfigSource === 'NONE'
                ? 'Tempelkan firebaseConfig project "yehezkielhub" Anda di kotak bawah untuk langsung terhubung, lalu klik "Salin Snippet DEFAULT_FIREBASE_CONFIG" dan tempelkan permanen ke bagian atas src/App.jsx.'
                : 'Agar koneksi tetap aktif setelah halaman di-refresh atau dibuka di HP/Vercel, klik "Salin Snippet DEFAULT_FIREBASE_CONFIG" lalu tempelkan ke bagian atas file src/App.jsx dan jalankan git push.'}
            </p>
          </div>
        )}

      <form
        onSubmit={handleSaveFirebaseConfig}
        className="bg-zinc-900 rounded-3xl border border-indigo-500/30 p-6 space-y-3 text-xs"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <span className="text-[11px] font-extrabold uppercase tracking-wider text-indigo-400 block">
              Koneksi Database Cloud Gratis (Google Firebase Firestore)
            </span>
            <h2 className="text-sm font-extrabold text-white">
              Tempelkan <code>firebaseConfig</code> (JSON atau Snippet JS
              Langsung dari Firebase Console)
            </h2>
            <p className="text-zinc-400 mt-0.5">
              Klik <strong>Salin Snippet DEFAULT_FIREBASE_CONFIG</strong> agar
              dapat langsung ditanam permanen di <code>src/App.jsx</code> (baris
              atas file) supaya <strong>semua perangkat & Vercel</strong>{' '}
              otomatis terhubung ke Cloud.
            </p>
          </div>
        </div>
        <textarea
          rows={5}
          value={firebaseJsonInput}
          onChange={(e) => setFirebaseJsonInput(e.target.value)}
          placeholder={`{\n  "apiKey": "AIzaSy...",\n  "authDomain": "yehezkielhub.firebaseapp.com",\n  "projectId": "yehezkielhub",\n  "storageBucket": "yehezkielhub.firebasestorage.app",\n  "messagingSenderId": "...",\n  "appId": "..."\n}`}
          className="w-full p-3.5 rounded-2xl bg-zinc-950 border border-zinc-800 text-emerald-300 font-mono text-[11px] focus:outline-none focus:border-indigo-500"
        />
        <div className="flex flex-wrap gap-2">
          <button
            type="submit"
            className="px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-extrabold"
          >
            Hubungkan Sesi Ini (Tanpa localStorage)
          </button>
          <button
            type="button"
            onClick={handleCopyHardcodedSnippet}
            className="px-4 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-extrabold inline-flex items-center gap-1.5"
          >
            {copiedKey === 'firebase_snippet' ? (
              <Check className="w-3.5 h-3.5" />
            ) : (
              <Copy className="w-3.5 h-3.5" />
            )}
            <span>
              {copiedKey === 'firebase_snippet'
                ? 'Snippet Tersalin!'
                : 'Salin Snippet DEFAULT_FIREBASE_CONFIG'}
            </span>
          </button>
        </div>
      </form>

      {testAlert && (
        <div
          className={`p-4 rounded-2xl border text-xs font-bold flex items-center justify-between ${testAlert.ok
              ? 'bg-emerald-500/15 border-emerald-500/30 text-emerald-300'
              : 'bg-rose-500/15 border-rose-500/30 text-rose-300'
            }`}
        >
          <span>{testAlert.message}</span>
          <button
            onClick={() => setTestAlert(null)}
            className="text-zinc-400 hover:text-white"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {showBackendCode && (
        <div className="bg-zinc-950 rounded-3xl p-6 text-zinc-100 border border-zinc-800 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-extrabold text-amber-400">
              Blueprint Produksi Backend API (Node.js + Express + jose JWT +
              Prisma DB)
            </span>
            <button
              onClick={() => copyText('backend', backendCodeSnippet)}
              className="px-3 py-1.5 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-xs font-bold inline-flex items-center gap-1"
            >
              {copiedKey === 'backend' ? (
                <Check className="w-3.5 h-3.5 text-emerald-400" />
              ) : (
                <Copy className="w-3.5 h-3.5" />
              )}
              {copiedKey === 'backend' ? 'Tersalin' : 'Salin Kode Server'}
            </button>
          </div>
          <pre className="text-[11px] font-mono overflow-x-auto leading-relaxed text-emerald-300">
            {backendCodeSnippet}
          </pre>
        </div>
      )}

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        {[
          { label: 'Tabel Members', count: manager.members.length },
          { label: 'Tabel Divisions', count: manager.divisions.length },
          {
            label: 'Mentor Requests',
            count: manager.mentorChangeRequests.length
          },
          {
            label: 'Discipleship Reports',
            count: manager.discipleshipReports.length
          },
          { label: 'Tabel Events', count: manager.events.length },
          { label: 'Notifications', count: manager.notifications.length }
        ].map((item) => (
          <div
            key={item.label}
            className="bg-zinc-900 p-4 rounded-2xl border border-zinc-800 shadow-sm"
          >
            <span className="text-[11px] font-bold text-zinc-400 block">
              {item.label}
            </span>
            <p className="text-xl font-extrabold text-indigo-400 mt-1">
              {item.count} Baris
            </p>
            <span
              className={`text-[10px] font-semibold ${isCloudConnected ? 'text-emerald-400' : 'text-amber-400'
                }`}
            >
              {isCloudConnected ? 'Cloud Firestore' : 'Memori Sementara'}
            </span>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-6 bg-zinc-900 rounded-3xl border border-zinc-800 p-6 shadow-md space-y-4 text-xs">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-extrabold text-white flex items-center gap-2">
              <Key className="w-4 h-4 text-indigo-400" />
              Active Secure JWT Token Inspector
            </h2>
            <span className="px-2.5 py-0.5 rounded-full bg-indigo-500/20 text-indigo-300 font-mono font-bold">
              alg: {session?.header?.alg || 'HS256'}
            </span>
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="font-bold text-zinc-300">
                Header Authorization Bearer:
              </span>
              <button
                onClick={() =>
                  copyText('jwt', manager.authService.getBearerHeader())
                }
                className="text-indigo-400 font-bold inline-flex items-center gap-1"
              >
                {copiedKey === 'jwt' ? (
                  <Check className="w-3.5 h-3.5" />
                ) : (
                  <Copy className="w-3.5 h-3.5" />
                )}
                {copiedKey === 'jwt' ? 'Disalin' : 'Salin Bearer Token'}
              </button>
            </div>
            <div className="p-3 rounded-2xl bg-zinc-950 border border-zinc-800 text-emerald-300 font-mono text-[11px] break-all leading-relaxed">
              {manager.authService.getBearerHeader()}
            </div>
          </div>

          <div className="p-3.5 rounded-2xl bg-zinc-950 border border-zinc-800">
            <span className="font-extrabold text-indigo-300 block mb-1">
              Decoded JWT Payload Claims (RBAC & Expiration)
            </span>
            <pre className="font-mono text-[11px] text-zinc-300 overflow-x-auto">
              {JSON.stringify(session?.claims, null, 2)}
            </pre>
          </div>

          <div className="flex flex-wrap gap-2 pt-1">
            <button
              onClick={handleVerifyTest}
              className="px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-extrabold"
            >
              Uji Verifikasi Middleware JWT (200 OK)
            </button>
          </div>
        </div>

        <div className="lg:col-span-6 bg-zinc-900 rounded-3xl border border-zinc-800 p-6 shadow-md space-y-4 text-xs">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-extrabold text-white flex items-center gap-2">
              <Database className="w-4 h-4 text-emerald-400" />
              Log Audit Endpoint Backend API & Validasi JWT (
              {manager.apiAuditLogs.length})
            </h2>
            <span className="text-[11px] text-zinc-500">
              Real-Time Interceptor
            </span>
          </div>

          <div className="space-y-2 max-h-[430px] overflow-y-auto pr-1">
            {manager.apiAuditLogs.map((log) => {
              const isOk = log.statusCode >= 200 && log.statusCode < 300;
              return (
                <div
                  key={log.id}
                  className="p-3 rounded-2xl bg-zinc-950 border border-zinc-800 flex items-center justify-between gap-2"
                >
                  <div className="space-y-0.5 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="px-2 py-0.5 rounded-md bg-zinc-800 text-zinc-200 font-mono text-[10px] font-bold">
                        {log.method}
                      </span>
                      <span className="font-mono font-bold text-zinc-200 truncate">
                        {log.endpoint}
                      </span>
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold ${isOk
                            ? 'bg-emerald-500/20 text-emerald-300'
                            : 'bg-rose-500/20 text-rose-300'
                          }`}
                      >
                        {log.statusCode}
                      </span>
                    </div>
                    <p className="text-[11px] text-zinc-400 truncate">
                      Actor:{' '}
                      <strong className="text-zinc-200">
                        {log.actorLabel}
                      </strong>{' '}
                      • {log.detail}
                    </p>
                  </div>
                  <span className="text-[10px] text-zinc-500 shrink-0">
                    {formatDateTimeID(log.timestamp)}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// 7. MAIN APPLICATION COMPONENT (APP)
// ============================================================================

function YehezkielHubShell() {
  const {
    theme,
    setTheme,
    mode,
    setMode,
    deviceMode,
    setDeviceMode,
    isIos,
    isDark
  } = useKonstaTheme();
  const [manager] = useState(() => createInitialSystem());
  const [, setTick] = useState(0);
  const [user, setUser] = useState(null);
  const [cloudSessionKey, setCloudSessionKey] = useState(0);
  const [firestorePath, setFirestorePath] = useState({
    appId,
    collectionName: DEFAULT_COLLECTION_NAME,
    docId: CLOUD_DOC_ID
  });
  const [activeMenu, setActiveMenu] = useState('dashboard');
  const [menuSheetOpen, setMenuSheetOpen] = useState(false);
  const [toast, setToast] = useState(null);
  const [modalData, setModalData] = useState(null);

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(null), 4000);
  };

  const handleChangeFirestorePath = (nextPath) => {
    const normalized = {
      appId: String(nextPath?.appId || '').trim() || appId,
      collectionName:
        String(nextPath?.collectionName || '').trim() || DEFAULT_COLLECTION_NAME,
      docId: String(nextPath?.docId || '').trim() || CLOUD_DOC_ID
    };
    manager.hasReceivedInitialCloudSnapshot = false;
    manager.cloudDiagnostics.firestorePath = `artifacts/${normalized.appId}/public/data/${normalized.collectionName}/${normalized.docId}`;
    manager.cloudDiagnostics.docExists = null;
    manager.cloudDiagnostics.autoSeedBlockedReason = '';
    manager.cloudDiagnostics.discoveredDocIds = [];
    setFirestorePath(normalized);
    showToast(`Membaca ulang path "${normalized.docId}"...`);
  };

  const handleForceReloadFromServer = async () => {
    if (!db || !auth) {
      showToast('Firebase belum dikonfigurasi pada DEFAULT_FIREBASE_CONFIG.');
      return;
    }
    if (!user) {
      try {
        await signInAnonymously(auth);
      } catch (err) {
        const friendly = formatFirebaseErrorFriendly(err);
        manager.storageMode = 'CLOUD_ERROR';
        manager.cloudError = friendly;
        manager.cloudDiagnostics.authStatus = 'AUTH_ERROR';
        manager.notify(false);
        showToast(friendly);
        return;
      }
      return;
    }

    const targetRef = doc(
      db,
      'artifacts',
      firestorePath.appId,
      'public',
      'data',
      firestorePath.collectionName,
      firestorePath.docId
    );
    try {
      const snap = await getDoc(targetRef);
      manager.cloudDiagnostics.docExists = snap.exists();
      manager.cloudDiagnostics.fromCache = snap.metadata?.fromCache ?? false;
      manager.cloudDiagnostics.lastReadAtISO = new Date().toISOString();

      if (snap.exists()) {
        manager.cloudDiagnostics.discoveredDocIds = [];
        manager.cloudDiagnostics.autoSeedBlockedReason = '';
        manager.storageMode = 'CLOUD_CONNECTED';
        manager.isCloudConnected = true;
        manager.cloudError = '';
        manager.hydrateFromCloud(snap.data());
        showToast(
          `Dokumen ditemukan! ${manager.members.length} akun terbaca dari Firestore.`
        );
      } else {
        try {
          const colSnap = await getDocs(
            collection(
              db,
              'artifacts',
              firestorePath.appId,
              'public',
              'data',
              firestorePath.collectionName
            )
          );
          const foundDocs = colSnap.docs.map((d) => {
            const rawM = d.data()?.members;
            const count = Array.isArray(rawM)
              ? rawM.length
              : rawM && typeof rawM === 'object'
                ? Object.keys(rawM).length
                : 0;
            return { id: d.id, memberCount: count };
          });
          manager.cloudDiagnostics.discoveredDocIds = foundDocs;
        } catch {
          // Abaikan jika list tidak diizinkan oleh rules
        }
        showToast(
          `Dokumen "${firestorePath.docId}" tidak ada di koleksi "${firestorePath.collectionName}".`
        );
      }
      manager.notify(false);
    } catch (err) {
      const friendly = formatFirebaseErrorFriendly(err);
      manager.cloudDiagnostics.lastReadError = friendly;
      manager.storageMode = 'CLOUD_ERROR';
      manager.cloudError = friendly;
      manager.notify(false);
      showToast(friendly);
    }
  };

  const handleConnectFirebase = (configObj) => {
    connectFirebaseRuntime(configObj);
    manager.hasReceivedInitialCloudSnapshot = false;
    manager.isCloudConnected = false;
    manager.storageMode = 'CLOUD_CONNECTING';
    manager.cloudError = '';
    manager.cloudDiagnostics.authUid = '';
    manager.cloudDiagnostics.authStatus = 'WAITING_AUTH';
    manager.cloudDiagnostics.docExists = null;
    manager.cloudDiagnostics.discoveredDocIds = [];
    manager.cloudDiagnostics.autoSeedBlockedReason = '';
    setUser(null);
    setCloudSessionKey((prev) => prev + 1);
  };

  useEffect(() => {
    manager.pushService.registerServiceWorkerIfAvailable();
    document.title = 'YehezkielHub — Yehezkiel Ministry 1997';

    // Memasang dan memperbarui favicon browser serta ikon layar utama iOS/PWA
    const applyFavicon = (href, type) => {
      try {
        const iconLinks = [
          { selector: 'link[rel="icon"]', rel: 'icon' },
          { selector: 'link[rel="shortcut icon"]', rel: 'shortcut icon' },
          { selector: 'link[rel="apple-touch-icon"]', rel: 'apple-touch-icon' }
        ];
        iconLinks.forEach(({ selector, rel }) => {
          let linkEl = document.querySelector(selector);
          if (!linkEl) {
            linkEl = document.createElement('link');
            linkEl.rel = rel;
            document.head.appendChild(linkEl);
          }
          linkEl.href = href;
          if (type && rel !== 'apple-touch-icon') {
            linkEl.type = type;
          }
        });
      } catch (err) {
        console.warn('Gagal memperbarui favicon:', err);
      }
    };

    let faviconCanceled = false;
    const probeFaviconAt = (idx) => {
      if (faviconCanceled || idx >= LOGO_CANDIDATE_URLS.length) return;
      const url = LOGO_CANDIDATE_URLS[idx];
      const probeImg = new Image();
      probeImg.onload = () => {
        if (faviconCanceled) return;
        const mimeType = url.toLowerCase().endsWith('.png')
          ? 'image/png'
          : 'image/jpeg';
        applyFavicon(url, mimeType);
      };
      probeImg.onerror = () => {
        probeFaviconAt(idx + 1);
      };
      probeImg.src = url;
    };
    applyFavicon(DEFAULT_YEHEZKIEL_LOGO_URL, 'image/svg+xml');
    probeFaviconAt(0);

    let resetStyle = document.getElementById('yehezkielhub-layout-reset');
    if (!resetStyle) {
      resetStyle = document.createElement('style');
      resetStyle.id = 'yehezkielhub-layout-reset';
      resetStyle.innerHTML = `
        html, body, #root {
          width: 100% !important;
          max-width: 100% !important;
          min-height: 100dvh !important;
          margin: 0 !important;
          padding: 0 !important;
          display: block !important;
          text-align: left !important;
        }
      `;
      document.head.appendChild(resetStyle);
    }

    const existingTailwind = document.querySelector(
      'script[src*="cdn.tailwindcss.com"]'
    );
    if (!existingTailwind) {
      const script = document.createElement('script');
      script.src = 'https://cdn.tailwindcss.com';
      script.async = true;
      document.head.appendChild(script);
    }

    return () => {
      faviconCanceled = true;
    };
  }, [manager]);

  useEffect(() => {
    if (!auth || !db) {
      manager.isCloudConnected = false;
      manager.storageMode = 'FIREBASE_UNCONFIGURED';
      manager.cloudDiagnostics.authStatus = 'DISABLED';
      manager.cloudError =
        firebaseInitError ||
        (firebaseConfigSource === 'NONE'
          ? 'DEFAULT_FIREBASE_CONFIG di src/App.jsx masih kosong.'
          : '');
      manager.setCloudPersistenceHandler(null);
      manager.notify(false);
      return;
    }

    manager.storageMode = 'CLOUD_CONNECTING';
    manager.cloudDiagnostics.authStatus = 'SIGNING_IN';
    manager.notify(false);

    const initAuth = async () => {
      try {
        if (
          typeof __initial_auth_token !== 'undefined' &&
          __initial_auth_token
        ) {
          await signInWithCustomToken(auth, __initial_auth_token);
        } else {
          await signInAnonymously(auth);
        }
      } catch (err) {
        console.error('Firebase Auth gagal:', err);
        const friendly = formatFirebaseErrorFriendly(err);
        manager.isCloudConnected = false;
        manager.storageMode = 'CLOUD_ERROR';
        manager.cloudError = friendly;
        manager.cloudDiagnostics.authStatus = 'AUTH_ERROR';
        manager.notify(false);
      }
    };
    initAuth();
    const unsubscribe = onAuthStateChanged(auth, (u) => {
      setUser(u);
      manager.cloudDiagnostics.authUid = u?.uid || '';
      manager.cloudDiagnostics.authStatus = u ? 'AUTHENTICATED' : 'SIGNED_OUT';
      manager.notify(false);
    });
    return () => unsubscribe();
  }, [manager, cloudSessionKey]);

  useEffect(() => {
    if (!user || !db) return;

    let isCancelled = false;
    const currentPath = `artifacts/${firestorePath.appId}/public/data/${firestorePath.collectionName}/${firestorePath.docId}`;
    manager.cloudDiagnostics.firestorePath = currentPath;
    manager.hasReceivedInitialCloudSnapshot = false;

    const storeDocRef = doc(
      db,
      'artifacts',
      firestorePath.appId,
      'public',
      'data',
      firestorePath.collectionName,
      firestorePath.docId
    );

    manager.setCloudPersistenceHandler(async (serializedState) => {
      try {
        await setDoc(storeDocRef, sanitizeForFirestore(serializedState));
        manager.isCloudConnected = true;
        manager.storageMode = 'CLOUD_CONNECTED';
        manager.cloudError = '';
        manager.cloudDiagnostics.lastWriteError = '';
        manager.cloudDiagnostics.docExists = true;
        manager.lastCloudSyncISO = serializedState.updatedAt;
      } catch (err) {
        console.error('Gagal menyimpan ke Cloud Database:', err);
        const friendly = formatFirebaseErrorFriendly(err);
        manager.storageMode = 'CLOUD_ERROR';
        manager.cloudError = friendly;
        manager.cloudDiagnostics.lastWriteError = friendly;
        manager.notify(false);
      }
    });

    const unsubscribeSnapshot = onSnapshot(
      storeDocRef,
      async (docSnap) => {
        if (isCancelled) return;
        manager.hasReceivedInitialCloudSnapshot = true;
        manager.isCloudConnected = true;
        manager.storageMode = 'CLOUD_CONNECTED';
        manager.cloudError = '';
        manager.cloudDiagnostics.fromCache = docSnap.metadata?.fromCache ?? false;
        manager.cloudDiagnostics.lastReadAtISO = new Date().toISOString();

        if (docSnap.exists()) {
          manager.cloudDiagnostics.docExists = true;
          manager.cloudDiagnostics.discoveredDocIds = [];
          manager.cloudDiagnostics.autoSeedBlockedReason = '';
          manager.hydrateFromCloud(docSnap.data());
        } else {
          manager.cloudDiagnostics.docExists = false;
          manager.cloudDiagnostics.rawMemberCount = 0;

          // Jangan auto-seed dari hasil cache offline agar data server tidak tertimpa
          if (!docSnap.metadata?.fromCache) {
            try {
              const colRef = collection(
                db,
                'artifacts',
                firestorePath.appId,
                'public',
                'data',
                firestorePath.collectionName
              );
              const colSnap = await getDocs(colRef);
              if (isCancelled) return;
              const foundDocs = colSnap.docs.map((d) => {
                const rawM = d.data()?.members;
                const count = Array.isArray(rawM)
                  ? rawM.length
                  : rawM && typeof rawM === 'object'
                    ? Object.keys(rawM).length
                    : 0;
                return { id: d.id, memberCount: count };
              });
              manager.cloudDiagnostics.discoveredDocIds = foundDocs;
              if (foundDocs.length > 0) {
                manager.cloudDiagnostics.autoSeedBlockedReason =
                  'Ditemukan dokumen lain di koleksi ini. Pilih salah satu agar data lama tidak tertimpa.';
                manager.notify(false);
                return;
              }
            } catch {
              // Bila rules tidak mengizinkan operasi list, lanjut aman
            }

            if (isCancelled) return;
            const initialData = manager.serializeForCloud();
            setDoc(storeDocRef, sanitizeForFirestore(initialData)).catch(
              (err) => {
                console.error('Gagal membuat dokumen awal Firestore:', err);
                const friendly = formatFirebaseErrorFriendly(err);
                manager.storageMode = 'CLOUD_ERROR';
                manager.cloudError = friendly;
                manager.cloudDiagnostics.lastWriteError = friendly;
                manager.notify(false);
              }
            );
          }
          manager.notify(false);
        }
      },
      (err) => {
        if (isCancelled) return;
        console.error('Cloud Database Listener Error:', err);
        const friendly = formatFirebaseErrorFriendly(err);
        manager.isCloudConnected = false;
        manager.storageMode = 'CLOUD_ERROR';
        manager.cloudError = friendly;
        manager.cloudDiagnostics.lastReadError = friendly;
        manager.notify(false);
      }
    );

    return () => {
      isCancelled = true;
      unsubscribeSnapshot();
    };
  }, [
    user,
    manager,
    cloudSessionKey,
    firestorePath.appId,
    firestorePath.collectionName,
    firestorePath.docId
  ]);

  useEffect(() => {
    return manager.subscribe(() => setTick((t) => t + 1));
  }, [manager]);

  const currentUser = manager.authService.getCurrentUser();
  const storageInfo = manager.getStorageStatusInfo();

  if (!currentUser) {
    return (
      <>
        <AuthPortalView
          manager={manager}
          onLoginSuccess={(u) => {
            setActiveMenu('dashboard');
            showToast(`Selamat datang, ${u.fullName}!`);
          }}
          onRegisterSuccess={(u) => {
            showToast(
              `Pendaftaran ${u.fullName} berhasil dikirim dan menunggu validasi.`
            );
          }}
        />
        <KonstaNotificationBanner
          message={toast}
          onClose={() => setToast(null)}
        />
      </>
    );
  }

  if (currentUser.status !== MEMBER_STATUS.APPROVED) {
    return (
      <div
        className={`min-h-[100dvh] p-6 flex items-center justify-center ${isDark ? 'bg-black text-white' : 'bg-[#f2f2f7] text-black'
          }`}
      >
        <div
          className={`max-w-sm w-full rounded-3xl p-7 border shadow-2xl space-y-4 text-center ${isDark
              ? 'bg-[#1c1c1e] border-white/10'
              : 'bg-white border-zinc-200'
            }`}
        >
          <div className="w-16 h-16 rounded-2xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center mx-auto">
            <Clock className="w-8 h-8 text-amber-400" />
          </div>
          <h1 className="text-xl font-extrabold">
            Halo, {currentUser.fullName}!
          </h1>
          <p className="text-xs opacity-75 leading-relaxed">
            Status pendaftaran Anda saat ini adalah{' '}
            <strong className="text-amber-500">{currentUser.status}</strong>.
            Pendaftaran wajib melalui validasi <strong>Leader</strong> atau{' '}
            <strong>Sekretaris</strong> sebelum Nomor Registrasi diterbitkan.
          </p>
          <button
            onClick={() => manager.authService.logout()}
            className={`k-touchable w-full py-3 font-extrabold text-xs ${isIos ? 'rounded-2xl' : 'rounded-full'
              } bg-indigo-600 text-white`}
          >
            Keluar ke Menu Login
          </button>
        </div>
      </div>
    );
  }

  const pendingTotal =
    manager.getPendingMembers().length +
    manager.getPendingMentorChangeRequests().length;
  const unreadNotifs = manager.getUnreadNotificationsForUser(currentUser.id);
  const canEvents = currentUser.canManageEvents() || currentUser.isLeader();
  const moreMenuBadge =
    unreadNotifs.length + (currentUser.canValidate() ? pendingTotal : 0);

  const pageTitles = {
    dashboard: { title: 'YehezkielHub', subtitle: 'Beranda Persekutuan' },
    events: {
      title: 'Event & Acara',
      subtitle: currentUser.canManageEvents()
        ? 'Kelola Acara & Pelayan'
        : 'Akses Modul Acara'
    },
    reports: { title: 'Pemuridan', subtitle: 'Laporan & Health Tracker' },
    tree: { title: 'Pohon Saya', subtitle: 'Upline & Anak Murid' },
    prayers: { title: 'Pokok Doa', subtitle: 'Dinding Doa & Kesaksian' },
    finance: { title: 'Kas & Dana', subtitle: 'Persembahan & Transaksi' },
    profile: { title: 'Profil Saya', subtitle: 'Biodata & Pengajuan Mentor' },
    directory: { title: 'Direktori', subtitle: 'Anggota & Pengurus' },
    validation: { title: 'Validasi', subtitle: 'Calon Anggota & Mentor' },
    divisions: { title: 'Divisi', subtitle: 'Otoritas Leader' },
    security: { title: 'Database & JWT', subtitle: 'Cloud Sync & Keamanan' },
    notifications: { title: 'Notifikasi', subtitle: 'Kotak Masuk & Push HP' }
  };

  const currentTitleObj = pageTitles[activeMenu] || pageTitles.dashboard;

  const tabbarItems = [
    { id: 'dashboard', label: 'Beranda', icon: Home },
    { id: 'reports', label: 'Pemuridan', icon: ClipboardList },
    canEvents
      ? { id: 'events', label: 'Acara', icon: Calendar }
      : { id: 'tree', label: 'Pohon', icon: GitFork },
    { id: 'prayers', label: 'Doa', icon: Heart },
    { id: 'MORE_MENU', label: 'Menu', icon: LayoutGrid, badge: moreMenuBadge }
  ];

  const handleTabSelect = (id) => {
    if (id === 'MORE_MENU') {
      setMenuSheetOpen(true);
    } else {
      setActiveMenu(id);
      setMenuSheetOpen(false);
    }
  };

  const handleNavigate = (id) => {
    setActiveMenu(id);
    setMenuSheetOpen(false);
  };

  const isPhoneFrameDesktop = deviceMode === 'PHONE';
  const statusToneColor =
    storageInfo.tone === 'emerald'
      ? 'text-emerald-500'
      : storageInfo.tone === 'rose'
        ? 'text-rose-500'
        : 'text-amber-500';

  return (
    <div
      className={`min-h-[100dvh] w-full flex items-center justify-center transition-colors ${isPhoneFrameDesktop
          ? isDark
            ? 'md:bg-[#0c0c0f] md:py-4 md:px-4'
            : 'md:bg-zinc-300/70 md:py-4 md:px-4'
          : ''
        }`}
    >
      <div
        className={`relative w-full flex flex-col overflow-hidden k-app-canvas transition-all duration-300 ${isPhoneFrameDesktop
            ? `konsta-phone-frame h-[100dvh] md:w-[430px] md:h-[min(900px,calc(100dvh-2rem))] md:rounded-[42px] md:shadow-[0_24px_80px_rgba(0,0,0,0.65)] md:border-[3px] ${isDark ? 'md:border-zinc-700/70' : 'md:border-zinc-900/20'
            }`
            : 'h-[100dvh] max-w-full'
          }`}
      >
        <KonstaNavbar
          title={currentTitleObj.title}
          subtitle={currentTitleObj.subtitle}
          left={
            activeMenu === 'dashboard' ? (
              <BrandLogo sizeClass="w-8 h-8 !rounded-xl" />
            ) : (
              <button
                type="button"
                onClick={() => handleNavigate('dashboard')}
                className={`k-touchable w-8 h-8 rounded-full flex items-center justify-center ${isDark ? 'bg-white/10 text-white' : 'bg-black/5 text-black'
                  }`}
                aria-label="Kembali ke Beranda"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
            )
          }
          right={
            <>
              <button
                type="button"
                onClick={() =>
                  setDeviceMode(isPhoneFrameDesktop ? 'FULL' : 'PHONE')
                }
                title={
                  isPhoneFrameDesktop
                    ? 'Perluas ke Mode Lebar'
                    : 'Tampilan Bingkai HP'
                }
                className={`hidden md:flex k-touchable w-8 h-8 rounded-full items-center justify-center ${isDark ? 'bg-white/10 text-zinc-200' : 'bg-black/5 text-zinc-700'
                  }`}
              >
                {isPhoneFrameDesktop ? (
                  <Maximize2 className="w-4 h-4" />
                ) : (
                  <Minimize2 className="w-4 h-4" />
                )}
              </button>
              <button
                type="button"
                onClick={() => setMode(isDark ? 'light' : 'dark')}
                title="Ganti Dark / Light Mode"
                className={`k-touchable w-8 h-8 rounded-full flex items-center justify-center ${isDark
                    ? 'bg-white/10 text-amber-300'
                    : 'bg-black/5 text-indigo-600'
                  }`}
              >
                {isDark ? (
                  <Sun className="w-4 h-4" />
                ) : (
                  <Moon className="w-4 h-4" />
                )}
              </button>
              <button
                type="button"
                onClick={() => handleNavigate('notifications')}
                className={`k-touchable relative w-8 h-8 rounded-full flex items-center justify-center ${isDark ? 'bg-white/10 text-white' : 'bg-black/5 text-black'
                  }`}
                aria-label="Notifikasi"
              >
                <Bell className="w-4 h-4" />
                {unreadNotifs.length > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 min-w-[16px] h-[16px] px-1 rounded-full bg-[#ff3b30] text-white text-[9px] font-black flex items-center justify-center">
                    {unreadNotifs.length}
                  </span>
                )}
              </button>
            </>
          }
        />

        <main
          className={`flex-1 overflow-y-auto overflow-x-hidden k-scroll-area px-3.5 sm:px-5 pt-3.5 ${isIos ? 'pb-28' : 'pb-6'
            }`}
        >
          <div
            className={`${isPhoneFrameDesktop ? 'w-full' : 'max-w-5xl mx-auto'} w-full`}
          >
            {activeMenu === 'dashboard' && (
              <OverviewDashboardView
                manager={manager}
                currentUser={currentUser}
                onNavigate={handleNavigate}
                onCommentAdded={() =>
                  showToast('Komentar Anda pada acara berhasil dikirim!')
                }
                onToast={showToast}
              />
            )}

            {activeMenu === 'events' && (
              <EventManagementView
                manager={manager}
                currentUser={currentUser}
                onEventSaved={(ev, modeVal) =>
                  showToast(
                    `Acara "${ev.title}" (${ev.getDynamicStatus()}) berhasil ${modeVal === 'CREATED' ? 'ditambahkan' : 'diperbarui'
                    }!`
                  )
                }
                onEventDeleted={(ev) =>
                  showToast(`Acara "${ev.title}" berhasil dihapus.`)
                }
                onAccessChanged={(res) => setModalData(res)}
              />
            )}

            {activeMenu === 'reports' && (
              <DiscipleshipReportView
                manager={manager}
                currentUser={currentUser}
                onReportCreated={(rep) =>
                  showToast(
                    `Laporan pertemuan (${rep.getFormattedMaterialLabel()}) berhasil disimpan!`
                  )
                }
              />
            )}

            {activeMenu === 'tree' && (
              <DiscipleshipTreeView manager={manager} currentUser={currentUser} />
            )}

            {activeMenu === 'prayers' && (
              <PrayerWallView
                manager={manager}
                currentUser={currentUser}
                onToast={showToast}
              />
            )}

            {activeMenu === 'finance' && (
              <FinanceManagementView
                manager={manager}
                currentUser={currentUser}
                onToast={showToast}
                onNotificationResult={(res) => setModalData(res)}
              />
            )}

            {activeMenu === 'profile' && (
              <SelfProfileAndMentorView
                manager={manager}
                currentUser={currentUser}
                onProfileSaved={() =>
                  showToast('Biodata pribadi Anda berhasil diperbarui!')
                }
                onMentorRequested={() =>
                  showToast(
                    'Pengajuan perubahan pembimbing terkirim ke Leader/Sekretaris!'
                  )
                }
              />
            )}

            {activeMenu === 'directory' && (
              <MemberDirectoryView
                manager={manager}
                currentUser={currentUser}
                onNotificationResult={(res) => setModalData(res)}
                onToast={showToast}
              />
            )}

            {activeMenu === 'validation' && currentUser.canValidate() && (
              <ValidationQueueView
                manager={manager}
                currentUser={currentUser}
                onValidated={(res) => setModalData(res)}
              />
            )}

            {activeMenu === 'divisions' && currentUser.isLeader() && (
              <DivisionManagementView
                manager={manager}
                currentUser={currentUser}
                onSaved={showToast}
              />
            )}

            {activeMenu === 'security' && currentUser.isLeader() && (
              <DatabaseAndJwtSecurityView
                manager={manager}
                currentUser={currentUser}
                firestorePath={firestorePath}
                onChangeFirestorePath={handleChangeFirestorePath}
                onForceReload={handleForceReloadFromServer}
                onToast={showToast}
                onConnectFirebase={handleConnectFirebase}
              />
            )}

            {activeMenu === 'notifications' && (
              <NotificationCenterView
                manager={manager}
                currentUser={currentUser}
                onToast={showToast}
              />
            )}
          </div>
        </main>

        <KonstaTabbar
          items={tabbarItems}
          activeId={menuSheetOpen ? 'MORE_MENU' : activeMenu}
          onSelect={handleTabSelect}
        />

        <KonstaSheet
          opened={menuSheetOpen}
          onClose={() => setMenuSheetOpen(false)}
          title="Menu & Pengaturan"
          subtitle={`${currentUser.fullName} • ${currentUser.registrationNumber}`}
        >
          <div
            className={`p-3.5 rounded-2xl flex items-center gap-3 ${isDark ? 'bg-[#2c2c2e]' : 'bg-white'
              }`}
          >
            <BrandLogo sizeClass="w-12 h-12 !rounded-2xl" />
            <div className="min-w-0 flex-1">
              <p className="text-sm font-black truncate">
                {currentUser.fullName}
              </p>
              <p
                className={`text-[11px] truncate ${isDark ? 'text-zinc-400' : 'text-zinc-500'
                  }`}
              >
                {currentUser.getRoleBadgeInfo().label} • @{currentUser.username}
              </p>
              <span className={`text-[10px] font-bold ${statusToneColor}`}>
                ● {storageInfo.shortLabel}
              </span>
            </div>
          </div>

          <KonstaBlockTitle className="!pt-1">Fitur Utama</KonstaBlockTitle>
          <KonstaList>
            <KonstaListItem
              icon={GitFork}
              iconBg="bg-emerald-500"
              title="Pohon Pemuridan Saya"
              subtitle="Garis pembimbing & anak murid"
              active={activeMenu === 'tree'}
              onClick={() => handleNavigate('tree')}
            />
            <KonstaListItem
              icon={Users}
              iconBg="bg-indigo-500"
              title="Direktori & Pengurus"
              subtitle="Cari anggota, status & jabatan"
              active={activeMenu === 'directory'}
              onClick={() => handleNavigate('directory')}
            />
            <KonstaListItem
              icon={Wallet}
              iconBg="bg-teal-500"
              title="Kas & Persembahan"
              subtitle="Transparansi keuangan persekutuan"
              active={activeMenu === 'finance'}
              onClick={() => handleNavigate('finance')}
            />
            <KonstaListItem
              icon={Edit3}
              iconBg="bg-sky-500"
              title="Profil & Data Saya"
              subtitle="Ubah biodata & ajukan mentor"
              active={activeMenu === 'profile'}
              onClick={() => handleNavigate('profile')}
            />
            <KonstaListItem
              icon={Bell}
              iconBg="bg-rose-500"
              title="Notifikasi & Push HP"
              subtitle="Kotak masuk email & izin perangkat"
              badge={unreadNotifs.length}
              active={activeMenu === 'notifications'}
              onClick={() => handleNavigate('notifications')}
            />
          </KonstaList>

          {(currentUser.canValidate() || currentUser.isLeader()) && (
            <>
              <KonstaBlockTitle>Otoritas Pengurus</KonstaBlockTitle>
              <KonstaList>
                {currentUser.canValidate() && (
                  <KonstaListItem
                    icon={ShieldCheck}
                    iconBg="bg-amber-500"
                    title="Pusat Validasi"
                    subtitle="Calon anggota & ubah pembimbing"
                    badge={pendingTotal}
                    active={activeMenu === 'validation'}
                    onClick={() => handleNavigate('validation')}
                  />
                )}
                {currentUser.isLeader() && (
                  <KonstaListItem
                    icon={Layers}
                    iconBg="bg-purple-500"
                    title="Manajemen Divisi"
                    subtitle="Tambah, edit & hapus divisi"
                    active={activeMenu === 'divisions'}
                    onClick={() => handleNavigate('divisions')}
                  />
                )}
                {currentUser.isLeader() && (
                  <KonstaListItem
                    icon={Database}
                    iconBg="bg-zinc-600"
                    title="Database & JWT API"
                    subtitle="Backup JSON, Cloud Firebase & Token"
                    active={activeMenu === 'security'}
                    onClick={() => handleNavigate('security')}
                  />
                )}
              </KonstaList>
            </>
          )}

          <KonstaBlockTitle>Tampilan Konsta UI (PWA)</KonstaBlockTitle>
          <div
            className={`p-3 rounded-2xl space-y-2.5 ${isDark ? 'bg-[#2c2c2e]' : 'bg-white'
              }`}
          >
            <div>
              <span
                className={`block text-[10px] font-bold uppercase mb-1 ${isDark ? 'text-zinc-400' : 'text-zinc-500'
                  }`}
              >
                Gaya Sistem Operasi
              </span>
              <KonstaSegmented
                value={theme}
                onChange={setTheme}
                options={[
                  { value: 'ios', label: 'iOS (Liquid)' },
                  { value: 'material', label: 'Android (M3)' }
                ]}
              />
            </div>
            <div>
              <span
                className={`block text-[10px] font-bold uppercase mb-1 ${isDark ? 'text-zinc-400' : 'text-zinc-500'
                  }`}
              >
                Mode Warna
              </span>
              <KonstaSegmented
                value={mode}
                onChange={setMode}
                options={[
                  { value: 'dark', label: 'Dark OLED' },
                  { value: 'light', label: 'Light Mode' }
                ]}
              />
            </div>
            <div className="hidden md:block">
              <span
                className={`block text-[10px] font-bold uppercase mb-1 ${isDark ? 'text-zinc-400' : 'text-zinc-500'
                  }`}
              >
                Ukuran Layar Desktop
              </span>
              <KonstaSegmented
                value={deviceMode}
                onChange={setDeviceMode}
                options={[
                  { value: 'PHONE', label: 'Bingkai HP' },
                  { value: 'FULL', label: 'Layar Lebar' }
                ]}
              />
            </div>
          </div>

          <KonstaList className="mt-1">
            <KonstaListItem
              icon={LogOut}
              danger
              title="Keluar dari Akun"
              subtitle="Kembali ke menu login"
              onClick={() => {
                setMenuSheetOpen(false);
                manager.authService.logout();
              }}
            />
          </KonstaList>
        </KonstaSheet>

        <KonstaNotificationBanner
          message={toast}
          onClose={() => setToast(null)}
        />

        <ValidationResultModal
          data={modalData}
          onClose={() => setModalData(null)}
        />
      </div>
    </div>
  );
}

export default function App() {
  return (
    <AppErrorBoundary>
      <KonstaAppProvider>
        <YehezkielHubShell />
      </KonstaAppProvider>
    </AppErrorBoundary>
  );
}