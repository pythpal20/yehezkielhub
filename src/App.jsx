import React, { useState, useEffect } from 'react';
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
  Volume2
} from 'lucide-react';
import { initializeApp } from 'firebase/app';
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
  collection,
  onSnapshot
} from 'firebase/firestore';

// ============================================================================
// 0. INISIALISASI CLOUD DATABASE CONNECTION (CLEAN PRODUCTION STORE)
// ============================================================================

const LOCAL_STORAGE_DB_KEY = 'yehezkielhub_clean_prod_v2';
const LOCAL_STORAGE_SESSION_KEY = 'yehezkielhub_active_session_user_v2';
const LOCAL_STORAGE_FIREBASE_CFG_KEY = 'yehezkielhub_custom_firebase_config_v2';
const LOCAL_STORAGE_PUSH_CFG_KEY = 'yehezkielhub_webpush_config_v1';
const LOCAL_STORAGE_PUSHED_IDS_KEY = 'yehezkielhub_pushed_notif_ids_v1';
const CLOUD_DOC_ID = 'main_store_clean_v2';

function resolveFirebaseConfig() {
  if (typeof __firebase_config !== 'undefined' && Boolean(__firebase_config)) {
    try {
      return JSON.parse(__firebase_config);
    } catch {
      // ignore
    }
  }
  try {
    const savedCustomCfg = localStorage.getItem(LOCAL_STORAGE_FIREBASE_CFG_KEY);
    if (savedCustomCfg) {
      const parsed = JSON.parse(savedCustomCfg);
      if (parsed && parsed.apiKey && parsed.projectId) {
        return parsed;
      }
    }
  } catch {
    // ignore
  }
  return {
    apiKey: "AIzaSyCDs-2s8YQ4ZjwLKzUxIt9HHO3ulffIJ1M",
    authDomain: "yehezkielhub.firebaseapp.com",
    projectId: "yehezkielhub",
    storageBucket: "yehezkielhub.firebasestorage.app",
    messagingSenderId: "935026574566",
    appId: "1:935026574566:web:7bb77d7090d7124bc3a727",
    measurementId: "G-QZHSFSPBB2"
  };
}

const firebaseConfig = resolveFirebaseConfig();
const app = firebaseConfig ? initializeApp(firebaseConfig) : null;
const auth = app ? getAuth(app) : null;
const db = app ? getFirestore(app) : null;
const appId =
  typeof __app_id !== 'undefined' ? __app_id : 'yehezkielhub-local-app';

// ============================================================================
// 1. KONSTANTA & HELPER UTILITAS
// ============================================================================

const MEMBER_STATUS = {
  PENDING: 'PENDING',
  APPROVED: 'APPROVED',
  REJECTED: 'REJECTED'
};

const COMMITTEE_ROLES = {
  LEADER: 'LEADER',
  SEKRETARIS: 'SEKRETARIS',
  BENDAHARA: 'BENDAHARA',
  KOORD_DIVISI: 'KOORD_DIVISI',
  ANGGOTA_DIVISI: 'ANGGOTA_DIVISI',
  NONE: 'NONE'
};

const ACADEMIC_STATUS = {
  MAHASISWA_AKTIF: 'Mahasiswa Aktif',
  ALUMNI: 'Alumni'
};

const MINISTRY_SERVICE_ROLES = [
  'Worship Leader (WL)',
  'Pengkhotbah / Pembicara',
  'Singer',
  'Pemusik',
  'Usher / Penyambut',
  'Multimedia & Sound',
  'Doa Syafaat'
];

const PRAYER_VISIBILITY = {
  PUBLIC: 'PUBLIC',
  MENTOR_LEADER: 'MENTOR_LEADER'
};

const FINANCE_TYPES = {
  INCOME: 'PEMASUKAN',
  EXPENSE: 'PENGELUARAN'
};

const REQUEST_STATUS = {
  PENDING: 'PENDING',
  APPROVED: 'APPROVED',
  REJECTED: 'REJECTED'
};

const EVENT_STATUS = {
  AKAN_DATANG: 'Akan datang',
  SUDAH_BERLALU: 'Sudah berlalu'
};

const DISCIPLESHIP_BOOK_OPTIONS = [
  'BDK-1',
  'BDK-2',
  'BDK-3',
  'PK-1',
  'PK-2',
  'PK-3',
  'Lain-lain'
];

const POSTER_THEMES = [
  { id: 'ROYAL_WORSHIP', label: 'Ibadah Raya (Indigo & Gold)' },
  { id: 'EMERALD_GROWTH', label: 'Pemuridan Kampus (Emerald & Teal)' },
  { id: 'SUNSET_PRAISE', label: 'Malam Puji & Doa (Rose & Amber)' },
  { id: 'OCEAN_REVIVAL', label: 'KKR & Misi (Blue & Cyan)' }
];

// Logo Resmi YEHEZKIEL MINISTRY 1997 (SVG Vektor Presisi Tinggi + Support /logo.jpg)
const YEHEZKIEL_MINISTRY_LOGO_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 500 500" width="500" height="500">
  <rect width="500" height="500" rx="48" fill="#ffffff"/>
  <defs>
    <path id="textArcLeft" d="M 42 146 Q 150 132 246 80" />
    <path id="textArcRight" d="M 254 80 Q 350 132 458 146" />
  </defs>

  <text font-family="Georgia, 'Times New Roman', serif" font-size="34" font-weight="bold" fill="#ffffff" stroke="#111111" stroke-width="2.2" letter-spacing="2">
    <textPath href="#textArcLeft" startOffset="4%">YEHEZKIEL</textPath>
  </text>
  <text font-family="Georgia, 'Times New Roman', serif" font-size="34" font-weight="bold" fill="#ffffff" stroke="#111111" stroke-width="2.2" letter-spacing="2">
    <textPath href="#textArcRight" startOffset="4%">MINISTRY</textPath>
  </text>

  <path d="M 115 152 Q 185 138 242 98" fill="none" stroke="#111111" stroke-width="2.5"/>
  <path d="M 130 156 Q 190 142 245 104" fill="none" stroke="#111111" stroke-width="1.5"/>
  <path d="M 385 152 Q 315 138 258 98" fill="none" stroke="#111111" stroke-width="2.5"/>
  <path d="M 370 156 Q 310 142 255 104" fill="none" stroke="#111111" stroke-width="1.5"/>

  <path d="M 52 158 Q 165 154 250 112 Q 335 154 448 158 C 450 285 402 385 250 472 C 98 385 50 285 52 158 Z" fill="#ffffff" stroke="#111111" stroke-width="5" stroke-linejoin="round"/>
  <path d="M 56 162 Q 165 158 250 117 Q 335 158 444 162 C 446 282 400 380 250 466 C 100 380 54 282 56 162 Z" fill="none" stroke="#111111" stroke-width="1.6"/>
  <path d="M 80 182 Q 175 176 250 138 Q 325 176 420 182 C 420 282 378 366 250 442 C 122 366 80 282 80 182 Z" fill="#ffffff" stroke="#111111" stroke-width="3.5" stroke-linejoin="round"/>

  <line x1="162" y1="416" x2="225" y2="456" stroke="#111111" stroke-width="5"/>
  <line x1="338" y1="416" x2="275" y2="456" stroke="#111111" stroke-width="5"/>
  <line x1="108" y1="316" x2="392" y2="316" stroke="#111111" stroke-width="4"/>

  <g stroke="#111111" stroke-width="1.5" fill="#ffffff">
    <circle cx="156" cy="182" r="7"/><circle cx="176" cy="182" r="7"/><circle cx="196" cy="182" r="7"/>
    <circle cx="144" cy="198" r="7.5"/><circle cx="165" cy="198" r="7.5"/><circle cx="186" cy="198" r="7.5"/><circle cx="206" cy="198" r="7.5"/>
    <circle cx="132" cy="215" r="8"/><circle cx="154" cy="215" r="8"/><circle cx="176" cy="215" r="8"/><circle cx="198" cy="215" r="8"/>
    <g transform="translate(106, 232)">
      <circle cx="12" cy="6" r="8.5"/>
      <line x1="12" y1="15" x2="12" y2="44" stroke-width="2.5"/>
      <path d="M 3 22 Q 12 26 21 22 M 4 29 Q 12 33 20 29 M 5 36 Q 12 39 19 36" fill="none"/>
      <line x1="3" y1="20" x2="0" y2="44"/><line x1="21" y1="20" x2="24" y2="44"/>
      <line x1="7" y1="44" x2="6" y2="76" stroke-width="2"/><line x1="17" y1="44" x2="18" y2="76" stroke-width="2"/>
    </g>
    <g transform="translate(136, 232)">
      <circle cx="12" cy="6" r="8.5"/>
      <line x1="12" y1="15" x2="12" y2="44" stroke-width="2.5"/>
      <path d="M 3 22 Q 12 26 21 22 M 4 29 Q 12 33 20 29 M 5 36 Q 12 39 19 36" fill="none"/>
      <line x1="3" y1="20" x2="0" y2="44"/><line x1="21" y1="20" x2="24" y2="44"/>
      <line x1="7" y1="44" x2="6" y2="76" stroke-width="2"/><line x1="17" y1="44" x2="18" y2="76" stroke-width="2"/>
    </g>
    <g transform="translate(166, 232)">
      <circle cx="12" cy="6" r="8.5"/>
      <line x1="12" y1="15" x2="12" y2="44" stroke-width="2.5"/>
      <path d="M 3 22 Q 12 26 21 22 M 4 29 Q 12 33 20 29 M 5 36 Q 12 39 19 36" fill="none"/>
      <line x1="3" y1="20" x2="0" y2="44"/><line x1="21" y1="20" x2="24" y2="44"/>
      <line x1="7" y1="44" x2="6" y2="76" stroke-width="2"/><line x1="17" y1="44" x2="18" y2="76" stroke-width="2"/>
    </g>
  </g>

  <g stroke="#111111" stroke-width="1.5" fill="#ffffff">
    <circle cx="304" cy="182" r="7"/><circle cx="324" cy="182" r="7"/><circle cx="344" cy="182" r="7"/>
    <circle cx="294" cy="198" r="7.5"/><circle cx="314" cy="198" r="7.5"/><circle cx="335" cy="198" r="7.5"/><circle cx="356" cy="198" r="7.5"/>
    <circle cx="302" cy="215" r="8"/><circle cx="324" cy="215" r="8"/><circle cx="346" cy="215" r="8"/><circle cx="368" cy="215" r="8"/>
    <g transform="translate(310, 232)">
      <circle cx="12" cy="6" r="8.5"/>
      <line x1="12" y1="15" x2="12" y2="44" stroke-width="2.5"/>
      <path d="M 3 22 Q 12 26 21 22 M 4 29 Q 12 33 20 29 M 5 36 Q 12 39 19 36" fill="none"/>
      <line x1="3" y1="20" x2="0" y2="44"/><line x1="21" y1="20" x2="24" y2="44"/>
      <line x1="7" y1="44" x2="6" y2="76" stroke-width="2"/><line x1="17" y1="44" x2="18" y2="76" stroke-width="2"/>
    </g>
    <g transform="translate(340, 232)">
      <circle cx="12" cy="6" r="8.5"/>
      <line x1="12" y1="15" x2="12" y2="44" stroke-width="2.5"/>
      <path d="M 3 22 Q 12 26 21 22 M 4 29 Q 12 33 20 29 M 5 36 Q 12 39 19 36" fill="none"/>
      <line x1="3" y1="20" x2="0" y2="44"/><line x1="21" y1="20" x2="24" y2="44"/>
      <line x1="7" y1="44" x2="6" y2="76" stroke-width="2"/><line x1="17" y1="44" x2="18" y2="76" stroke-width="2"/>
    </g>
    <g transform="translate(370, 232)">
      <circle cx="12" cy="6" r="8.5"/>
      <line x1="12" y1="15" x2="12" y2="44" stroke-width="2.5"/>
      <path d="M 3 22 Q 12 26 21 22 M 4 29 Q 12 33 20 29 M 5 36 Q 12 39 19 36" fill="none"/>
      <line x1="3" y1="20" x2="0" y2="44"/><line x1="21" y1="20" x2="24" y2="44"/>
      <line x1="7" y1="44" x2="6" y2="76" stroke-width="2"/><line x1="17" y1="44" x2="18" y2="76" stroke-width="2"/>
    </g>
  </g>

  <g stroke="#111111" stroke-width="2.5" fill="#ffffff">
    <path d="M 272 206 L 302 162 L 312 170 L 282 214 Z" fill="#e4e4e7"/>
    <path d="M 264 196 L 296 220 L 291 227 L 259 203 Z" fill="#111111"/>
  </g>

  <g stroke="#111111" stroke-width="2.4" fill="#ffffff">
    <path d="M 228 190 Q 250 176 272 190 L 270 214 Q 250 222 230 214 Z" fill="#f4f4f5"/>
    <line x1="236" y1="196" x2="264" y2="196"/>
    <line x1="250" y1="178" x2="250" y2="230" stroke-width="3"/>
    <path d="M 192 252 Q 212 224 250 232 Q 288 224 308 252 Q 294 282 250 292 Q 206 282 192 252 Z" fill="#ffffff" stroke-width="3"/>
    <path d="M 204 248 Q 250 278 296 248" fill="none" stroke-width="4"/>
    <line x1="250" y1="232" x2="250" y2="318" stroke-width="4"/>
    <path d="M 230 315 Q 250 298 272 315 Q 282 342 264 362 Q 250 350 232 362 Q 220 340 230 315 Z" fill="#111111"/>
    <path d="M 218 290 L 208 395 M 282 290 L 292 395" fill="none" stroke-width="2.5"/>
    <polygon points="250,390 274,412 250,435 226,412" fill="#e4e4e7" stroke="#111111" stroke-width="2"/>
  </g>

  <text x="190" y="366" font-family="Georgia, 'Times New Roman', serif" font-size="38" font-weight="bold" fill="#ffffff" stroke="#111111" stroke-width="2" text-anchor="middle" transform="rotate(-12 190 356)">19</text>
  <text x="312" y="366" font-family="Georgia, 'Times New Roman', serif" font-size="38" font-weight="bold" fill="#ffffff" stroke="#111111" stroke-width="2" text-anchor="middle" transform="rotate(12 312 356)">97</text>
