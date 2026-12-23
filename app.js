
import {
  initializeApp
} from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js';

import {
  getAuth,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut
} from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js';

import {
  getFirestore,
  doc,
  getDoc
} from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js';

import { firebaseConfig } from './firebase-config.js';

// ==========================================
// ELEMENT WEBSITE
// ==========================================

const loginView = document.querySelector('#loginView');
const appView = document.querySelector('#appView');
const loginForm = document.querySelector('#loginForm');
const loginMessage = document.querySelector('#loginMessage');
const logoutBtn = document.querySelector('#logoutBtn');

const navItems = [
  ['dashboard', 'Dashboard'],
  ['guardians', 'Data Wali'],
  ['students', 'Data Santri'],
  ['announcements', 'Pengumuman'],
  ['schedule', 'Jadwal'],
  ['attendance', 'Kehadiran'],
  ['dues', 'Iuran'],
  ['aspirations', 'Aspirasi'],
  ['documents', 'Dokumen'],
  ['media', 'Dokumentasi'],
  ['users', 'Manajemen Akun']
];

let auth;
let db;
let currentProfile = null;
let processingLogin = false;

// ==========================================
// PESAN
// ==========================================

function showMessage(message) {
  loginMessage.textContent = message;
}

// ==========================================
// NAVIGASI
// ==========================================

function renderNavigation(profile) {
  const permissions = profile.permissions || {};

  const allowed = navItems.filter(([key]) => {
    if (key === 'dashboard') return true;

    if (profile.role === 'super_admin') return true;

    return permissions[key]?.view === true;
  });

  function makeNavigation(target) {
    if (!target) return;

    target.innerHTML = '';

    allowed.forEach(([key, label], index) => {
      const button = document.createElement('button');

      button.className = 'nav-item';
      if (index === 0) button.classList.add('active');

      button.textContent = label;

      button.addEventListener('click', () => {
        openPage(key, label);
      });

      target.appendChild(button);
    });
  }

  makeNavigation(document.querySelector('#navigation'));
  makeNavigation(document.querySelector('#mobileNav'));

  openPage('dashboard', 'Dashboard');
}

// ==========================================
// MEMBUKA HALAMAN
// ==========================================

function openPage(key, label) {
  document.querySelector('#pageTitle').textContent = label;

  document.querySelectorAll('.nav-item').forEach(button => {
    button.classList.toggle(
      'active',
      button.textContent === label
    );
  });

  const content = document.querySelector('#pageContent');

  content.innerHTML = `
    <h2>${label}</h2>
    <p>
      Modul ini disiapkan untuk tahap implementasi berikutnya.
      Data hanya akan ditampilkan setelah fungsi modul dan
      aturan akses selesai diuji.
    </p>
    <p class="notice">
      Jangan gunakan data pribadi atau data pembayaran asli
      sebelum pengujian keamanan selesai.
    </p>
  `;
}

// ==========================================
// MEMERIKSA PROFIL PENGGUNA
// ==========================================

async function enter(user) {
  try {
    showMessage('Memeriksa profil akun...');

    const profileRef = doc(db, 'users', user.uid);
    const profileSnapshot = await getDoc(profileRef);

    if (!profileSnapshot.exists()) {
      console.error('Profil tidak ditemukan:', {
        uid: user.uid,
        projectId: firebaseConfig.projectId
      });

      await signOut(auth);

      showMessage(
        'Profil belum ditemukan. Pastikan dokumen users menggunakan UID akun ini.'
      );

      return;
    }

    const profile = profileSnapshot.data();

    if (profile.active !== true) {
      await signOut(auth);

      showMessage(
        'Akun belum aktif. Hubungi Admin Utama.'
      );

      return;
    }

    if (!profile.role) {
      await signOut(auth);

      showMessage(
        'Peran akun belum ditentukan. Hubungi administrator.'
      );

      return;
    }

    currentProfile = profile;

    loginView.classList.add('hidden');
    appView.classList.remove('hidden');

    const userInfo = document.querySelector('#userInfo');

    if (userInfo) {
      userInfo.textContent =
        `${profile.displayName || user.email} · ${profile.role}`;
    }

    renderNavigation(profile);

    showMessage('');

    console.log('Login berhasil:', {
      uid: user.uid,
      role: profile.role
    });

  } catch (error) {
    console.error('Kesalahan membaca profil:', error);

    if (error.code === 'permission-denied' ||
        error.code === 'firestore/permission-denied') {
      showMessage(
        'Akses Firestore ditolak. Periksa Firestore Security Rules.'
      );
    } else {
      showMessage(
        'Gagal memuat profil: ' +
        (error.code || error.message)
      );
    }

    throw error;
  }
}

// ==========================================
// INISIALISASI FIREBASE
// ==========================================

try {
  if (
    !firebaseConfig.apiKey ||
    firebaseConfig.apiKey === 'ISI_API_KEY' ||
    !firebaseConfig.projectId ||
    firebaseConfig.projectId === 'ISI_PROJECT_ID'
  ) {
    throw new Error(
      'Konfigurasi Firebase belum lengkap.'
    );
  }

  const firebaseApp = initializeApp(firebaseConfig);

  auth = getAuth(firebaseApp);
  db = getFirestore(firebaseApp);

  onAuthStateChanged(auth, async user => {
    if (user) {
      try {
        await enter(user);
      } catch (error) {
        console.error('Proses autentikasi gagal:', error);
      }
    } else {
      currentProfile = null;

      loginView.classList.remove('hidden');
      appView.classList.add('hidden');
    }
  });

} catch (error) {
  console.error('Firebase initialization error:', error);
  showMessage(error.message);
}

// ==========================================
// FORM LOGIN
// ==========================================

loginForm.addEventListener('submit', async event => {
  event.preventDefault();

  if (!auth || processingLogin) return;

  const email = document.querySelector('#email').value.trim();
  const password = document.querySelector('#password').value;

  if (!email || !password) {
    showMessage('Email dan kata sandi wajib diisi.');
    return;
  }

  processingLogin = true;
  showMessage('Memproses login...');

  try {
    await signInWithEmailAndPassword(
      auth,
      email,
      password
    );

  } catch (error) {
    console.error('Login error:', error);

    const messages = {
      'auth/invalid-credential':
        'Email atau kata sandi salah.',
      'auth/user-not-found':
        'Akun tidak ditemukan.',
      'auth/wrong-password':
        'Kata sandi salah.',
      'auth/invalid-email':
        'Format email tidak valid.',
      'auth/too-many-requests':
        'Terlalu banyak percobaan. Coba lagi nanti.',
      'auth/network-request-failed':
        'Koneksi internet bermasalah.'
    };

    showMessage(
      messages[error.code] ||
      'Login gagal: ' + error.code
    );

  } finally {
    processingLogin = false;
  }
});

// ==========================================
// LOGOUT
// ==========================================

if (logoutBtn) {
  logoutBtn.addEventListener('click', async () => {
    try {
      await signOut(auth);
      currentProfile = null;
      showMessage('');

    } catch (error) {
      console.error('Logout error:', error);
      showMessage('Gagal keluar dari akun.');
    }
  });
}
