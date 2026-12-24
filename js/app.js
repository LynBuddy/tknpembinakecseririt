import { db } from "./firebase-config.js";
import {
  collection,
  doc,
  onSnapshot,
  query,
  orderBy
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

// State Global Website Publik
const state = {
  currentPage: "beranda",
  selectedRombel: null,
  galeriFilter: "Semua",
  firestoreError: null,
  profil: {
    heroImage: "https://images.unsplash.com/photo-1587654780291-39c9404d746b?auto=format&fit=crop&w=1400&q=80",
    sambutanKepsek: "Om Swastiastu, Selamat datang di portal resmi TK Negeri Pembina Kecamatan Seririt. Kami berkomitmen menghadirkan lingkungan belajar yang aman, hangat, dan menyenangkan agar setiap anak tumbuh optimal sesuai potensi uniknya melalui pendekatan bermain sambil belajar.",
    namaKepsek: "Ni Made Sri Wahyuni, S.Pd.AUD",
    fotoKepsek: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=400&q=80",
    sejarah: "TK Negeri Pembina Kecamatan Seririt didirikan sebagai satuan pendidikan anak usia dini percontohan di wilayah Kecamatan Seririt, Kabupaten Buleleng. Sejak berdiri, sekolah ini terus berinovasi dalam layanan pendidikan holistik integratif yang memadukan Kurikulum Merdeka dengan nilai karakter dan budaya Bali.",
    visi: "Terwujudnya Peserta Didik Usia Dini yang Berkarakter Mulia, Cerdas, Ceria, Mandiri, dan Berbudaya Berdasarkan Tri Hita Karana.",
    misi: [
      "Menyelenggarakan pembelajaran aktif yang berpusat pada anak melalui kegiatan bermain bermakna.",
      "Menanamkan nilai keimanan, budi pekerti luhur, dan cinta budaya lokal sejak dini.",
      "Menciptakan lingkungan sekolah yang aman, ramah anak, sehat, dan inklusif.",
      "Membangun kemitraan harmonis antara sekolah, orang tua, dan masyarakat."
    ],
    strukturImg: "https://images.unsplash.com/photo-1503676260728-1c00da094a0b?auto=format&fit=crop&w=1000&q=80"
  },
  gtk: [],
  rombel: {
    A: {
      kode: "A",
      nama: "Kelompok A (Usia 4–5 Tahun)",
      waliKelas: "Ni Putu Ayu Lestari, S.Pd",
      fotoWali: "https://images.unsplash.com/photo-1580894732444-8ecded7900cd?auto=format&fit=crop&w=400&q=80",
      laki: 11,
      perempuan: 12,
      deskripsi: "Fokus pada pengenalan kemandirian dasar, motorik halus dan kasar, sosialisasi teman sebaya, serta eksplorasi sensorik melalui permainan kreatif.",
      galeri: [
        "https://images.unsplash.com/photo-1503454537195-1dcabb73ffb9?auto=format&fit=crop&w=600&q=80",
        "https://images.unsplash.com/photo-1516627145497-ae6968895b74?auto=format&fit=crop&w=600&q=80"
      ]
    },
    B1: {
      kode: "B1",
      nama: "Kelompok B1 (Usia 5–6 Tahun)",
      waliKelas: "Kadek Devi Purnama, S.Pd",
      fotoWali: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=400&q=80",
      laki: 13,
      perempuan: 12,
      deskripsi: "Mengembangkan kesiapan bersekolah (pra-literasi dan pra-numerasi menyenangkan), proyek sains sederhana, dan kerja sama tim.",
      galeri: [
        "https://images.unsplash.com/photo-1588072432836-e10032774350?auto=format&fit=crop&w=600&q=80"
      ]
    },
    B2: {
      kode: "B2",
      nama: "Kelompok B2 (Usia 5–6 Tahun)",
      waliKelas: "Komang Triana Dewi, S.Pd",
      fotoWali: "https://images.unsplash.com/photo-1551836022-d5d88e9218df?auto=format&fit=crop&w=400&q=80",
      laki: 12,
      perempuan: 13,
      deskripsi: "Menstimulasi kreativitas seni, ekspresi bahasa, bercerita, serta pengenalan budaya lokal Bali melalui permainan tradisional.",
      galeri: [
        "https://images.unsplash.com/photo-1560785496-3c9d27877182?auto=format&fit=crop&w=600&q=80"
      ]
    },
    B3: {
      kode: "B3",
      nama: "Kelompok B3 (Usia 5–6 Tahun)",
      waliKelas: "Luh Putu Eka Sari, S.Pd",
      fotoWali: "https://images.unsplash.com/photo-1594744803329-e58b31de8bf5?auto=format&fit=crop&w=400&q=80",
      laki: 14,
      perempuan: 11,
      deskripsi: "Penguatan karakter mandiri, tanggung jawab, eksplorasi alam sekitar sekolah, dan proyek berbasis minat anak.",
      galeri: [
        "https://images.unsplash.com/photo-1540479859555-17af45c78602?auto=format&fit=crop&w=600&q=80"
      ]
    }
  },
  fasilitas: [],
  program: [],
  pengumuman: [],
  berita: [],
  galeri: []
};

function escapeHtml(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function safeMediaUrl(url, fallback = "") {
  const raw = String(url ?? "").trim();
  if (!raw) return fallback;
  if (/^(https?:\/\/|\/|\.\/|\.\.\/)/i.test(raw)) return raw;
  return fallback;
}

function refreshIcons() {
  if (window.lucide && typeof window.lucide.createIcons === "function") {
    window.lucide.createIcons();
  }
}

function handleSnapshotError(channel, err) {
  console.error(`[Firestore ${channel}]`, err);
  state.firestoreError = err?.code || "unavailable";
  renderPage();
}

// Inisialisasi Listener Real-Time Firebase (dengan error callback)
function initRealtimeListeners() {
  onSnapshot(
    doc(db, "settings", "profil"),
    (snap) => {
      if (snap.exists()) {
        state.profil = { ...state.profil, ...snap.data() };
        state.firestoreError = null;
        renderPage();
      }
    },
    (err) => handleSnapshotError("profil", err)
  );

  onSnapshot(
    query(collection(db, "gtk"), orderBy("urutan", "asc")),
    (snap) => {
      state.gtk = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
      renderPage();
    },
    (err) => handleSnapshotError("gtk", err)
  );

  onSnapshot(
    collection(db, "rombel"),
    (snap) => {
      snap.forEach((d) => {
        if (state.rombel[d.id]) {
          state.rombel[d.id] = { ...state.rombel[d.id], ...d.data() };
        }
      });
      renderPage();
    },
    (err) => handleSnapshotError("rombel", err)
  );

  onSnapshot(
    collection(db, "fasilitas"),
    (snap) => {
      state.fasilitas = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
      renderPage();
    },
    (err) => handleSnapshotError("fasilitas", err)
  );

  onSnapshot(
    collection(db, "program"),
    (snap) => {
      state.program = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
      renderPage();
    },
    (err) => handleSnapshotError("program", err)
  );

  onSnapshot(
    query(collection(db, "pengumuman"), orderBy("createdAt", "desc")),
    (snap) => {
      state.pengumuman = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
      renderPage();
    },
    (err) => handleSnapshotError("pengumuman", err)
  );

  onSnapshot(
    query(collection(db, "berita"), orderBy("createdAt", "desc")),
    (snap) => {
      state.berita = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
      renderPage();
    },
    (err) => handleSnapshotError("berita", err)
  );

  onSnapshot(
    query(collection(db, "galeri"), orderBy("createdAt", "desc")),
    (snap) => {
      state.galeri = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
      renderPage();
    },
    (err) => handleSnapshotError("galeri", err)
  );
}

function setMobileMenuOpen(open) {
  const menu = document.getElementById("mobile-menu");
  const btn = document.getElementById("mobile-menu-btn");
  if (menu) menu.classList.toggle("hidden", !open);
  if (btn) btn.setAttribute("aria-expanded", String(Boolean(open)));
}

// Navigasi SPA
window.navigateTo = function (page, subParam = null) {
  state.currentPage = page || "beranda";
  state.selectedRombel = subParam;
  setMobileMenuOpen(false);

  document.querySelectorAll(".nav-link").forEach((el) => {
    el.classList.toggle("active", el.dataset.nav === state.currentPage);
  });

  window.scrollTo({ top: 0, behavior: "smooth" });
  renderPage();
};

const mobileBtn = document.getElementById("mobile-menu-btn");
if (mobileBtn && !mobileBtn.dataset.appBound) {
  mobileBtn.dataset.appBound = "true";
  mobileBtn.addEventListener("click", () => {
    const menu = document.getElementById("mobile-menu");
    const nextOpen = menu ? menu.classList.contains("hidden") : false;
    setMobileMenuOpen(nextOpen);
  });
}

// Render Utama Berdasarkan Menu Aktif
function renderPage() {
  const container = document.getElementById("app-content");
  if (!container) return;

  switch (state.currentPage) {
    case "beranda":
      container.innerHTML = renderBeranda();
      break;
    case "profil":
      container.innerHTML = renderProfil();
      break;
    case "gtk":
      container.innerHTML = renderGTK();
      break;
    case "rombel":
      container.innerHTML = state.selectedRombel
        ? renderRombelDetail(state.selectedRombel)
        : renderRombelList();
      break;
    case "fasilitas":
      container.innerHTML = renderFasilitas();
      break;
    case "program":
      container.innerHTML = renderProgram();
      break;
    case "pengumuman":
      container.innerHTML = renderPengumuman();
      break;
    case "berita":
      container.innerHTML = renderBerita();
      break;
    case "galeri":
      container.innerHTML = renderGaleri();
      break;
    default:
      container.innerHTML = renderBeranda();
  }
  refreshIcons();
}

/* ==================== TEMPLATE HALAMAN ==================== */

function renderBeranda() {
  const rombelList = Object.values(state.rombel);
  const latestInfo = state.pengumuman.slice(0, 3);
  const latestBerita = state.berita.slice(0, 3);
  const heroImg = safeMediaUrl(
    state.profil.heroImage,
    "https://images.unsplash.com/photo-1587654780291-39c9404d746b?auto=format&fit=crop&w=1400&q=80"
  );
  const kepsekImg = safeMediaUrl(
    state.profil.fotoKepsek,
    "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=400&q=80"
  );

  return `
    <div class="page-section space-y-14">
      <!-- Hero Banner -->
      <section class="relative rounded-3xl overflow-hidden bg-sky-900 shadow-xl">
        <img src="${heroImg}" alt="Gedung TK Negeri Pembina Seririt" class="w-full h-[380px] sm:h-[460px] object-cover opacity-55" />
        <div class="absolute inset-0 bg-gradient-to-t from-slate-900/90 via-slate-900/40 to-transparent flex items-end p-6 sm:p-12">
          <div class="max-w-2xl text-white space-y-4">
            <span class="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-500/90 text-white text-xs font-bold tracking-wide">
              <i data-lucide="sparkles" class="w-4 h-4"></i> Ramah Anak • Ceria • Berkarakter
            </span>
            <h1 class="text-3xl sm:text-5xl font-black leading-tight">Selamat Datang di TK Negeri Pembina Kec. Seririt</h1>
            <p class="text-slate-200 text-sm sm:text-base leading-relaxed">
              Tempat bertumbuh, bermain sambil belajar, dan mengembangkan kreativitas buah hati tercinta dengan penuh kasih sayang.
            </p>
            <div class="pt-2 flex flex-wrap gap-3">
              <button type="button" onclick="navigateTo('pengumuman')" class="px-6 py-3 rounded-2xl bg-sky-500 hover:bg-sky-400 text-white font-bold text-sm shadow-lg transition flex items-center gap-2">
                <i data-lucide="megaphone" class="w-4 h-4"></i> Info SPMB &amp; Pengumuman
              </button>
              <button type="button" onclick="navigateTo('profil')" class="px-6 py-3 rounded-2xl bg-white/15 hover:bg-white/25 backdrop-blur-md text-white font-bold text-sm transition">
                Mengenal Sekolah Kami
              </button>
            </div>
          </div>
        </div>
      </section>

      <!-- Sambutan Kepala Sekolah -->
      <section class="kids-card p-6 sm:p-10 flex flex-col md:flex-row items-center gap-8">
        <img src="${kepsekImg}" alt="Kepala Sekolah" class="w-36 h-36 sm:w-44 sm:h-44 rounded-3xl object-cover border-4 border-sky-100 shadow-md shrink-0" />
        <div class="space-y-3 text-center md:text-left">
          <span class="text-xs font-extrabold uppercase tracking-wider text-sky-600 bg-sky-50 px-3 py-1 rounded-full">Sambutan Kepala Sekolah</span>
          <h2 class="text-2xl font-extrabold text-slate-800">${escapeHtml(state.profil.namaKepsek)}</h2>
          <p class="text-slate-600 leading-relaxed text-sm sm:text-base italic">"${escapeHtml(state.profil.sambutanKepsek)}"</p>
        </div>
      </section>

      <!-- Ringkasan Rombongan Belajar -->
      <section class="space-y-6">
        <div class="flex flex-wrap justify-between items-end gap-4">
          <div>
            <span class="text-xs font-extrabold uppercase tracking-wider text-emerald-600">Layanan Pendidikan</span>
            <h2 class="text-2xl sm:text-3xl font-extrabold text-slate-800">Rombongan Belajar Kami</h2>
          </div>
          <button type="button" onclick="navigateTo('rombel')" class="text-sm font-bold text-sky-600 hover:text-sky-700 flex items-center gap-1">
            Lihat Semua Kelas <i data-lucide="arrow-right" class="w-4 h-4"></i>
          </button>
        </div>
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          ${rombelList.map((r) => `
            <div onclick="navigateTo('rombel', '${escapeHtml(r.kode)}')" class="kids-card p-6 cursor-pointer group">
              <div class="w-12 h-12 rounded-2xl bg-sky-100 text-sky-700 font-black text-xl flex items-center justify-center mb-4 group-hover:bg-sky-600 group-hover:text-white transition">
                ${escapeHtml(r.kode)}
              </div>
              <h3 class="font-extrabold text-lg text-slate-800 mb-1">${escapeHtml(r.nama)}</h3>
              <p class="text-xs text-slate-500 mb-3">Wali: <strong class="text-slate-700">${escapeHtml(r.waliKelas)}</strong></p>
              <div class="pt-3 border-t border-slate-100 flex justify-between items-center text-xs font-bold text-emerald-600">
                <span>${Number(r.laki || 0) + Number(r.perempuan || 0)} Peserta Didik</span>
                <span class="group-hover:translate-x-1 transition">Detail →</span>
              </div>
            </div>
          `).join("")}
        </div>
      </section>

      <!-- Sorotan Pengumuman & Berita Terbaru -->
      <section class="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <!-- Pengumuman -->
        <div class="space-y-4">
          <div class="flex justify-between items-center">
            <h2 class="text-xl font-extrabold text-slate-800 flex items-center gap-2">
              <span class="p-2 rounded-xl bg-amber-100 text-amber-600"><i data-lucide="bell" class="w-5 h-5"></i></span>
              Pengumuman &amp; Info SPMB
            </h2>
            <button type="button" onclick="navigateTo('pengumuman')" class="text-xs font-bold text-sky-600 hover:underline">Semua Info</button>
          </div>
          ${latestInfo.length ? latestInfo.map((item) => `
            <div onclick="openItemModal('pengumuman', '${escapeHtml(item.id)}')" class="kids-card p-5 cursor-pointer flex justify-between items-center gap-4">
              <div>
                <span class="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-sky-50 text-sky-700">${escapeHtml(item.kategori || "Info Resmi")}</span>
                <h3 class="font-bold text-slate-800 mt-1.5">${escapeHtml(item.judul)}</h3>
                <p class="text-xs text-slate-400 mt-1">${escapeHtml(item.tanggal || "Terbaru")}</p>
              </div>
              <i data-lucide="chevron-right" class="w-5 h-5 text-slate-400 shrink-0"></i>
            </div>
          `).join("") : `
            <div class="kids-card p-6 text-sm text-slate-500">Belum ada pengumuman terbaru. Silakan cek berkala untuk informasi SPMB.</div>
          `}
        </div>

        <!-- Berita Kegiatan -->
        <div class="space-y-4">
          <div class="flex justify-between items-center">
            <h2 class="text-xl font-extrabold text-slate-800 flex items-center gap-2">
              <span class="p-2 rounded-xl bg-emerald-100 text-emerald-600"><i data-lucide="newspaper" class="w-5 h-5"></i></span>
              Berita Kegiatan Terbaru
            </h2>
            <button type="button" onclick="navigateTo('berita')" class="text-xs font-bold text-sky-600 hover:underline">Semua Berita</button>
          </div>
          ${latestBerita.length ? latestBerita.map((b) => {
            const thumb = safeMediaUrl(
              b.fileType === "image" ? b.fileUrl : "",
              "https://images.unsplash.com/photo-1503454537195-1dcabb73ffb9?auto=format&fit=crop&w=300&q=80"
            );
            return `
              <div onclick="openItemModal('berita', '${escapeHtml(b.id)}')" class="kids-card p-4 cursor-pointer flex gap-4 items-center">
                <img src="${thumb}" alt="${escapeHtml(b.judul)}" class="w-20 h-20 rounded-2xl object-cover shrink-0" />
                <div>
                  <span class="text-[11px] text-slate-400 font-medium">${escapeHtml(b.tanggal || "")} • ${escapeHtml(b.penulis || "Admin Sekolah")}</span>
                  <h3 class="font-bold text-slate-800 line-clamp-2 mt-0.5">${escapeHtml(b.judul)}</h3>
                </div>
              </div>
            `;
          }).join("") : `
            <div class="kids-card p-6 text-sm text-slate-500">Liputan kegiatan bermain dan belajar anak akan segera hadir di sini.</div>
          `}
        </div>
      </section>
    </div>
  `;
}

function renderProfil() {
  const strukturImg = safeMediaUrl(
    state.profil.strukturImg,
    "https://images.unsplash.com/photo-1503676260728-1c00da094a0b?auto=format&fit=crop&w=1000&q=80"
  );
  return `
    <div class="page-section space-y-10">
      <div class="text-center max-w-2xl mx-auto space-y-2">
        <span class="text-xs font-extrabold uppercase tracking-wider text-sky-600 bg-sky-50 px-3 py-1 rounded-full">Tentang Kami</span>
        <h1 class="text-3xl font-black text-slate-800">Profil TK Negeri Pembina Kec. Seririt</h1>
      </div>

      <div class="kids-card p-6 sm:p-8 space-y-4">
        <h2 class="text-xl font-extrabold text-slate-800 flex items-center gap-2">
          <i data-lucide="book-open" class="w-5 h-5 text-sky-600"></i> Sejarah Singkat
        </h2>
        <p class="text-slate-600 leading-relaxed">${escapeHtml(state.profil.sejarah)}</p>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div class="kids-card p-6 sm:p-8 bg-gradient-to-br from-sky-50 to-white space-y-3">
          <h2 class="text-xl font-extrabold text-sky-800 flex items-center gap-2">
            <i data-lucide="target" class="w-5 h-5 text-sky-600"></i> Visi Sekolah
          </h2>
          <p class="text-slate-700 font-semibold leading-relaxed">"${escapeHtml(state.profil.visi)}"</p>
        </div>
        <div class="kids-card p-6 sm:p-8 bg-gradient-to-br from-emerald-50 to-white space-y-3">
          <h2 class="text-xl font-extrabold text-emerald-800 flex items-center gap-2">
            <i data-lucide="check-circle-2" class="w-5 h-5 text-emerald-600"></i> Misi Sekolah
          </h2>
          <ul class="space-y-2 text-sm text-slate-700 list-disc pl-5">
            ${(state.profil.misi || []).map((m) => `<li>${escapeHtml(m)}</li>`).join("")}
          </ul>
        </div>
      </div>

      <div class="kids-card p-6 sm:p-8 space-y-4">
        <h2 class="text-xl font-extrabold text-slate-800">Struktur Organisasi &amp; Lingkungan Sekolah</h2>
        <img src="${strukturImg}" alt="Struktur Organisasi" class="w-full max-h-[450px] object-cover rounded-2xl border border-slate-100" />
      </div>
    </div>
  `;
}

function renderGTK() {
  const defaultGTK = [
    { nama: state.profil.namaKepsek, jabatan: "Kepala Sekolah", foto: state.profil.fotoKepsek },
    { nama: "Ni Putu Ayu Lestari, S.Pd", jabatan: "Guru Kelas Kelompok A", foto: "https://images.unsplash.com/photo-1580894732444-8ecded7900cd?auto=format&fit=crop&w=400&q=80" },
    { nama: "Kadek Devi Purnama, S.Pd", jabatan: "Guru Kelas Kelompok B1", foto: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=400&q=80" },
    { nama: "Komang Triana Dewi, S.Pd", jabatan: "Guru Kelas Kelompok B2", foto: "https://images.unsplash.com/photo-1551836022-d5d88e9218df?auto=format&fit=crop&w=400&q=80" },
    { nama: "Luh Putu Eka Sari, S.Pd", jabatan: "Guru Kelas Kelompok B3", foto: "https://images.unsplash.com/photo-1594744803329-e58b31de8bf5?auto=format&fit=crop&w=400&q=80" },
    { nama: "I Made Surya Pratama, S.Kom", jabatan: "Staf Tata Usaha / Operator Sekolah", foto: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=400&q=80" }
  ];
  const list = state.gtk.length ? state.gtk : defaultGTK;

  return `
    <div class="page-section space-y-8">
      <div class="text-center max-w-2xl mx-auto space-y-2">
        <span class="text-xs font-extrabold uppercase tracking-wider text-emerald-600 bg-emerald-50 px-3 py-1 rounded-full">Pendidik &amp; Tenaga Kependidikan</span>
        <h1 class="text-3xl font-black text-slate-800">Guru &amp; Staf TK Negeri Pembina Seririt</h1>
        <p class="text-sm text-slate-500">Pendidik profesional yang sabar, hangat, dan berdedikasi mendampingi tumbuh kembang anak.</p>
      </div>

      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        ${list.map((g) => {
          const foto = safeMediaUrl(g.foto, "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=400&q=80");
          return `
            <div class="kids-card p-6 text-center space-y-4">
              <img src="${foto}" alt="${escapeHtml(g.nama)}" class="w-32 h-32 rounded-full object-cover mx-auto border-4 border-sky-100 shadow-sm" />
              <div>
                <h2 class="font-extrabold text-lg text-slate-800">${escapeHtml(g.nama)}</h2>
                <span class="inline-block mt-1 px-3 py-1 rounded-full bg-sky-50 text-sky-700 text-xs font-bold">${escapeHtml(g.jabatan)}</span>
              </div>
            </div>
          `;
        }).join("")}
      </div>
    </div>
  `;
}

function renderRombelList() {
  const list = Object.values(state.rombel);
  return `
    <div class="page-section space-y-8">
      <div class="text-center max-w-2xl mx-auto space-y-2">
        <span class="text-xs font-extrabold uppercase tracking-wider text-sky-600 bg-sky-50 px-3 py-1 rounded-full">Rombongan Belajar</span>
        <h1 class="text-3xl font-black text-slate-800">Data Kelas (A, B1, B2, dan B3)</h1>
        <p class="text-sm text-slate-500">Pilih salah satu kelas di bawah ini untuk melihat profil wali kelas, rincian murid, dan galeri kegiatan kelas.</p>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
        ${list.map((r) => `
          <div class="kids-card p-6 sm:p-8 flex flex-col justify-between gap-6">
            <div class="flex items-start gap-4">
              <div class="w-16 h-16 rounded-2xl bg-gradient-to-br from-sky-500 to-emerald-500 text-white font-black text-2xl flex items-center justify-center shrink-0 shadow-md">
                ${escapeHtml(r.kode)}
              </div>
              <div>
                <h2 class="text-xl font-extrabold text-slate-800">${escapeHtml(r.nama)}</h2>
                <p class="text-sm text-slate-500 mt-1">Wali Kelas: <strong class="text-slate-700">${escapeHtml(r.waliKelas)}</strong></p>
                <div class="flex gap-3 mt-3 text-xs font-bold">
                  <span class="px-3 py-1 rounded-full bg-sky-50 text-sky-700">Total: ${Number(r.laki || 0) + Number(r.perempuan || 0)} Anak</span>
                  <span class="px-3 py-1 rounded-full bg-emerald-50 text-emerald-700">L: ${Number(r.laki || 0)} • P: ${Number(r.perempuan || 0)}</span>
                </div>
              </div>
            </div>
            <p class="text-sm text-slate-600 leading-relaxed">${escapeHtml(r.deskripsi)}</p>
            <button type="button" onclick="navigateTo('rombel', '${escapeHtml(r.kode)}')" class="w-full py-3 rounded-2xl bg-sky-600 hover:bg-sky-700 text-white font-bold text-sm transition flex items-center justify-center gap-2">
              Buka Halaman Khusus Kelas ${escapeHtml(r.kode)} <i data-lucide="arrow-right" class="w-4 h-4"></i>
            </button>
          </div>
        `).join("")}
      </div>
    </div>
  `;
}

function renderRombelDetail(kode) {
  const r = state.rombel[kode];
  if (!r) return renderRombelList();
  const fotoWali = safeMediaUrl(
    r.fotoWali,
    "https://images.unsplash.com/photo-1580894732444-8ecded7900cd?auto=format&fit=crop&w=400&q=80"
  );

  return `
    <div class="page-section space-y-8">
      <button type="button" onclick="navigateTo('rombel')" class="inline-flex items-center gap-2 text-sm font-bold text-sky-600 hover:text-sky-800 bg-sky-50 px-4 py-2 rounded-xl">
        <i data-lucide="arrow-left" class="w-4 h-4"></i> Kembali ke Daftar Semua Kelas
      </button>

      <div class="kids-card p-6 sm:p-10 grid grid-cols-1 lg:grid-cols-3 gap-8 items-center">
        <div class="text-center space-y-3">
          <img src="${fotoWali}" alt="${escapeHtml(r.waliKelas)}" class="w-36 h-36 rounded-3xl object-cover mx-auto border-4 border-emerald-100 shadow-md" />
          <div>
            <span class="text-xs font-bold text-emerald-600 uppercase">Wali Kelas ${escapeHtml(r.kode)}</span>
            <h2 class="font-extrabold text-lg text-slate-800">${escapeHtml(r.waliKelas)}</h2>
          </div>
        </div>

        <div class="lg:col-span-2 space-y-5">
          <div class="inline-block px-3.5 py-1 rounded-full bg-sky-100 text-sky-800 font-extrabold text-xs">Halaman Khusus Rombongan Belajar</div>
          <h1 class="text-3xl font-black text-slate-800">${escapeHtml(r.nama)}</h1>
          <p class="text-slate-600 leading-relaxed">${escapeHtml(r.deskripsi)}</p>

          <div class="grid grid-cols-3 gap-4 pt-2">
            <div class="p-4 rounded-2xl bg-sky-50 text-center">
              <span class="block text-2xl font-black text-sky-700">${Number(r.laki || 0) + Number(r.perempuan || 0)}</span>
              <span class="text-xs font-bold text-slate-500">Total Murid</span>
            </div>
            <div class="p-4 rounded-2xl bg-indigo-50 text-center">
              <span class="block text-2xl font-black text-indigo-700">${Number(r.laki || 0)}</span>
              <span class="text-xs font-bold text-slate-500">Laki-Laki</span>
            </div>
            <div class="p-4 rounded-2xl bg-pink-50 text-center">
              <span class="block text-2xl font-black text-pink-600">${Number(r.perempuan || 0)}</span>
              <span class="text-xs font-bold text-slate-500">Perempuan</span>
            </div>
          </div>
        </div>
      </div>

      <div class="space-y-4">
        <h2 class="text-2xl font-extrabold text-slate-800">Galeri Kegiatan Kelas ${escapeHtml(r.kode)}</h2>
        <div class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-5">
          ${(r.galeri || []).map((img) => `
            <div class="kids-card overflow-hidden">
              <img src="${safeMediaUrl(img)}" alt="Kegiatan Kelas ${escapeHtml(r.kode)}" class="w-full h-56 object-cover hover:scale-105 transition duration-300" />
            </div>
          `).join("")}
        </div>
      </div>
    </div>
  `;
}

function renderFasilitas() {
  const defaultFasilitas = [
    { nama: "Ruang Kelas Nyaman & Edukatif", deskripsi: "Dilengkapi pojok baca, alat permainan edukatif (APE) dalam ruang, serta pencahayaan alami.", foto: "https://images.unsplash.com/photo-1587654780291-39c9404d746b?auto=format&fit=crop&w=600&q=80" },
    { nama: "Area Bermain Luar Ruang (Playground)", deskripsi: "Wahana ayunan, perosotan, dan jungkat-jungkit berstandar keamanan anak untuk melatih motorik kasar.", foto: "https://images.unsplash.com/photo-1596464716127-f2a82984de30?auto=format&fit=crop&w=600&q=80" },
    { nama: "Perpustakaan Mini & Pojok Literasi", deskripsi: "Koleksi buku cerita bergambar warna-warni untuk menumbuhkan minat baca sejak usia dini.", foto: "https://images.unsplash.com/photo-1524995997946-a1c2e315a42f?auto=format&fit=crop&w=600&q=80" },
    { nama: "Ruang UKS & Cuci Tangan Ramah Anak", deskripsi: "Fasilitas pemantauan kesehatan berkala dan pembiasaan perilaku hidup bersih dan sehat (PHBS).", foto: "https://images.unsplash.com/photo-1584515933487-779824d29309?auto=format&fit=crop&w=600&q=80" }
  ];
  const list = state.fasilitas.length ? state.fasilitas : defaultFasilitas;

  return `
    <div class="page-section space-y-8">
      <div class="text-center max-w-2xl mx-auto space-y-2">
        <span class="text-xs font-extrabold uppercase tracking-wider text-sky-600 bg-sky-50 px-3 py-1 rounded-full">Sarana &amp; Prasarana</span>
        <h1 class="text-3xl font-black text-slate-800">Fasilitas Bermain &amp; Belajar</h1>
      </div>
      <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
        ${list.map((f) => `
          <div class="kids-card overflow-hidden">
            <img src="${safeMediaUrl(f.foto)}" alt="${escapeHtml(f.nama)}" class="w-full h-60 object-cover" />
            <div class="p-6 space-y-2">
              <h2 class="text-xl font-extrabold text-slate-800">${escapeHtml(f.nama)}</h2>
              <p class="text-sm text-slate-600 leading-relaxed">${escapeHtml(f.deskripsi)}</p>
            </div>
          </div>
        `).join("")}
      </div>
    </div>
  `;
}

function renderProgram() {
  const defaultProgram = [
    { judul: "Kurikulum Merdeka PAUD", kategori: "Intrakurikuler", deskripsi: "Pembelajaran berbasis proyek (P5) yang memerdekakan anak bereksplorasi sesuai minat dan tahap perkembangannya." },
    { judul: "Ekstrakurikuler Tari Bali & Melukis", kategori: "Ekstrakurikuler", deskripsi: "Mengasah kepekaan estetika, kelenturan gerak, dan kecintaan terhadap seni budaya Bali." },
    { judul: "Pembiasaan Tri Hita Karana", kategori: "Karakter", deskripsi: "Doa bersama sebelum belajar, menyayangi tanaman sekolah, dan berbagi dengan teman setiap hari." },
    { judul: "Program Sekolah Ramah Anak & Sehat", kategori: "Unggulan", deskripsi: "Pemeriksaan tumbuh kembang berkala bekerja sama dengan Puskesmas Seririt serta pemberian makanan tambahan sehat." }
  ];
  const list = state.program.length ? state.program : defaultProgram;

  return `
    <div class="page-section space-y-8">
      <div class="text-center max-w-2xl mx-auto space-y-2">
        <span class="text-xs font-extrabold uppercase tracking-wider text-emerald-600 bg-emerald-50 px-3 py-1 rounded-full">Kurikulum &amp; Kegiatan</span>
        <h1 class="text-3xl font-black text-slate-800">Program Unggulan Sekolah</h1>
      </div>
      <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
        ${list.map((p) => `
          <div class="kids-card p-6 sm:p-8 space-y-3">
            <span class="px-3 py-1 rounded-full bg-violet-50 text-violet-700 text-xs font-bold">${escapeHtml(p.kategori)}</span>
            <h2 class="text-xl font-extrabold text-slate-800">${escapeHtml(p.judul)}</h2>
            <p class="text-sm text-slate-600 leading-relaxed">${escapeHtml(p.deskripsi)}</p>
          </div>
        `).join("")}
      </div>
    </div>
  `;
}

function renderPengumuman() {
  return `
    <div class="page-section space-y-8">
      <div class="text-center max-w-2xl mx-auto space-y-2">
        <span class="text-xs font-extrabold uppercase tracking-wider text-amber-600 bg-amber-50 px-3 py-1 rounded-full">Pusat Informasi</span>
        <h1 class="text-3xl font-black text-slate-800">Pengumuman, SPMB &amp; Agenda</h1>
        <p class="text-sm text-slate-500">Informasi resmi penerimaan murid baru, kalender akademik, dan surat edaran orang tua.</p>
      </div>

      <div class="space-y-4">
        ${state.pengumuman.length ? state.pengumuman.map((item) => `
          <div class="kids-card p-6 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div class="space-y-1.5">
              <div class="flex items-center gap-2">
                <span class="px-3 py-0.5 rounded-full bg-sky-100 text-sky-800 text-xs font-bold">${escapeHtml(item.kategori || "Edaran")}</span>
                <span class="text-xs text-slate-400">${escapeHtml(item.tanggal || "")}</span>
              </div>
              <h2 class="text-xl font-extrabold text-slate-800">${escapeHtml(item.judul)}</h2>
              <p class="text-sm text-slate-600 line-clamp-2">${escapeHtml(item.isi)}</p>
            </div>
            <button type="button" onclick="openItemModal('pengumuman', '${escapeHtml(item.id)}')" class="px-5 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white font-bold text-xs shrink-0 flex items-center gap-2">
              <i data-lucide="eye" class="w-4 h-4"></i> Lihat Detail &amp; Lampiran
            </button>
          </div>
        `).join("") : `
          <div class="kids-card p-10 text-center text-slate-500">Belum ada pengumuman yang dipublikasikan.</div>
        `}
      </div>
    </div>
  `;
}

function renderBerita() {
  return `
    <div class="page-section space-y-8">
      <div class="text-center max-w-2xl mx-auto space-y-2">
        <span class="text-xs font-extrabold uppercase tracking-wider text-emerald-600 bg-emerald-50 px-3 py-1 rounded-full">Kabar Sekolah</span>
        <h1 class="text-3xl font-black text-slate-800">Berita Kegiatan &amp; Prestasi</h1>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
        ${state.berita.length ? state.berita.map((b) => {
          const mediaUrl = safeMediaUrl(b.fileUrl);
          return `
            <div onclick="openItemModal('berita', '${escapeHtml(b.id)}')" class="kids-card overflow-hidden cursor-pointer flex flex-col justify-between">
              <div>
                ${b.fileType === "video" && mediaUrl
                  ? `<video src="${mediaUrl}" class="w-full h-48 object-cover bg-slate-900"></video>`
                  : `<img src="${mediaUrl || "https://images.unsplash.com/photo-1503454537195-1dcabb73ffb9?auto=format&fit=crop&w=600&q=80"}" alt="${escapeHtml(b.judul)}" class="w-full h-48 object-cover" />`
                }
                <div class="p-6 space-y-2">
                  <div class="text-xs text-slate-400 font-medium">${escapeHtml(b.tanggal || "")} • Oleh ${escapeHtml(b.penulis || "Tim Guru")}</div>
                  <h2 class="text-lg font-extrabold text-slate-800 line-clamp-2">${escapeHtml(b.judul)}</h2>
                  <p class="text-sm text-slate-600 line-clamp-3">${escapeHtml(b.isi)}</p>
                </div>
              </div>
              <div class="px-6 pb-5 text-xs font-bold text-sky-600 flex items-center gap-1">
                Baca Selengkapnya <i data-lucide="arrow-right" class="w-3.5 h-3.5"></i>
              </div>
            </div>
          `;
        }).join("") : `
          <div class="col-span-full kids-card p-10 text-center text-slate-500">Belum ada berita kegiatan yang diterbitkan.</div>
        `}
      </div>
    </div>
  `;
}

function renderGaleri() {
  const categories = ["Semua", "Pembelajaran", "Lomba & Seni", "Outing Class", "Perayaan Hari Besar"];
  const filtered = state.galeriFilter === "Semua"
    ? state.galeri
    : state.galeri.filter((g) => g.kategori === state.galeriFilter);

  return `
    <div class="page-section space-y-8">
      <div class="text-center max-w-2xl mx-auto space-y-2">
        <span class="text-xs font-extrabold uppercase tracking-wider text-violet-600 bg-violet-50 px-3 py-1 rounded-full">Dokumentasi Ceria</span>
        <h1 class="text-3xl font-black text-slate-800">Galeri Foto &amp; Video Kegiatan</h1>
      </div>

      <div class="flex flex-wrap justify-center gap-2">
        ${categories.map((cat) => `
          <button type="button" onclick="setGaleriFilter('${escapeHtml(cat)}')" class="px-4 py-2 rounded-full text-xs font-bold transition ${state.galeriFilter === cat ? "bg-sky-600 text-white shadow" : "bg-white text-slate-600 hover:bg-sky-50 border border-slate-200"}">
            ${escapeHtml(cat)}
          </button>
        `).join("")}
      </div>

      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        ${filtered.length ? filtered.map((item) => {
          const mediaUrl = safeMediaUrl(item.mediaUrl);
          const ytUrl = item.mediaType === "youtube" ? convertYoutubeEmbed(mediaUrl) : "";
          return `
            <div class="kids-card overflow-hidden">
              ${item.mediaType === "video" && mediaUrl
                ? `<video src="${mediaUrl}" controls class="w-full h-60 object-cover bg-black"></video>`
                : item.mediaType === "youtube" && ytUrl
                ? `<iframe src="${ytUrl}" title="${escapeHtml(item.judul)}" class="w-full h-60" allowfullscreen></iframe>`
                : `<img src="${mediaUrl}" alt="${escapeHtml(item.judul)}" class="w-full h-60 object-cover" />`
              }
              <div class="p-4">
                <span class="text-[11px] font-bold text-sky-600">${escapeHtml(item.kategori || "Kegiatan")}</span>
                <h2 class="font-bold text-slate-800 text-sm mt-0.5">${escapeHtml(item.judul)}</h2>
              </div>
            </div>
          `;
        }).join("") : `
          <div class="col-span-full kids-card p-10 text-center text-slate-500">Belum ada dokumentasi foto atau video pada kategori ini.</div>
        `}
      </div>
    </div>
  `;
}

window.setGaleriFilter = function (cat) {
  state.galeriFilter = cat;
  renderPage();
};

function convertYoutubeEmbed(url) {
  const safe = safeMediaUrl(url);
  if (!safe) return "";
  const match = safe.match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|embed\/))([^&?]+)/);
  return match ? `https://www.youtube.com/embed/${match[1]}` : "";
}

/* ==================== MODAL DETAIL & LAMPIRAN PDF/VIDEO/FOTO ==================== */

window.openItemModal = function (type, id) {
  const list = type === "pengumuman" ? state.pengumuman : state.berita;
  const item = list.find((x) => x.id === id);
  const modal = document.getElementById("detail-modal");
  const body = document.getElementById("detail-modal-body");
  if (!item || !modal || !body) return;

  const fileUrl = safeMediaUrl(item.fileUrl);
  let attachmentHTML = "";
  if (fileUrl) {
    if (item.fileType === "pdf") {
      attachmentHTML = `
        <div class="mt-6 p-4 rounded-2xl bg-rose-50 border border-rose-100 space-y-3">
          <div class="flex items-center justify-between gap-2 flex-wrap">
            <span class="text-sm font-bold text-rose-800 flex items-center gap-2">
              <i data-lucide="file-text" class="w-5 h-5"></i> Dokumen Lampiran Resmi (PDF)
            </span>
            <a href="${fileUrl}" target="_blank" rel="noopener noreferrer" download class="px-4 py-2 rounded-xl bg-rose-600 text-white text-xs font-bold hover:bg-rose-700">
              Unduh Dokumen PDF
            </a>
          </div>
          <iframe src="${fileUrl}" title="Pratinjau PDF" class="w-full h-96 rounded-xl border border-rose-200 bg-white"></iframe>
        </div>
      `;
    } else if (item.fileType === "video") {
      attachmentHTML = `
        <div class="mt-6">
          <video src="${fileUrl}" controls class="w-full rounded-2xl max-h-96 bg-black"></video>
        </div>
      `;
    } else {
      attachmentHTML = `
        <div class="mt-6">
          <img src="${fileUrl}" alt="${escapeHtml(item.judul)}" class="w-full rounded-2xl max-h-96 object-cover" />
        </div>
      `;
    }
  }

  body.innerHTML = `
    <div class="space-y-4 pt-2">
      <span class="px-3 py-1 rounded-full bg-sky-100 text-sky-800 text-xs font-bold">${escapeHtml(item.kategori || "Informasi Sekolah")}</span>
      <h2 class="text-2xl sm:text-3xl font-black text-slate-800">${escapeHtml(item.judul)}</h2>
      <p class="text-xs text-slate-400">Diterbitkan: ${escapeHtml(item.tanggal || "-")} ${item.penulis ? `• Oleh ${escapeHtml(item.penulis)}` : ""}</p>
      <div class="prose max-w-none text-slate-700 leading-relaxed whitespace-pre-line pt-2">${escapeHtml(item.isi)}</div>
      ${attachmentHTML}
    </div>
  `;

  modal.classList.remove("hidden");
  refreshIcons();
};

window.closeDetailModal = function () {
  const modal = document.getElementById("detail-modal");
  if (modal) modal.classList.add("hidden");
};

// Jalankan Aplikasi & proses navigasi awal jika sempat tertunda
const initialHash = window.location.hash.replace(/^#/, "");
if (window.__pendingNav?.page) {
  state.currentPage = window.__pendingNav.page;
  state.selectedRombel = window.__pendingNav.subParam ?? null;
  window.__pendingNav = null;
} else if (initialHash) {
  state.currentPage = initialHash;
}

initRealtimeListeners();
renderPage();