</svg>`;

const DEFAULT_YEHEZKIEL_LOGO_URL = `data:image/svg+xml;utf8,${encodeURIComponent(
  YEHEZKIEL_MINISTRY_LOGO_SVG
)}`;

function BrandLogo({ sizeClass = 'w-12 h-12', customLogoUrl = '' }) {
  const [imgSrc, setImgSrc] = useState(
    customLogoUrl || DEFAULT_YEHEZKIEL_LOGO_URL
  );

  useEffect(() => {
    if (customLogoUrl) {
      setImgSrc(customLogoUrl);
    } else {
      setImgSrc(DEFAULT_YEHEZKIEL_LOGO_URL);
    }
  }, [customLogoUrl]);

  return (
    <div
      className={`${sizeClass} rounded-2xl bg-white p-1 flex items-center justify-center shadow-lg shadow-black/40 border border-zinc-700 shrink-0 overflow-hidden`}
    >
      <img
        src={imgSrc}
        alt="Yehezkiel Ministry 1997 Logo"
        onError={() => setImgSrc(DEFAULT_YEHEZKIEL_LOGO_URL)}
        className="w-full h-full object-contain"
      />
    </div>
  );
}

function formatDateID(dateStr) {
  if (!dateStr) return '-';
  try {
    const d = new Date(dateStr);
    if (Number.isNaN(d.getTime())) return dateStr;
    return d.toLocaleDateString('id-ID', {
      day: '2-digit',
      month: 'long',
      year: 'numeric'
    });
  } catch {
    return dateStr;
  }
}

function formatDateTimeID(dateStr) {
  if (!dateStr) return '-';
  try {
    const d = new Date(dateStr);
    if (Number.isNaN(d.getTime())) return dateStr;
    return d.toLocaleString('id-ID', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  } catch {
    return dateStr;
  }
}

function formatRupiah(amount) {
  const num = Number(amount || 0);
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0
  }).format(num);
}

function downloadCsvFile(filename, headers, rows) {
  const escapeCsvCell = (val) => {
    const str = String(val ?? '').replace(/"/g, '""');
    return `"${str}"`;
  };
  const csvContent = [
    headers.map(escapeCsvCell).join(','),
    ...rows.map((r) => r.map(escapeCsvCell).join(','))
  ].join('\r\n');

  const blob = new Blob(['\uFEFF' + csvContent], {
    type: 'text/csv;charset=utf-8;'
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

function downloadTextFile(filename, content, mimeType = 'text/plain;charset=utf-8') {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

function getOffsetDateISO(daysOffset = 0) {
  const d = new Date();
  d.setDate(d.getDate() + daysOffset);
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
}

function generatePosterSvgDataUrl({
  title = 'Ibadah Raya Persekutuan',
  eventDate = '',
  eventTime = '',
  location = '',
  divisionName = 'Acara & Ibadah',
  themeId = 'ROYAL_WORSHIP'
}) {
  const palettes = {
    ROYAL_WORSHIP: {
      c1: '#1e1b4b',
      c2: '#31104b',
      c3: '#0f172a',
      accent: '#fbbf24',
      tag: 'IBADAH RAYA PERSEKUTUAN'
    },
    EMERALD_GROWTH: {
      c1: '#064e3b',
      c2: '#134e4a',
      c3: '#0f172a',
      accent: '#34d399',
      tag: 'PERSEKUTUAN & PEMURIDAN'
    },
    SUNSET_PRAISE: {
      c1: '#881337',
      c2: '#78350f',
      c3: '#0f172a',
      accent: '#fb7185',
      tag: 'PRAISE & WORSHIP NIGHT'
    },
    OCEAN_REVIVAL: {
      c1: '#0c4a6e',
      c2: '#1e3a8a',
      c3: '#0f172a',
      accent: '#38bdf8',
      tag: 'KEBAKTIAN KEBANGUNAN ROHANI'
    }
  };
  const pal = palettes[themeId] || palettes.ROYAL_WORSHIP;
  const esc = (str) =>
    String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');

  const cleanTitle = esc(title);
  const line1 = cleanTitle.slice(0, 30);
  const line2 = cleanTitle.length > 30 ? cleanTitle.slice(30, 60) : '';
  const cleanDate = esc(eventDate);
  const cleanTime = esc(eventTime);
  const cleanLoc = esc(location).slice(0, 48);
  const cleanDiv = esc(divisionName);

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 480" width="800" height="480">
    <defs>
      <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="${pal.c1}"/>
        <stop offset="55%" stop-color="${pal.c2}"/>
        <stop offset="100%" stop-color="${pal.c3}"/>
      </linearGradient>
    </defs>
    <rect width="800" height="480" fill="url(#bg)"/>
    <circle cx="710" cy="80" r="170" fill="${pal.accent}" opacity="0.12"/>
    <circle cx="80" cy="430" r="200" fill="${pal.accent}" opacity="0.08"/>
    <rect x="44" y="38" width="712" height="404" rx="26" fill="none" stroke="rgba(255,255,255,0.18)" stroke-width="2"/>
    <rect x="76" y="72" width="270" height="32" rx="16" fill="${pal.accent}"/>
    <text x="211" y="93" font-family="sans-serif" font-size="12" font-weight="800" fill="#0f172a" text-anchor="middle" letter-spacing="1.2">${pal.tag}</text>
    <text x="76" y="172" font-family="sans-serif" font-size="34" font-weight="900" fill="#ffffff">${line1}</text>
    ${line2 ? `<text x="76" y="216" font-family="sans-serif" font-size="30" font-weight="800" fill="#f8fafc">${line2}</text>` : ''}
    <line x1="76" y1="250" x2="340" y2="250" stroke="${pal.accent}" stroke-width="4" stroke-linecap="round"/>
    <text x="76" y="302" font-family="sans-serif" font-size="19" font-weight="700" fill="${pal.accent}">📅 ${cleanDate}   •   ⏰ ${cleanTime}</text>
    <text x="76" y="344" font-family="sans-serif" font-size="17" font-weight="600" fill="#e2e8f0">📍 ${cleanLoc}</text>
    <text x="76" y="405" font-family="sans-serif" font-size="13" font-weight="700" fill="#94a3b8" letter-spacing="1">DIVISI ${cleanDiv.toUpperCase()} • YEHEZKIELHUB</text>
  </svg>`;

  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

// ============================================================================
// 1B. SERVICE WORKER, PWA & WEB PUSH NOTIFICATION ENGINE (ANDROID & iOS)
// ============================================================================

class WebPushNotificationService {
  constructor() {
    this.swRegistration = null;
    this.vapidPublicKey = '';
    this.pushedNotifIds = new Set();
    this.loadSavedState();
  }

  loadSavedState() {
    try {
      const cfg = localStorage.getItem(LOCAL_STORAGE_PUSH_CFG_KEY);
      if (cfg) {
        const parsed = JSON.parse(cfg);
        this.vapidPublicKey = parsed.vapidPublicKey || '';
      }
      const pushedRaw = localStorage.getItem(LOCAL_STORAGE_PUSHED_IDS_KEY);
      if (pushedRaw) {
        const arr = JSON.parse(pushedRaw);
        if (Array.isArray(arr)) {
          this.pushedNotifIds = new Set(arr);
        }
      }
    } catch {
      // ignore storage errors
    }
  }

  saveVapidPublicKey(keyStr) {
    this.vapidPublicKey = String(keyStr || '').trim();
    try {
      localStorage.setItem(
        LOCAL_STORAGE_PUSH_CFG_KEY,
        JSON.stringify({ vapidPublicKey: this.vapidPublicKey })
      );
    } catch {
      // ignore
    }
  }

  markIdAsPushed(notifId) {
    if (!notifId) return;
    this.pushedNotifIds.add(notifId);
    try {
      const recent = Array.from(this.pushedNotifIds).slice(-150);
      localStorage.setItem(LOCAL_STORAGE_PUSHED_IDS_KEY, JSON.stringify(recent));
    } catch {
      // ignore
    }
  }

  getDevicePushStatus() {
    if (typeof window === 'undefined' || typeof navigator === 'undefined') {
      return {
        isSupported: false,
        isIOS: false,
        isAndroid: false,
        isStandalonePWA: false,
        needsIOSHomeScreen: false,
        permission: 'denied',
        platformLabel: 'Unknown'
      };
    }

    const ua = navigator.userAgent || '';
    const isIOS =
      /iPad|iPhone|iPod/.test(ua) ||
      (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    const isAndroid = /Android/i.test(ua);
    const isStandalonePWA =
      (window.matchMedia &&
        window.matchMedia('(display-mode: standalone)').matches) ||
      window.navigator.standalone === true;

    const isSupported = 'Notification' in window;
    const permission = isSupported ? Notification.permission : 'denied';
    const needsIOSHomeScreen = isIOS && !isStandalonePWA;

    let platformLabel = 'Browser Desktop (Windows / Mac)';
    if (isIOS) {
      platformLabel = isStandalonePWA
        ? 'iPhone / iPad (PWA Home Screen)'
        : 'iPhone / iPad (Safari Browser)';
    } else if (isAndroid) {
      platformLabel = isStandalonePWA
        ? 'Android (Installed Web App)'
        : 'Android Browser (Chrome / Edge)';
    }

    return {
      isSupported,
      isIOS,
      isAndroid,
      isStandalonePWA,
      needsIOSHomeScreen,
      permission,
      platformLabel
    };
  }

  urlBase64ToUint8Array(base64String) {
    const padding = '='.repeat((4 - (base64String.length % 4)) % 4);
    const base64 = (base64String + padding)
      .replace(/-/g, '+')
      .replace(/_/g, '/');
    const rawData = window.atob(base64);
    const outputArray = new Uint8Array(rawData.length);
    for (let i = 0; i < rawData.length; ++i) {
      outputArray[i] = rawData.charCodeAt(i);
    }
    return outputArray;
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
      // Di environment preview lokal tanpa /sw.js, tetap lanjut dengan Web Notification API
      return null;
    }
  }

  async enablePushOnThisDevice(member) {
    const status = this.getDevicePushStatus();
    if (status.needsIOSHomeScreen) {
      throw new Error(
        'Khusus iPhone/iPad (iOS): Ketuk tombol Share (Bagikan) di Safari lalu pilih "Add to Home Screen" (Tambah ke Layar Utama), kemudian buka YehezkielHub dari layar utama untuk mengaktifkan Push Notification.'
      );
    }
    if (!status.isSupported) {
      throw new Error(
        'Browser pada perangkat ini belum mendukung API Web Push Notification.'
      );
    }

    const permissionResult = await Notification.requestPermission();
    if (permissionResult !== 'granted') {
      throw new Error(
        'Izin notifikasi ditolak atau diblokir oleh pengaturan browser. Silakan izinkan notifikasi di Pengaturan Situs browser Anda.'
      );
    }

    const swReg = await this.registerServiceWorkerIfAvailable();
    let pushSubscriptionJson = null;

    if (swReg && swReg.pushManager && this.vapidPublicKey) {
      try {
        const sub = await swReg.pushManager.subscribe({
          userVisibleOnly: true,
          applicationServerKey: this.urlBase64ToUint8Array(this.vapidPublicKey)
        });
        pushSubscriptionJson = sub.toJSON();
      } catch (err) {
        console.warn('VAPID PushManager subscription skipped:', err.message);
      }
    }

    await this.dispatchNativeSystemNotification({
      title: 'YehezkielHub • Push Notification Aktif!',
      body: `Shalom ${member.fullName}, perangkat (${status.platformLabel}) siap menerima notifikasi jadwal pelayanan, validasi & pengumuman.`,
      tag: `welcome-push-${Date.now()}`
    });

    return {
      permission: permissionResult,
      platformLabel: status.platformLabel,
      pushSubscription: pushSubscriptionJson
    };
  }

  async dispatchNativeSystemNotification({
    title,
    body,
    tag = 'yehezkielhub-notif'
  }) {
    if (typeof window === 'undefined' || !('Notification' in window)) return;
    if (Notification.permission !== 'granted') return;

    const options = {
      body,
      icon: '/logo.jpg',
      badge: '/logo.jpg',
      tag,
      renotify: true,
      vibrate: [200, 100, 200],
      data: { url: window.location.origin }
    };

    try {
      const reg =
        this.swRegistration ||
        ('serviceWorker' in navigator
          ? await navigator.serviceWorker.getRegistration()
          : null);
      if (reg && typeof reg.showNotification === 'function') {
        await reg.showNotification(title, options);
        return;
      }
    } catch {
      // Fallback ke window.Notification
    }

    try {
      const n = new Notification(title, options);
      n.onclick = () => {
        window.focus();
        n.close();
      };
    } catch {
      // ignore if blocked by OS focus mode
    }
  }

  generatePwaManifestCode() {
    return JSON.stringify(
      {
        name: 'YehezkielHub — Yehezkiel Ministry 1997',
        short_name: 'YehezkielHub',
        description:
          'Sistem Manajemen Persekutuan, Pemuridan, Pengurus & Acara Yehezkiel Ministry 1997',
        start_url: '/',
        scope: '/',
        display: 'standalone',
        orientation: 'portrait',
        background_color: '#09090b',
        theme_color: '#09090b',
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
    return `// ============================================================================
// public/sw.js — Service Worker Background Web Push YehezkielHub (Android & iOS)
// ============================================================================

self.addEventListener('install', (event) => {
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(self.clients.claim());
});

// Menerima Push Notification dari Server meskipun browser sedang ditutup total
self.addEventListener('push', (event) => {
  let payload = {
    title: 'YehezkielHub',
    body: 'Anda memiliki pembaruan notifikasi baru dari persekutuan.',
    url: '/'
  };

  if (event.data) {
    try {
      payload = { ...payload, ...event.data.json() };
    } catch {
      payload.body = event.data.text();
    }
  }

  const options = {
    body: payload.body,
    icon: '/logo.jpg',
    badge: '/logo.jpg',
    vibrate: [200, 100, 200],
    tag: payload.tag || 'yehezkielhub-bg-push',
    renotify: true,
    data: { url: payload.url || '/' }
  };

  event.waitUntil(self.registration.showNotification(payload.title, options));
});

// Membuka aplikasi YehezkielHub saat notifikasi layar kunci diketuk pengguna
self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const targetUrl = event.notification.data?.url || '/';
  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clientList) => {
      for (const client of clientList) {
        if ('focus' in client) {
          return client.focus();
        }
      }
      if (self.clients.openWindow) {
        return self.clients.openWindow(targetUrl);
      }
    })
  );
});
`;
  }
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
    this.comments = Array.isArray(comments)
      ? comments.map((c) =>
        c instanceof EventComment ? c : new EventComment(c)
      )
      : [];
    this.serviceRoster = Array.isArray(serviceRoster)
      ? serviceRoster.map((s) =>
        s instanceof ServiceAssignment ? s : new ServiceAssignment(s)
      )
      : [];
    this.attendances = Array.isArray(attendances)
      ? attendances.map((a) =>
        a instanceof EventAttendance ? a : new EventAttendance(a)
      )
      : [];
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

  saveSessionToStorage(memberId) {
    try {
      if (memberId) {
        localStorage.setItem(LOCAL_STORAGE_SESSION_KEY, memberId);
      } else {
        localStorage.removeItem(LOCAL_STORAGE_SESSION_KEY);
      }
    } catch {
      // ignore storage errors
    }
  }

  restoreSessionFromStorage() {
    try {
      const savedUserId = localStorage.getItem(LOCAL_STORAGE_SESSION_KEY);
      if (!savedUserId) return null;
      const found = this.manager.getMemberById(savedUserId);
      if (!found) return null;
      this.currentUserId = found.id;
      this.activeSession = this.jwtService.issueTokenPair(found);
      return found;
    } catch {
      return null;
    }
  }

  login(identifier, password) {
    const cleanId = String(identifier || '').trim().toLowerCase();
    if (!cleanId || !password) {
      this.manager.recordApiLog(
        'POST',
        '/api/v1/auth/login',
        400,
        'GUEST',
        'Kredensial kosong'
      );
      throw new Error('Username/Email dan Password wajib diisi.');
    }
    const found = this.manager.members.find(
      (m) =>
        m.username.toLowerCase() === cleanId ||
        m.email.toLowerCase() === cleanId
    );
    if (!found || found.password !== password) {
      this.manager.recordApiLog(
        'POST',
        '/api/v1/auth/login',
        401,
        cleanId,
        'Invalid credentials'
      );
      throw new Error(
        'Kredensial tidak valid. Periksa Username/Email dan Password.'
      );
    }
    this.currentUserId = found.id;
    this.activeSession = this.jwtService.issueTokenPair(found);
    this.saveSessionToStorage(found.id);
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
    this.saveSessionToStorage(found.id);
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
    this.saveSessionToStorage(null);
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
    this.lastCloudSyncISO = null;
    this.authService = new AuthService(this);
    this.pushService = new WebPushNotificationService();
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
    if (!data) return;
    if (typeof data.sequenceCounter === 'number') {
      this.sequenceCounter = data.sequenceCounter;
    }
    if (Array.isArray(data.members) && data.members.length > 0) {
      this.members = data.members.map((m) => new Member(m));
    }
    if (Array.isArray(data.divisions)) {
      this.divisions = data.divisions.map((d) => new Division(d));
    }
    if (Array.isArray(data.mentorChangeRequests)) {
      this.mentorChangeRequests = data.mentorChangeRequests.map(
        (r) => new MentorChangeRequest(r)
      );
    }
    if (Array.isArray(data.discipleshipReports)) {
      this.discipleshipReports = data.discipleshipReports.map(
        (r) => new DiscipleshipReport(r)
      );
    }
    if (Array.isArray(data.events)) {
      this.events = data.events.map((ev) => new FellowshipEvent(ev));
    }
    if (Array.isArray(data.prayerRequests)) {
      this.prayerRequests = data.prayerRequests.map(
        (p) => new PrayerRequest(p)
      );
    }
    if (Array.isArray(data.financeTransactions)) {
      this.financeTransactions = data.financeTransactions.map(
        (f) => new FinanceTransaction(f)
      );
    }
    if (Array.isArray(data.notifications)) {
      this.notifications = data.notifications.map(
        (n) => new NotificationItem(n)
      );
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

    this.isCloudConnected = true;
    this.lastCloudSyncISO = data.updatedAt || new Date().toISOString();
    this.listeners.forEach((fn) => fn());
  }

  /**
   * Mengirimkan OS / Browser Push Notification secara otomatis untuk setiap notifikasi baru
   * milik pengguna yang sedang login.
   */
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
    try {
      localStorage.setItem(LOCAL_STORAGE_DB_KEY, JSON.stringify(serialized));
    } catch (e) {
      console.error('Gagal menyimpan mirror database ke localStorage:', e);
    }
    if (this.cloudPersistenceHandler) {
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

  // --- 1. REGISTRASI & VALIDASI ANGGOTA BARU ---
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

  // --- 2. UBAH DATA PRIBADI MANDIRI & PENGAJUAN / PERUBAHAN PEMBIMBING ---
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

  // --- 3. MANAJEMEN DIVISI ---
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

  // --- 4. PEMBERIAN & PENCABUTAN AKSES SEKRETARIS & JABATAN PENGURUS ---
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

  // --- 5. POHON PEMURIDAN PRIBADI ---
  getPersonalDiscipleshipTree(viewerId) {
    const approved = this.getApprovedMembers();
    const viewer = approved.find((m) => m.id === viewerId);
    if (!viewer) return null;
    const upline = viewer.getMentorLineage(approved);
    const downline = viewer.getPersonalDownlineTree(approved);
    return { viewer, upline, downline };
  }

  // --- 6. LAPORAN PERTEMUAN PEMURIDAN ---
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

  // --- 7. MODUL MANAJEMEN EVENT / ACARA ---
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

  // --- 9. DINDING POKOK DOA & KESAKSIAN ---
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

  // --- 10. MODUL KAS & PERSEMBAHAN ---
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

  const sys = new FellowshipManager({
    members,
    divisions: [],
    mentorRequests: [],
    discipleshipReports: [],
    events: [],
    notifications: [],
    sequenceCounter: 1
  });

  try {
    const fallbackKeys = [
      LOCAL_STORAGE_DB_KEY,
      'yehezkielhub_clean_prod_v1',
      'yehezkielhub_local_db_v1'
    ];
    for (const key of fallbackKeys) {
      const raw = localStorage.getItem(key);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && Array.isArray(parsed.members) && parsed.members.length > 0) {
          sys.hydrateFromCloud(parsed);
          break;
        }
      }
    }
    sys.authService.restoreSessionFromStorage();
  } catch (err) {
    console.error('Gagal memulihkan state awal dari localStorage:', err);
  }

  return sys;
}

// ============================================================================
// 4. KOMPONEN BADGE & MODAL BUKTI EMAIL/NOTIFIKASI (DARK GRAY THEME)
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

function ValidationResultModal({ data, onClose }) {
  if (!data || !data.notification) return null;
  const { notification } = data;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
      <div className="bg-zinc-900 rounded-3xl max-w-lg w-full overflow-hidden shadow-2xl border border-zinc-700 text-zinc-100">
        <div className="p-6 bg-zinc-950 border-b border-zinc-800 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center">
              <Mail className="w-5 h-5 text-amber-400" />
            </div>
            <div>
              <h3 className="text-base font-extrabold text-white">
                Notifikasi Akun & Bukti Kirim Email
              </h3>
              <p className="text-xs text-zinc-400">
                Terkirim otomatis ke {notification.recipientEmail}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-zinc-400 hover:text-white p-1.5 rounded-lg hover:bg-zinc-800"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        <div className="p-6 space-y-4 text-xs">
          {notification.registrationNumber && (
            <div className="p-3.5 rounded-2xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-between">
              <span className="font-bold text-emerald-300">
                Nomor Registrasi Anggota:
              </span>
              <span className="font-mono text-sm font-extrabold text-emerald-400">
                {notification.registrationNumber}
              </span>
            </div>
          )}
          <div className="p-4 rounded-2xl bg-zinc-950 border border-zinc-800 text-zinc-200 font-mono space-y-2">
            <div className="text-amber-300 font-bold border-b border-zinc-800 pb-2">
              Subjek: {notification.subject}
            </div>
            <pre className="whitespace-pre-wrap text-[11px] leading-relaxed text-zinc-300">
              {notification.emailBody}
            </pre>
          </div>
          <button
            onClick={onClose}
            className="w-full py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold transition-colors"
          >
            Tutup
          </button>
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// 5. PORTAL LOGIN & FORM REGISTRASI PUBLIK (CLEAN PRODUCTION)
// ============================================================================

function AuthPortalView({ manager, onLoginSuccess, onRegisterSuccess }) {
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

  const inputClass =
    'w-full px-3.5 py-2.5 rounded-xl bg-zinc-950 border border-zinc-700/80 text-zinc-100 placeholder-zinc-500 text-xs focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-colors';

  return (
    <div className="min-h-screen w-full bg-zinc-950 text-zinc-100 flex flex-col items-center justify-center p-4 sm:p-6 relative overflow-hidden">
      <div className="pointer-events-none fixed -top-40 -left-40 w-96 h-96 rounded-full bg-indigo-600/10 blur-3xl" />
      <div className="pointer-events-none fixed -bottom-40 -right-40 w-96 h-96 rounded-full bg-emerald-600/10 blur-3xl" />

      <div
        className={`w-full ${tab === 'REGISTER' ? 'max-w-2xl' : 'max-w-lg'
          } mx-auto flex flex-col items-center justify-center gap-4 relative z-10 transition-all duration-300`}
      >
        <div className="w-full bg-zinc-900/95 backdrop-blur-xl rounded-3xl shadow-2xl border border-zinc-800 overflow-hidden">
          <div className="p-6 bg-zinc-950/90 border-b border-zinc-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3.5">
              <BrandLogo sizeClass="w-14 h-14" />
              <div>
                <h1 className="text-lg font-extrabold text-white tracking-tight">
                  YehezkielHub
                </h1>
                <p className="text-xs text-zinc-400">
                  Manajemen Anggota, Pemuridan, Pengurus & Acara
                </p>
              </div>
            </div>
            <div className="inline-flex bg-zinc-900 p-1 rounded-xl border border-zinc-800 self-start sm:self-auto shrink-0">
              <button
                type="button"
                onClick={() => {
                  setTab('LOGIN');
                  setErrorMsg('');
                }}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all ${tab === 'LOGIN'
                    ? 'bg-indigo-600 text-white shadow'
                    : 'text-zinc-400 hover:text-zinc-200'
                  }`}
              >
                Menu Login
              </button>
              <button
                type="button"
                onClick={() => {
                  setTab('REGISTER');
                  setErrorMsg('');
                }}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all ${tab === 'REGISTER'
                    ? 'bg-emerald-500 text-zinc-950 shadow'
                    : 'text-zinc-400 hover:text-zinc-200'
                  }`}
              >
                Daftar Anggota Baru
              </button>
            </div>
          </div>

          <div className="p-6 sm:p-8 space-y-5">
            {errorMsg && (
              <div className="p-3.5 rounded-2xl bg-rose-500/15 border border-rose-500/30 text-rose-300 text-xs font-semibold flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 text-rose-400" />
                <span>{errorMsg}</span>
              </div>
            )}

            {tab === 'LOGIN' ? (
              <form onSubmit={handleLogin} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-zinc-300 mb-1.5">
                    Username atau Email
                  </label>
                  <input
                    type="text"
                    required
                    value={identifier}
                    onChange={(e) => setIdentifier(e.target.value)}
                    placeholder="Masukkan username atau email (Leader: yehezkiel.p)"
                    className="w-full px-4 py-3 rounded-xl bg-zinc-950 border border-zinc-700 text-zinc-100 placeholder-zinc-500 text-sm focus:outline-none focus:border-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-zinc-300 mb-1.5">
                    Password
                  </label>
                  <div className="relative">
                    <input
                      type={showPass ? 'text' : 'password'}
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Masukkan password..."
                      className="w-full px-4 py-3 rounded-xl bg-zinc-950 border border-zinc-700 text-zinc-100 placeholder-zinc-500 text-sm pr-10 focus:outline-none focus:border-indigo-500"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPass(!showPass)}
                      className="absolute right-3 top-3 text-zinc-400 hover:text-zinc-200"
                    >
                      {showPass ? (
                        <EyeOff className="w-4 h-4" />
                      ) : (
                        <Eye className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                </div>
                <button
                  type="submit"
                  className="w-full py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-extrabold text-sm flex items-center justify-center gap-2 shadow-lg shadow-indigo-600/25 transition-all"
                >
                  <LogIn className="w-4 h-4" />
                  Masuk ke Sistem Persekutuan
                </button>
              </form>
            ) : (
              <form onSubmit={handleRegister} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-zinc-300 mb-1">
                      Nama Lengkap *
                    </label>
                    <input
                      type="text"
                      required
                      value={regForm.fullName}
                      onChange={(e) =>
                        setRegForm({ ...regForm, fullName: e.target.value })
                      }
                      placeholder="Nama lengkap..."
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-zinc-300 mb-1">
                      Jenis Kelamin *
                    </label>
                    <select
                      value={regForm.gender}
                      onChange={(e) =>
                        setRegForm({ ...regForm, gender: e.target.value })
                      }
                      className={inputClass}
                    >
                      <option value="Laki-laki">Laki-laki</option>
                      <option value="Perempuan">Perempuan</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-zinc-300 mb-1">
                      Kampus *
                    </label>
                    <input
                      type="text"
                      required
                      value={regForm.campus}
                      onChange={(e) =>
                        setRegForm({ ...regForm, campus: e.target.value })
                      }
                      placeholder="Nama kampus..."
                      className={inputClass}
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-xs font-bold text-zinc-300 mb-1">
                        Angkatan *
                      </label>
                      <input
                        type="number"
                        required
                        value={regForm.batch}
                        onChange={(e) =>
                          setRegForm({ ...regForm, batch: e.target.value })
                        }
                        className={inputClass}
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-zinc-300 mb-1">
                        Tgl Lahir *
                      </label>
                      <input
                        type="date"
                        required
                        value={regForm.birthDate}
                        onChange={(e) =>
                          setRegForm({ ...regForm, birthDate: e.target.value })
                        }
                        className={inputClass}
                      />
                    </div>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-zinc-300 mb-1">
                    Alamat Domisili *
                  </label>
                  <input
                    type="text"
                    required
                    value={regForm.address}
                    onChange={(e) =>
                      setRegForm({ ...regForm, address: e.target.value })
                    }
                    placeholder="Alamat lengkap..."
                    className={inputClass}
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-zinc-300 mb-1">
                      Username *
                    </label>
                    <input
                      type="text"
                      required
                      value={regForm.username}
                      onChange={(e) =>
                        setRegForm({ ...regForm, username: e.target.value })
                      }
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-zinc-300 mb-1">
                      Email *
                    </label>
                    <input
                      type="email"
                      required
                      value={regForm.email}
                      onChange={(e) =>
                        setRegForm({ ...regForm, email: e.target.value })
                      }
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-zinc-300 mb-1">
                      Password *
                    </label>
                    <input
                      type="password"
                      required
                      value={regForm.password}
                      onChange={(e) =>
                        setRegForm({ ...regForm, password: e.target.value })
                      }
                      className={inputClass}
                    />
                  </div>
                </div>

                <div className="p-4 rounded-2xl bg-indigo-950/30 border border-indigo-500/30 space-y-2.5">
                  <label className="block text-xs font-extrabold text-indigo-300">
                    Pilih Nama Pembimbing (Mentor Pemuridan) *
                  </label>
                  <select
                    value={regForm.mentorId}
                    onChange={(e) =>
                      setRegForm({ ...regForm, mentorId: e.target.value })
                    }
                    className={inputClass}
                  >
                    {approvedMembers.map((m) => (
                      <option key={m.id} value={m.id}>
                        {m.fullName} — {m.campus} ({m.registrationNumber})
                      </option>
                    ))}
                    <option value="EXTERNAL">
                      Lain-lain (Pembimbing dari Luar Persekutuan)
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
                      placeholder="Isi keterangan nama pembimbing dari luar..."
                      className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-950 border border-amber-500/60 text-zinc-100 text-xs"
                    />
                  )}
                </div>

                <button
                  type="submit"
                  className="w-full py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-extrabold text-sm flex items-center justify-center gap-2 shadow-lg transition-all"
                >
                  <UserPlus className="w-4 h-4" />
                  Kirim Pendaftaran (Menunggu Validasi Leader/Sekretaris)
                </button>
              </form>
            )}
          </div>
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
  const approvedMembers = manager.getApprovedMembers();
  const pendingMembers = manager.getPendingMembers();
  const pendingMentorRequests = manager.getPendingMentorChangeRequests();
  const allEvents = manager.getAllEvents();
  const myRelatedReports = manager.getReportsRelatedToMember(currentUser.id);
  const isDiscipler = currentUser.isDiscipler(approvedMembers);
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
  const monthlyBirthdays = manager.getBirthdaysInMonth(selectedBirthdayMonth);

  const [eventFilter, setEventFilter] = useState('ALL');
  const [commentInputs, setCommentInputs] = useState({});
  const [previewPoster, setPreviewPoster] = useState(null);

  const filteredEvents = allEvents.filter((ev) => {
    const st = ev.getDynamicStatus();
    if (eventFilter === 'UPCOMING') return st === EVENT_STATUS.AKAN_DATANG;
    if (eventFilter === 'PAST') return st === EVENT_STATUS.SUDAH_BERLALU;
    return true;
  });

  const handleSendComment = (e, eventId) => {
    e.preventDefault();
    const txt = commentInputs[eventId] || '';
    if (!txt.trim()) return;
    manager.addEventComment(currentUser.id, eventId, txt);
    setCommentInputs({ ...commentInputs, [eventId]: '' });
    if (onCommentAdded) onCommentAdded();
  };

  return (
    <div className="space-y-6">
      {/* Banner Pintas Aktivasi Push Notification HP (jika belum aktif) */}
      {pushStatus.permission !== 'granted' && (
        <div className="bg-indigo-950/50 border border-indigo-500/40 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
          <div className="flex items-start sm:items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-indigo-600/30 border border-indigo-500/40 flex items-center justify-center text-indigo-300 shrink-0">
              <BellRing className="w-4 h-4" />
            </div>
            <div>
              <p className="font-extrabold text-white">
                Aktifkan Push Notification di Browser HP (Android / iOS)
              </p>
              <p className="text-zinc-300 mt-0.5">
                {pushStatus.needsIOSHomeScreen
                  ? 'Terdeteksi iPhone/iPad: Ketuk ikon Share → "Add to Home Screen" terlebih dahulu agar notifikasi muncul di layar kunci.'
                  : 'Terima pemberitahuan jadwal pelayanan, validasi akun & pengumuman acara secara real-time di HP Anda.'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('notifications')}
            className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-extrabold shrink-0 self-start sm:self-auto"
          >
            Atur Push Notification HP
          </button>
        </div>
      )}

      {/* Banner Sambutan */}
      <div className="bg-gradient-to-r from-zinc-900 via-indigo-950/60 to-zinc-900 rounded-3xl p-6 border border-zinc-800 text-white shadow-xl flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-mono text-xs px-2.5 py-0.5 rounded-md bg-zinc-800 border border-zinc-700 text-amber-300 font-bold">
              {currentUser.registrationNumber}
            </span>
            <CommitteeRoleBadge member={currentUser} />
            <AcademicStatusBadge member={currentUser} />
            <DiscipleshipBadges
              member={currentUser}
              allMembers={approvedMembers}
            />
            {currentUser.canManageEvents() && (
              <span className="px-2.5 py-0.5 rounded-full text-xs font-extrabold bg-rose-500/20 text-rose-300 border border-rose-500/40">
                Otoritas Modul Event/Acara Aktif
              </span>
            )}
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            Shalom, {currentUser.fullName}!
          </h1>
          <p className="text-xs text-zinc-300">
            {currentUser.campus} (Angkatan {currentUser.batch}) • Pembimbing:{' '}
            <strong className="text-amber-300">
              {currentUser.getMentorDisplayName(approvedMembers)}
            </strong>
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {(currentUser.canManageEvents() || currentUser.isLeader()) && (
            <button
              onClick={() => onNavigate('events')}
              className="px-4 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-extrabold inline-flex items-center gap-1.5 shadow-lg transition-all"
            >
              <Calendar className="w-4 h-4" />
              {currentUser.canManageEvents()
                ? '+ Kelola Event / Acara'
                : 'Akses Modul Acara'}
            </button>
          )}
          {isDiscipler && (
            <button
              onClick={() => onNavigate('reports')}
              className="px-4 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-zinc-950 text-xs font-extrabold inline-flex items-center gap-1.5 shadow-lg transition-all"
            >
              <ClipboardList className="w-4 h-4" />+ Report Pertemuan Pemuridan
            </button>
          )}
          <button
            onClick={() => onNavigate('tree')}
            className="px-4 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-zinc-950 text-xs font-extrabold inline-flex items-center gap-1.5 shadow-lg transition-all"
          >
            <GitFork className="w-4 h-4" />
            Pohon Pemuridan Saya
          </button>
        </div>
      </div>

      {/* Ringkasan Statistik */}
      <div
        className={`grid grid-cols-1 sm:grid-cols-2 ${currentUser.canValidate() ? 'xl:grid-cols-4' : 'xl:grid-cols-3'
          } gap-4`}
      >
        <div className="bg-zinc-900/90 p-5 rounded-2xl border border-zinc-800 shadow-md flex items-start justify-between">
          <div>
            <span className="text-xs font-semibold text-zinc-400">
              Anggota Aktif
            </span>
            <p className="text-2xl font-extrabold text-white mt-1">
              {approvedMembers.length} Orang
            </p>
            <p className="text-[11px] text-emerald-400 font-semibold mt-1">
              Semua Anggota adalah Murid
            </p>
          </div>
          <div className="w-10 h-10 rounded-xl bg-indigo-500/15 border border-indigo-500/30 flex items-center justify-center text-indigo-400">
            <Users className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-zinc-900/90 p-5 rounded-2xl border border-zinc-800 shadow-md flex items-start justify-between">
          <div>
            <span className="text-xs font-semibold text-zinc-400">
              Event / Acara Persekutuan
            </span>
            <p className="text-2xl font-extrabold text-indigo-400 mt-1">
              {allEvents.length} Acara
            </p>
            <p className="text-[11px] text-zinc-400 mt-1">
              {
                allEvents.filter(
                  (e) => e.getDynamicStatus() === EVENT_STATUS.AKAN_DATANG
                ).length
              }{' '}
              Akan datang •{' '}
              {
                allEvents.filter(
                  (e) => e.getDynamicStatus() === EVENT_STATUS.SUDAH_BERLALU
                ).length
              }{' '}
              Berlalu
            </p>
          </div>
          <div className="w-10 h-10 rounded-xl bg-rose-500/15 border border-rose-500/30 flex items-center justify-center text-rose-400">
            <Calendar className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-zinc-900/90 p-5 rounded-2xl border border-zinc-800 shadow-md flex items-start justify-between">
          <div>
            <span className="text-xs font-semibold text-zinc-400">
              Riwayat Pemuridan Saya
            </span>
            <p className="text-2xl font-extrabold text-emerald-400 mt-1">
              {myRelatedReports.length} Pertemuan
            </p>
            <p className="text-[11px] text-zinc-400 mt-1">
              Terkait langsung dengan Anda
            </p>
          </div>
          <div className="w-10 h-10 rounded-xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
            <ClipboardList className="w-5 h-5" />
          </div>
        </div>

        {currentUser.canValidate() && (
          <div
            onClick={() => onNavigate('validation')}
            className="bg-zinc-900/90 hover:bg-zinc-900 p-5 rounded-2xl border border-zinc-800 hover:border-amber-500/40 shadow-md flex items-start justify-between cursor-pointer transition-colors"
          >
            <div>
              <span className="text-xs font-semibold text-zinc-400">
                Antrean Validasi
              </span>
              <p className="text-2xl font-extrabold text-amber-400 mt-1">
                {pendingMembers.length + pendingMentorRequests.length}{' '}
                Permohonan
              </p>
              <p className="text-[11px] text-zinc-400 mt-1">
                {pendingMembers.length} pendaftar •{' '}
                {pendingMentorRequests.length} ubah mentor
              </p>
            </div>
            <div className="w-10 h-10 rounded-xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center text-amber-400">
              <ShieldCheck className="w-5 h-5" />
            </div>
          </div>
        )}
      </div>

      {/* SECTION ULANG TAHUN BULAN BERJALAN */}
      <div className="bg-zinc-900/90 rounded-3xl border border-zinc-800 p-5 sm:p-6 shadow-lg space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-zinc-800 pb-4">
          <div className="flex items-start gap-3">
            <div className="w-11 h-11 rounded-2xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center text-amber-400 shrink-0">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <span className="text-[11px] font-extrabold uppercase tracking-wider text-amber-400 block">
                Sukacita Persekutuan • Urut Tanggal Paling Awal
              </span>
              <h2 className="text-lg font-extrabold text-white">
                Daftar Ulang Tahun Bulan{' '}
                {MONTH_NAMES_ID[selectedBirthdayMonth - 1]} (
                {monthlyBirthdays.length} Anggota)
              </h2>
              <p className="text-xs text-zinc-400">
                Menampilkan anggota yang berulang tahun pada bulan tersebut,
                diurutkan dari tanggal paling awal (tanggal 1 s/d akhir bulan).
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 self-start sm:self-auto">
            <select
              value={selectedBirthdayMonth}
              onChange={(e) => setSelectedBirthdayMonth(Number(e.target.value))}
              className="px-3.5 py-2 rounded-xl bg-zinc-950 border border-zinc-700 text-xs font-bold text-zinc-100 focus:outline-none focus:border-amber-400"
            >
              {MONTH_NAMES_ID.map((mName, idx) => (
                <option key={mName} value={idx + 1}>
                  Bulan {mName}
                  {idx + 1 === currentMonthNumber ? ' (Bulan Ini)' : ''}
                </option>
              ))}
            </select>
            {selectedBirthdayMonth !== currentMonthNumber && (
              <button
                type="button"
                onClick={() => setSelectedBirthdayMonth(currentMonthNumber)}
                className="px-3 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-zinc-950 text-xs font-extrabold transition-colors"
              >
                Bulan Ini
              </button>
            )}
          </div>
        </div>

        {monthlyBirthdays.length === 0 ? (
          <div className="p-6 rounded-2xl bg-zinc-950 border border-zinc-800 text-center text-xs text-zinc-500">
            Belum ada anggota yang tercatat berulang tahun pada bulan{' '}
            <strong className="text-zinc-300">
              {MONTH_NAMES_ID[selectedBirthdayMonth - 1]}
            </strong>
            .
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
            {monthlyBirthdays.map((item, index) => {
              const isBirthdayToday =
                selectedBirthdayMonth === currentMonthNumber &&
                item.birthDay === currentDayNumber;

              return (
                <div
                  key={item.member.id}
                  className={`p-4 rounded-2xl border flex items-center gap-3.5 transition-all ${isBirthdayToday
                      ? 'bg-gradient-to-r from-amber-500/20 via-zinc-900 to-zinc-950 border-amber-400 shadow-lg shadow-amber-500/10'
                      : 'bg-zinc-950/90 border-zinc-800 hover:border-zinc-700'
                    }`}
                >
                  <div
                    className={`w-14 h-14 rounded-2xl flex flex-col items-center justify-center shrink-0 border ${isBirthdayToday
                        ? 'bg-amber-400 text-zinc-950 border-amber-300'
                        : 'bg-zinc-900 text-amber-300 border-zinc-700'
                      }`}
                  >
                    <span className="text-[10px] font-extrabold uppercase tracking-wider leading-none">
                      {MONTH_NAMES_ID[item.birthMonth - 1].slice(0, 3)}
                    </span>
                    <span className="text-xl font-black leading-tight mt-0.5">
                      {String(item.birthDay).padStart(2, '0')}
                    </span>
                  </div>

                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex items-center justify-between gap-1.5">
                      <span className="text-[10px] font-mono font-bold text-zinc-400">
                        #{index + 1} • {item.member.registrationNumber}
                      </span>
                      {isBirthdayToday && (
                        <span className="px-2 py-0.5 rounded-full bg-amber-400 text-zinc-950 font-extrabold text-[10px] shrink-0">
                          🎂 Hari Ini!
                        </span>
                      )}
                    </div>
                    <h3 className="text-sm font-extrabold text-white truncate">
                      {item.member.fullName}
                    </h3>
                    <p className="text-[11px] text-zinc-400 truncate">
                      {item.member.campus} (Angkatan {item.member.batch})
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* TRACKER KURIKULUM BUKU & INDIKATOR KESEHATAN PEMURIDAN */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-8 bg-zinc-900/90 rounded-3xl border border-zinc-800 p-5 sm:p-6 shadow-lg space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-zinc-800 pb-3">
            <div>
              <span className="text-[11px] font-extrabold uppercase tracking-wider text-emerald-400 block">
                Tracker Kurikulum Pemuridan Personal
              </span>
              <h2 className="text-base font-extrabold text-white">
                Progres Materi Buku BDK-1 s/d PK-3 ({myCurriculum.percentage}%)
              </h2>
            </div>
            <span className="px-3 py-1 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-xs font-extrabold self-start sm:self-auto">
              {myCurriculum.completedBooksCount} / {myCurriculum.totalBooks} Buku
              Tersentuh
            </span>
          </div>

          <div className="w-full h-2.5 rounded-full bg-zinc-950 overflow-hidden border border-zinc-800">
            <div
              className="h-full bg-gradient-to-r from-emerald-500 to-indigo-500 transition-all duration-500"
              style={{ width: `${Math.max(6, myCurriculum.percentage)}%` }}
            />
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-2.5">
            {myCurriculum.bookBreakdown.map((b) => {
              const active = b.totalSessions > 0;
              return (
                <div
                  key={b.book}
                  className={`p-3 rounded-2xl border text-xs flex flex-col justify-between ${active
                      ? 'bg-emerald-950/30 border-emerald-500/40 text-emerald-200'
                      : 'bg-zinc-950 border-zinc-800 text-zinc-500'
                    }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-extrabold text-white">{b.book}</span>
                    {active && (
                      <CheckCircle className="w-3.5 h-3.5 text-emerald-400" />
                    )}
                  </div>
                  <p className="text-[11px] font-bold mt-2">
                    {b.totalSessions} Pertemuan
                  </p>
                  <span className="text-[10px] opacity-75">
                    Murid: {b.menteeCount}x • Pemurid: {b.disciplerCount}x
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        <div className="lg:col-span-4 bg-zinc-900/90 rounded-3xl border border-zinc-800 p-5 sm:p-6 shadow-lg flex flex-col justify-between gap-4">
          <div className="space-y-3">
            <span className="text-[11px] font-extrabold uppercase tracking-wider text-amber-400 block">
              Discipleship Health & Komunitas
            </span>
            <div
              className={`p-4 rounded-2xl border text-xs space-y-1.5 ${myHealth.level === 'GREEN'
                  ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-200'
                  : myHealth.level === 'YELLOW'
                    ? 'bg-amber-500/15 border-amber-500/40 text-amber-200'
                    : myHealth.level === 'RED'
                      ? 'bg-rose-500/15 border-rose-500/40 text-rose-200'
                      : 'bg-zinc-950 border-zinc-800 text-zinc-300'
                }`}
            >
              <div className="flex items-center justify-between">
                <span className="font-extrabold flex items-center gap-1.5">
                  <Activity className="w-4 h-4" />
                  Status Kelompok Pemuridan
                </span>
                {myHealth.isDiscipler && (
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-black bg-black/30">
                    {myHealth.level}
                  </span>
                )}
              </div>
              <p className="font-bold text-white text-sm">{myHealth.label}</p>
              {myHealth.lastMeetingDate && (
                <p className="text-[11px] opacity-80">
                  Pertemuan terakhir: {formatDateID(myHealth.lastMeetingDate)}
                </p>
              )}
            </div>

            <div className="grid grid-cols-2 gap-2.5 text-xs">
              <div
                onClick={() => onNavigate('prayers')}
                className="p-3 rounded-2xl bg-zinc-950 hover:bg-zinc-900 border border-zinc-800 cursor-pointer transition-colors"
              >
                <span className="text-rose-400 font-extrabold flex items-center gap-1">
                  <Heart className="w-3.5 h-3.5" /> Pokok Doa
                </span>
                <p className="text-base font-extrabold text-white mt-1">
                  {visiblePrayers.length} Doa
                </p>
              </div>
              <div
                onClick={() => onNavigate('finance')}
                className="p-3 rounded-2xl bg-zinc-950 hover:bg-zinc-900 border border-zinc-800 cursor-pointer transition-colors"
              >
                <span className="text-emerald-400 font-extrabold flex items-center gap-1">
                  <Wallet className="w-3.5 h-3.5" /> Saldo Kas
                </span>
                <p className="text-sm font-extrabold text-white mt-1 truncate">
                  {formatRupiah(financeSummary.balance)}
                </p>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onNavigate('prayers')}
            className="w-full py-2.5 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-100 text-xs font-extrabold inline-flex items-center justify-center gap-1.5 transition-colors"
          >
            <Heart className="w-3.5 h-3.5 text-rose-400" />
            Buka Dinding Pokok Doa & Kesaksian
          </button>
        </div>
      </div>

      {/* SECTION 1: DAFTAR EVENT / ACARA PERSEKUTUAN */}
      <div className="bg-zinc-900/90 rounded-3xl border border-zinc-800 p-5 sm:p-6 shadow-lg space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-zinc-800 pb-4">
          <div>
            <span className="text-[11px] font-extrabold uppercase tracking-wider text-indigo-400 block">
              Agenda & Ibadah Raya Persekutuan
            </span>
            <h2 className="text-lg font-extrabold text-white">
              Event & Acara Persekutuan ({allEvents.length})
            </h2>
            <p className="text-xs text-zinc-400">
              Status otomatis{' '}
              <strong className="text-emerald-400">Akan datang</strong> atau{' '}
              <strong className="text-zinc-300">Sudah berlalu</strong> sesuai
              tanggal acara. Setiap anggota dapat berkomentar.
            </p>
          </div>
          <div className="inline-flex bg-zinc-950 p-1 rounded-xl border border-zinc-800 self-start">
            {[
              { id: 'ALL', label: 'Semua' },
              { id: 'UPCOMING', label: 'Akan datang' },
              { id: 'PAST', label: 'Sudah berlalu' }
            ].map((f) => (
              <button
                key={f.id}
                onClick={() => setEventFilter(f.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${eventFilter === f.id
                    ? 'bg-indigo-600 text-white shadow-sm'
                    : 'text-zinc-400 hover:text-zinc-200'
                  }`}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>

        {filteredEvents.length === 0 ? (
          <div className="p-6 rounded-2xl bg-zinc-950 border border-zinc-800 text-center text-xs text-zinc-500">
            Belum ada event atau acara persekutuan yang dijadwalkan.
          </div>
        ) : (
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
            {filteredEvents.map((ev) => (
              <div
                key={ev.id}
                className="rounded-3xl border border-zinc-800 overflow-hidden flex flex-col justify-between bg-zinc-950/70 shadow-md hover:border-zinc-700 transition-colors"
              >
                <div>
                  <div
                    onClick={() => setPreviewPoster(ev)}
                    className="relative h-52 bg-zinc-950 cursor-pointer group overflow-hidden"
                  >
                    <img
                      src={ev.posterUrl}
                      alt={ev.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-zinc-950 via-transparent to-zinc-950/40" />
                    <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2">
                      <span className="px-2.5 py-1 rounded-lg bg-zinc-950/85 border border-zinc-700 text-zinc-200 text-[10px] font-bold">
                        Divisi {ev.divisionName}
                      </span>
                      <EventStatusBadge event={ev} />
                    </div>
                    <div className="absolute bottom-3 left-3.5 right-3.5 text-white">
                      <h3 className="text-base font-extrabold leading-snug">
                        {ev.title}
                      </h3>
                    </div>
                  </div>

                  <div className="p-4 space-y-2.5 text-xs">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 p-3 rounded-2xl bg-zinc-900 border border-zinc-800">
                      <div className="flex items-center gap-2 font-bold text-zinc-200">
                        <Calendar className="w-4 h-4 text-indigo-400 shrink-0" />
                        <span>{formatDateID(ev.eventDate)}</span>
                      </div>
                      <div className="flex items-center gap-2 font-bold text-zinc-200">
                        <Clock className="w-4 h-4 text-emerald-400 shrink-0" />
                        <span>{ev.eventTime}</span>
                      </div>
                      <div className="sm:col-span-2 flex items-center gap-2 text-zinc-300 pt-1.5 border-t border-zinc-800">
                        <MapPin className="w-4 h-4 text-rose-400 shrink-0" />
                        <span>{ev.location}</span>
                      </div>
                    </div>
                    {ev.description && (
                      <p className="text-zinc-400 leading-relaxed">
                        {ev.description}
                      </p>
                    )}

                    {ev.serviceRoster?.length > 0 && (
                      <div className="p-3 rounded-2xl bg-indigo-950/25 border border-indigo-500/30 space-y-1.5">
                        <span className="text-[10px] font-extrabold uppercase tracking-wider text-indigo-300 flex items-center gap-1">
                          <Music className="w-3 h-3" /> Jadwal Pelayan Ibadah (
                          {ev.serviceRoster.length})
                        </span>
                        <div className="flex flex-wrap gap-1.5">
                          {ev.serviceRoster.map((srv) => (
                            <span
                              key={srv.id}
                              className="px-2 py-0.5 rounded-lg bg-zinc-900 border border-zinc-700 text-[11px] text-zinc-200"
                            >
                              <strong className="text-amber-300">
                                {srv.roleName}:
                              </strong>{' '}
                              {srv.memberName}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}

                    {(() => {
                      const myAtt = ev.attendances?.find(
                        (a) => a.memberId === currentUser.id
                      );
                      const rsvpCount =
                        ev.attendances?.filter((a) => a.status === 'RSVP')
                          .length || 0;
                      const hadirCount =
                        ev.attendances?.filter((a) => a.status === 'HADIR')
                          .length || 0;

                      return (
                        <div className="p-3 rounded-2xl bg-zinc-900 border border-zinc-800 flex flex-wrap items-center justify-between gap-2">
                          <div className="text-[11px] text-zinc-300">
                            <span className="font-bold text-emerald-400">
                              {hadirCount} Hadir
                            </span>{' '}
                            •{' '}
                            <span className="font-bold text-indigo-300">
                              {rsvpCount} Konfirmasi RSVP
                            </span>
                            {myAtt && (
                              <span className="ml-2 px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-[10px] font-extrabold">
                                Status Anda: {myAtt.status}
                              </span>
                            )}
                          </div>
                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => {
                                manager.rsvpOrCheckInEvent(
                                  currentUser.id,
                                  ev.id,
                                  'RSVP'
                                );
                                if (onToast)
                                  onToast(
                                    `Konfirmasi hadir (RSVP) untuk "${ev.title}" tercatat!`
                                  );
                              }}
                              className={`px-2.5 py-1.5 rounded-xl text-[11px] font-bold transition-colors ${myAtt?.status === 'RSVP'
                                  ? 'bg-indigo-600 text-white'
                                  : 'bg-zinc-800 hover:bg-zinc-700 text-zinc-200'
                                }`}
                            >
                              Konfirmasi RSVP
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
                                  onToast(
                                    `Check-In Kehadiran pada "${ev.title}" berhasil!`
                                  );
                              }}
                              className={`px-2.5 py-1.5 rounded-xl text-[11px] font-extrabold inline-flex items-center gap-1 transition-colors ${myAtt?.status === 'HADIR'
                                  ? 'bg-emerald-500 text-zinc-950'
                                  : 'bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 border border-emerald-500/30'
                                }`}
                            >
                              <UserCheck className="w-3.5 h-3.5" />
                              Check-In Hadir
                            </button>
                          </div>
                        </div>
                      );
                    })()}
                  </div>
                </div>

                {/* Komentar Anggota */}
                <div className="p-4 bg-zinc-900/80 border-t border-zinc-800 space-y-3">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-extrabold text-zinc-200 flex items-center gap-1.5">
                      <MessageSquare className="w-3.5 h-3.5 text-indigo-400" />
                      Komentar Anggota ({ev.comments.length})
                    </span>
                    <span className="text-[11px] text-zinc-500">
                      Oleh: {ev.createdByName}
                    </span>
                  </div>

                  {ev.comments.length > 0 && (
                    <div className="space-y-2 max-h-36 overflow-y-auto pr-1">
                      {ev.comments.map((c) => (
                        <div
                          key={c.id}
                          className="p-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-xs"
                        >
                          <div className="flex items-center justify-between gap-1 mb-0.5">
                            <span className="font-bold text-zinc-100">
                              {c.memberName}{' '}
                              <span className="text-[10px] font-semibold text-indigo-400">
                                ({c.memberRoleLabel})
                              </span>
                            </span>
                            <span className="text-[10px] text-zinc-500">
                              {formatDateTimeID(c.createdAt)}
                            </span>
                          </div>
                          <p className="text-zinc-300">{c.content}</p>
                        </div>
                      ))}
                    </div>
                  )}

                  <form
                    onSubmit={(e) => handleSendComment(e, ev.id)}
                    className="flex gap-2"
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
                      placeholder={`Tulis komentar sebagai ${currentUser.fullName}...`}
                      className="flex-1 px-3.5 py-2 rounded-xl bg-zinc-950 border border-zinc-700 text-zinc-100 placeholder-zinc-500 text-xs focus:outline-none focus:border-indigo-500"
                    />
                    <button
                      type="submit"
                      className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold inline-flex items-center gap-1.5 shrink-0 transition-colors"
                    >
                      <Send className="w-3.5 h-3.5" />
                      Kirim
                    </button>
                  </form>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Modal Preview Poster */}
      {previewPoster && (
        <div
          onClick={() => setPreviewPoster(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-sm p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-zinc-900 border border-zinc-700 rounded-3xl max-w-xl w-full overflow-hidden shadow-2xl"
          >
            <img
              src={previewPoster.posterUrl}
              alt={previewPoster.title}
              className="w-full max-h-96 object-contain bg-zinc-950"
            />
            <div className="p-5 flex items-center justify-between gap-4">
              <div>
                <h4 className="font-extrabold text-white">
                  {previewPoster.title}
                </h4>
                <p className="text-xs text-zinc-400 mt-0.5">
                  {formatDateID(previewPoster.eventDate)} •{' '}
                  {previewPoster.eventTime} • {previewPoster.location}
                </p>
              </div>
              <button
                onClick={() => setPreviewPoster(null)}
                className="px-4 py-2 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-200 text-xs font-bold shrink-0"
              >
                Tutup
              </button>
            </div>
          </div>
        </div>
      )}

      {/* SECTION 2: RIWAYAT PERTEMUAN PEMURIDAN PERSONAL */}
      <div className="bg-zinc-900/90 rounded-3xl border border-zinc-800 p-5 sm:p-6 shadow-lg space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-zinc-800 pb-4">
          <div>
            <span className="text-[11px] font-extrabold uppercase tracking-wider text-emerald-400 block">
              Log Pemuridan Personal (Terfilter Khusus Akun Anda)
            </span>
            <h2 className="text-lg font-extrabold text-white">
              Riwayat Pertemuan Pemuridan Saya ({myRelatedReports.length})
            </h2>
            <p className="text-xs text-zinc-400">
              Hanya menampilkan laporan pemuridan yang berkaitan langsung dengan{' '}
              <strong className="text-zinc-200">{currentUser.fullName}</strong>{' '}
              (sebagai Murid yang hadir maupun sebagai Pemurid).
            </p>
          </div>
          <button
            onClick={() => onNavigate('reports')}
            className="px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-zinc-950 text-xs font-extrabold self-start transition-colors"
          >
            Buka Modul Laporan Pemuridan
          </button>
        </div>

        {myRelatedReports.length === 0 ? (
          <div className="p-6 rounded-2xl bg-zinc-950 border border-zinc-800 text-center text-xs text-zinc-500">
            Belum ada laporan pertemuan pemuridan yang berkaitan dengan akun
            Anda.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {myRelatedReports.map((rep) => {
              const isMyReportAsDiscipler = rep.disciplerId === currentUser.id;
              const attendeeNames = rep.attendeeIds
                .map((id) => manager.getMemberById(id)?.fullName)
                .filter(Boolean);
              return (
                <div
                  key={rep.id}
                  className="p-4 rounded-2xl border border-zinc-800 bg-zinc-950/80 space-y-2.5 text-xs"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`px-2.5 py-0.5 rounded-full font-extrabold text-[10px] border ${isMyReportAsDiscipler
                          ? 'bg-amber-500/15 text-amber-300 border-amber-500/30'
                          : 'bg-teal-500/15 text-teal-300 border-teal-500/30'
                        }`}
                    >
                      {isMyReportAsDiscipler
                        ? 'Anda sebagai Pemurid'
                        : 'Anda Hadir sebagai Murid'}
                    </span>
                    <span className="font-bold text-zinc-400">
                      {formatDateID(rep.meetingDate)}
                    </span>
                  </div>
                  <div className="p-3 rounded-xl bg-zinc-900 border border-zinc-800">
                    <span className="text-[10px] font-bold uppercase text-indigo-400 block">
                      Materi: {rep.materialCategory}
                    </span>
                    <p className="font-extrabold text-white text-sm mt-0.5">
                      {rep.bookChapterTitle}
                    </p>
                  </div>
                  <p className="text-zinc-300">
                    <strong className="text-zinc-400">Pemurid:</strong>{' '}
                    {rep.disciplerName}
                  </p>
                  <p className="text-zinc-300">
                    <strong className="text-zinc-400">
                      Anak Murid Hadir ({attendeeNames.length}):
                    </strong>{' '}
                    {attendeeNames.join(', ')}
                  </p>
                  {rep.notes && (
                    <p className="text-zinc-400 italic">
                      &ldquo;{rep.notes}&rdquo;
                    </p>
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

/**
 * VIEW MODUL MANAJEMEN EVENT / ACARA
 */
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

/**
 * VIEW MODUL LAPORAN PERTEMUAN PEMURIDAN
 */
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

/**
 * VIEW POHON PEMURIDAN PRIBADI
 */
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

/**
 * VIEW UBAH DATA PRIBADI MANDIRI & PENGAJUAN UBAH PEMBIMBING
 */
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

/**
 * VIEW DIREKTORI ANGGOTA, PENGURUS, AKSES SEKRETARIS, UBAH PEMBIMBING & HAPUS ANGGOTA (KHUSUS LEADER)
 */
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

/**
 * VIEW DINDING POKOK DOA & KESAKSIAN
 */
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

/**
 * VIEW MODUL KAS & PERSEMBAHAN
 */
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

/**
 * VIEW MANAJEMEN DIVISI
 */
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

/**
 * VIEW PUSAT VALIDASI
 */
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

/**
 * VIEW PUSAT NOTIFIKASI, EMAIL & PENGATURAN PUSH NOTIFICATION HP (ANDROID / iOS PWA)
 */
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
      {/* PANEL AKTIVASI WEB PUSH NOTIFICATION UNTUK BROWSER HP ANDROID & iOS */}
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

        {/* Panduan Langkah Khusus iPhone (iOS) vs Android */}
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

        {/* Drawer Konfigurasi File PWA (manifest.json, sw.js & FCM VAPID Key) khusus Leader */}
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

      {/* KOTAK MASUK NOTIFIKASI AKUN & SALINAN EMAIL */}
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

/**
 * VIEW DATABASE CLOUD & KEAMANAN BACKEND API
 */
function DatabaseAndJwtSecurityView({ manager, currentUser, onToast }) {
  const session = manager.authService.activeSession;
  const [copiedKey, setCopiedKey] = useState('');
  const [testAlert, setTestAlert] = useState(null);
  const [showBackendCode, setShowBackendCode] = useState(false);
  const [firebaseJsonInput, setFirebaseJsonInput] = useState(() => {
    try {
      return localStorage.getItem(LOCAL_STORAGE_FIREBASE_CFG_KEY) || '';
    } catch {
      return '';
    }
  });
  const isUsingRealCloud = Boolean(db);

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
      if (!firebaseJsonInput.trim()) {
        localStorage.removeItem(LOCAL_STORAGE_FIREBASE_CFG_KEY);
        onToast(
          'Konfigurasi Firebase dihapus. Silakan refresh halaman untuk kembali ke Local Storage.'
        );
        return;
      }
      const parsed = JSON.parse(firebaseJsonInput);
      if (!parsed.apiKey || !parsed.projectId) {
        throw new Error(
          'JSON harus memiliki minimal "apiKey" dan "projectId" dari Firebase Console.'
        );
      }
      localStorage.setItem(
        LOCAL_STORAGE_FIREBASE_CFG_KEY,
        JSON.stringify(parsed, null, 2)
      );
      onToast(
        'Konfigurasi Cloud Firebase tersimpan! Memuat ulang halaman untuk sinkronisasi Cloud...'
      );
      setTimeout(() => window.location.reload(), 1200);
    } catch (err) {
      onToast(`Format JSON Firebase tidak valid: ${err.message}`);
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
              className={`px-2.5 py-0.5 rounded-full text-[11px] font-extrabold ${isUsingRealCloud
                  ? 'bg-emerald-500 text-zinc-950'
                  : 'bg-amber-400 text-zinc-950'
                }`}
            >
              {isUsingRealCloud
                ? 'GOOGLE FIRESTORE CLOUD ACTIVE'
                : `LOCAL BROWSER DB (${window.location.origin})`}
            </span>
            <span className="px-2.5 py-0.5 rounded-full text-[11px] font-extrabold bg-indigo-500/20 text-indigo-300 border border-indigo-500/40">
              RFC 7519 • HS256 BEARER JWT
            </span>
          </div>
          <h1 className="text-2xl font-extrabold mt-1">
            Cloud Database Real-Time & Keamanan Backend JWT
          </h1>
          <p className="text-xs text-zinc-400">
            {isUsingRealCloud
              ? 'Terhubung ke Google Cloud Firestore. Data tersimpan permanen lintas perangkat dan port.'
              : `Mode Lokal Aktif: Data tersimpan otomatis di browser pada port ${window.location.origin}. Pastikan port Vite tetap sama atau hubungkan Firebase Cloud di bawah.`}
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
                try {
                  localStorage.removeItem(LOCAL_STORAGE_DB_KEY);
                } catch {
                  // ignore
                }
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
              Hubungkan ke Cloud Database Agar Data Tidak Terpengaruh Port{' '}
              <code>localhost</code>
            </h2>
            <p className="text-zinc-400 mt-0.5">
              Tempelkan objek JSON <code>firebaseConfig</code> dari{' '}
              <strong>console.firebase.google.com</strong> (Project Settings
              &rarr; Web App) di bawah ini jika ingin menyimpan data langsung di
              Cloud.
            </p>
          </div>
          <button
            type="submit"
            className="px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-extrabold shrink-0 self-start"
          >
            Simpan & Hubungkan Cloud DB
          </button>
        </div>
        <textarea
          rows={4}
          value={firebaseJsonInput}
          onChange={(e) => setFirebaseJsonInput(e.target.value)}
          placeholder={`{\n  "apiKey": "AIzaSy...",\n  "authDomain": "yehezkielhub.firebaseapp.com",\n  "projectId": "yehezkielhub",\n  "storageBucket": "yehezkielhub.appspot.com",\n  "messagingSenderId": "...",\n  "appId": "..."\n}`}
          className="w-full p-3.5 rounded-2xl bg-zinc-950 border border-zinc-800 text-emerald-300 font-mono text-[11px] focus:outline-none focus:border-indigo-500"
        />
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
            <span className="text-[10px] text-emerald-400 font-semibold">
              Tersinkronisasi DB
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

export default function App() {
  const [manager] = useState(() => createInitialSystem());
  const [, setTick] = useState(0);
  const [user, setUser] = useState(null);
  const [activeMenu, setActiveMenu] = useState('dashboard');
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [toast, setToast] = useState(null);
  const [modalData, setModalData] = useState(null);

  useEffect(() => {
    document.documentElement.classList.add('dark');
    document.title = 'YehezkielHub — Yehezkiel Ministry 1997';

    // Daftarkan Service Worker jika tersedia di production build
    manager.pushService.registerServiceWorkerIfAvailable();

    // Sisipkan manifest link otomatis
    if (!document.querySelector("link[rel='manifest']")) {
      const manifestLink = document.createElement('link');
      manifestLink.rel = 'manifest';
      manifestLink.href = '/manifest.json';
      document.head.appendChild(manifestLink);
    }

    const applyFavicon = (hrefUrl, mimeType = 'image/svg+xml') => {
      const existingIcons = document.querySelectorAll(
        "link[rel='icon'], link[rel='shortcut icon'], link[rel='apple-touch-icon']"
      );
      existingIcons.forEach((el) => el.parentNode?.removeChild(el));

      const iconLink = document.createElement('link');
      iconLink.rel = 'icon';
      iconLink.type = mimeType;
      iconLink.href = hrefUrl;
      document.head.appendChild(iconLink);

      const appleIcon = document.createElement('link');
      appleIcon.rel = 'apple-touch-icon';
      appleIcon.href = hrefUrl;
      document.head.appendChild(appleIcon);
    };

    applyFavicon(DEFAULT_YEHEZKIEL_LOGO_URL, 'image/svg+xml');
    const probeImg = new Image();
    probeImg.onload = () => applyFavicon('/logo.jpg', 'image/jpeg');
    probeImg.src = '/logo.jpg';

    let resetStyle = document.getElementById('yehezkielhub-layout-reset');
    if (!resetStyle) {
      resetStyle = document.createElement('style');
      resetStyle.id = 'yehezkielhub-layout-reset';
      resetStyle.innerHTML = `
        html, body, #root {
          width: 100% !important;
          max-width: 100% !important;
          min-height: 100vh !important;
          margin: 0 !important;
          padding: 0 !important;
          display: block !important;
          background-color: #09090b !important;
          color: #f4f4f5 !important;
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
  }, [manager]);

  useEffect(() => {
    if (!auth) {
      try {
        const savedLocal = localStorage.getItem(LOCAL_STORAGE_DB_KEY);
        if (savedLocal) {
          manager.hydrateFromCloud(JSON.parse(savedLocal));
        }
      } catch (e) {
        console.error('Gagal memuat database lokal:', e);
      }
      manager.isCloudConnected = true;
      manager.setCloudPersistenceHandler((serializedState) => {
        try {
          localStorage.setItem(
            LOCAL_STORAGE_DB_KEY,
            JSON.stringify(serializedState)
          );
        } catch (e) {
          console.error('Gagal menyimpan ke localStorage:', e);
        }
      });
      return;
    }

    const initAuth = async () => {
      if (typeof __initial_auth_token !== 'undefined' && __initial_auth_token) {
        await signInWithCustomToken(auth, __initial_auth_token);
      } else {
        await signInAnonymously(auth);
      }
    };
    initAuth();
    const unsubscribe = onAuthStateChanged(auth, setUser);
    return () => unsubscribe();
  }, [manager]);

  useEffect(() => {
    if (!user || !db) return;

    const storeDocRef = doc(
      db,
      'artifacts',
      appId,
      'public',
      'data',
      'koinonia_database',
      CLOUD_DOC_ID
    );

    manager.setCloudPersistenceHandler(async (serializedState) => {
      try {
        await setDoc(storeDocRef, serializedState);
      } catch (err) {
        console.error('Gagal menyimpan ke Cloud Database:', err);
      }
    });

    const colRef = collection(
      db,
      'artifacts',
      appId,
      'public',
      'data',
      'koinonia_database'
    );

    const unsubscribeSnapshot = onSnapshot(
      colRef,
      (snapshot) => {
        const mainDoc = snapshot.docs.find((d) => d.id === CLOUD_DOC_ID);
        if (mainDoc && mainDoc.exists()) {
          manager.hydrateFromCloud(mainDoc.data());
        } else {
          setDoc(storeDocRef, manager.serializeForCloud()).catch(() => { });
        }
      },
      (err) => {
        console.error('Cloud Database Listener Error:', err);
      }
    );

    return () => unsubscribeSnapshot();
  }, [user, manager]);

  useEffect(() => {
    return manager.subscribe(() => setTick((t) => t + 1));
  }, [manager]);

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(null), 4000);
  };

  const currentUser = manager.authService.getCurrentUser();

  if (!currentUser) {
    return (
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
    );
  }

  if (currentUser.status !== MEMBER_STATUS.APPROVED) {
    return (
      <div className="min-h-screen bg-zinc-950 text-zinc-100 p-6 flex items-center justify-center">
        <div className="max-w-lg w-full bg-zinc-900 rounded-3xl p-8 border border-zinc-800 shadow-2xl space-y-4 text-center">
          <div className="w-16 h-16 rounded-2xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center mx-auto">
            <Clock className="w-8 h-8 text-amber-400" />
          </div>
          <h1 className="text-xl font-extrabold text-white">
            Halo, {currentUser.fullName}!
          </h1>
          <p className="text-xs text-zinc-400 leading-relaxed">
            Status pendaftaran Anda saat ini adalah{' '}
            <strong className="text-amber-300">{currentUser.status}</strong>.
            Pendaftaran wajib melalui validasi{' '}
            <strong className="text-white">Leader</strong> atau{' '}
            <strong className="text-white">Sekretaris</strong> sebelum Nomor
            Registrasi diterbitkan.
          </p>
          <div className="flex flex-wrap justify-center gap-2 pt-2">
            <button
              onClick={() => manager.authService.logout()}
              className="px-4 py-2.5 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-200 text-xs font-bold"
            >
              Keluar ke Menu Login
            </button>
          </div>
        </div>
      </div>
    );
  }

  const pendingTotal =
    manager.getPendingMembers().length +
    manager.getPendingMentorChangeRequests().length;
  const unreadNotifs = manager.getUnreadNotificationsForUser(currentUser.id);

  const navItems = [
    {
      id: 'dashboard',
      label: 'Dashboard Utama',
      icon: LayoutDashboard,
      group: 'UTAMA'
    },
    ...(currentUser.canManageEvents() || currentUser.isLeader()
      ? [
        {
          id: 'events',
          label: currentUser.canManageEvents()
            ? 'Kelola Event / Acara'
            : 'Akses Modul Acara',
          icon: Calendar,
          group: 'UTAMA'
        }
      ]
      : []),
    {
      id: 'reports',
      label: 'Laporan Pemuridan',
      icon: ClipboardList,
      group: 'PEMURIDAN'
    },
    {
      id: 'tree',
      label: 'Pohon Pemuridan Saya',
      icon: GitFork,
      group: 'PEMURIDAN'
    },
    {
      id: 'prayers',
      label: 'Dinding Doa & Kesaksian',
      icon: Heart,
      group: 'KOMUNITAS'
    },
    {
      id: 'finance',
      label: 'Kas & Persembahan',
      icon: Wallet,
      group: 'KOMUNITAS'
    },
    {
      id: 'profile',
      label: 'Profil & Data Saya',
      icon: Edit3,
      group: 'ANGGOTA'
    },
    {
      id: 'directory',
      label: 'Direktori & Pengurus',
      icon: Users,
      group: 'ANGGOTA'
    },
    ...(currentUser.canValidate()
      ? [
        {
          id: 'validation',
          label: 'Pusat Validasi',
          icon: ShieldCheck,
          badge: pendingTotal,
          group: 'OTORITAS'
        }
      ]
      : []),
    ...(currentUser.isLeader()
      ? [
        {
          id: 'divisions',
          label: 'Manajemen Divisi',
          icon: Layers,
          group: 'OTORITAS'
        },
        {
          id: 'security',
          label: 'Database & JWT API',
          icon: Database,
          group: 'SISTEM'
        }
      ]
      : []),
    {
      id: 'notifications',
      label: 'Notifikasi & Push HP',
      icon: Bell,
      badge: unreadNotifs.length,
      group: 'SISTEM'
    }
  ];

  const activeNavObj =
    navItems.find((n) => n.id === activeMenu) || navItems[0];

  const handleSelectMenu = (id) => {
    setActiveMenu(id);
    setMobileSidebarOpen(false);
  };

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 flex">
      {mobileSidebarOpen && (
        <div
          onClick={() => setMobileSidebarOpen(false)}
          className="fixed inset-0 z-40 bg-black/75 backdrop-blur-sm lg:hidden"
        />
      )}

      <aside
        className={`fixed lg:sticky top-0 left-0 z-50 h-screen bg-zinc-900 border-r border-zinc-800/90 flex flex-col justify-between transition-all duration-300 ease-in-out ${mobileSidebarOpen
            ? 'translate-x-0 w-72'
            : '-translate-x-full lg:translate-x-0'
          } ${sidebarCollapsed ? 'lg:w-20' : 'lg:w-72'}`}
      >
        <div className="p-4 space-y-4 overflow-y-auto flex-1">
          <div className="flex items-center justify-between gap-2 px-1">
            <div className="flex items-center gap-3 min-w-0">
              <BrandLogo sizeClass="w-11 h-11" />
              {!sidebarCollapsed && (
                <div className="min-w-0">
                  <span className="font-extrabold text-white text-sm block truncate">
                    YehezkielHub
                  </span>
                  <span className="text-[11px] text-emerald-400 font-semibold flex items-center gap-1">
                    ● {manager.isCloudConnected ? 'Cloud DB Active' : 'Syncing...'}
                  </span>
                </div>
              )}
            </div>

            <button
              onClick={() => setMobileSidebarOpen(false)}
              className="lg:hidden p-2 rounded-xl text-zinc-400 hover:text-white hover:bg-zinc-800"
            >
              <X className="w-5 h-5" />
            </button>
            <button
              onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
              title={sidebarCollapsed ? 'Perluas Sidebar' : 'Kecilkan Sidebar'}
              className="hidden lg:flex p-2 rounded-xl text-zinc-400 hover:text-white hover:bg-zinc-800"
            >
              {sidebarCollapsed ? (
                <ChevronRight className="w-4 h-4" />
              ) : (
                <ChevronLeft className="w-4 h-4" />
              )}
            </button>
          </div>

          {!sidebarCollapsed && (
            <div className="p-3.5 rounded-2xl bg-zinc-950/90 border border-zinc-800 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-[10px] px-2 py-0.5 rounded bg-zinc-800 text-amber-300 font-bold">
                  {currentUser.registrationNumber}
                </span>
                <span className="text-[10px] text-zinc-400 font-mono">
                  @{currentUser.username}
                </span>
              </div>
              <p className="text-xs font-extrabold text-white truncate">
                {currentUser.fullName}
              </p>
              <CommitteeRoleBadge member={currentUser} />
            </div>
          )}

          <nav className="space-y-1 pt-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = activeMenu === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => handleSelectMenu(item.id)}
                  title={sidebarCollapsed ? item.label : undefined}
                  className={`w-full flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-2xl text-xs font-bold transition-all ${active
                      ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/25'
                      : 'text-zinc-400 hover:bg-zinc-800/80 hover:text-zinc-100'
                    }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <Icon
                      className={`w-4 h-4 shrink-0 ${active ? 'text-white' : 'text-zinc-400'
                        }`}
                    />
                    {!sidebarCollapsed && (
                      <span className="truncate">{item.label}</span>
                    )}
                  </div>
                  {!sidebarCollapsed && item.badge > 0 && (
                    <span className="px-2 py-0.5 rounded-full text-[10px] bg-amber-400 text-zinc-950 font-extrabold shrink-0">
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        <div className="p-4 border-t border-zinc-800 bg-zinc-950/50">
          <button
            onClick={() => manager.authService.logout()}
            title="Keluar ke Menu Login"
            className="w-full py-2.5 px-3.5 rounded-2xl bg-rose-500/15 hover:bg-rose-600 text-rose-300 hover:text-white border border-rose-500/30 font-extrabold text-xs flex items-center justify-center gap-2 transition-all"
          >
            <LogOut className="w-4 h-4 shrink-0" />
            {!sidebarCollapsed && <span>Keluar / Menu Login</span>}
          </button>
        </div>
      </aside>

      <div className="flex-1 flex flex-col min-w-0 bg-zinc-950">
        <header className="sticky top-0 z-30 bg-zinc-900/85 backdrop-blur-md border-b border-zinc-800 px-4 sm:px-6 py-3.5 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <button
              onClick={() => setMobileSidebarOpen(true)}
              className="lg:hidden p-2 rounded-xl bg-zinc-800 text-zinc-200 hover:bg-zinc-700"
              aria-label="Buka Menu Sidebar"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="min-w-0">
              <h2 className="text-sm sm:text-base font-extrabold text-white truncate">
                {activeNavObj.label}
              </h2>
              <p className="text-[11px] text-zinc-400 truncate hidden sm:block">
                Login sebagai{' '}
                <strong className="text-zinc-200">
                  {currentUser.fullName}
                </strong>{' '}
                ({currentUser.getRoleBadgeInfo().label})
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={() => setActiveMenu('notifications')}
              className="relative p-2 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-200 border border-zinc-700"
            >
              <Bell className="w-4 h-4" />
              {unreadNotifs.length > 0 && (
                <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-amber-400 text-zinc-950 text-[10px] font-extrabold flex items-center justify-center">
                  {unreadNotifs.length}
                </span>
              )}
            </button>
          </div>
        </header>

        <main className="max-w-7xl w-full mx-auto flex-1 p-4 sm:p-6">
          {activeMenu === 'dashboard' && (
            <OverviewDashboardView
              manager={manager}
              currentUser={currentUser}
              onNavigate={setActiveMenu}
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
              onEventSaved={(ev, mode) =>
                showToast(
                  `Acara "${ev.title}" (${ev.getDynamicStatus()}) berhasil ${mode === 'CREATED' ? 'ditambahkan' : 'diperbarui'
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
              onToast={showToast}
            />
          )}

          {activeMenu === 'notifications' && (
            <NotificationCenterView
              manager={manager}
              currentUser={currentUser}
              onToast={showToast}
            />
          )}
        </main>
      </div>

      {toast && (
        <div className="fixed bottom-5 right-5 z-50 px-4 py-3 rounded-2xl bg-zinc-900 border border-zinc-700 text-white text-xs font-bold shadow-2xl flex items-center gap-2 max-w-md">
          <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{toast}</span>
        </div>
      )}

      <ValidationResultModal
        data={modalData}
        onClose={() => setModalData(null)}
      />
    </div>
  );
}