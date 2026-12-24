import { db } from "./firebase-config.js";
import {
  collection,
  doc,
  onSnapshot,
  query,
  orderBy
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

const DEFAULT_PROFIL = {
  namaSekolah: "TK Negeri Pembina Kecamatan Seririt",
  npsn: "69871260",
  akreditasi: "Terakreditasi B",
  alamat: "Kecamatan Seririt, Kabupaten Buleleng, Bali",
  jamOperasional: "Senin - Jumat: 07.30 - 12.00 WITA",
  namaKepsek: "Kepala Sekolah TK Negeri Pembina Kecamatan Seririt",
  fotoKepsek: "",
  heroImage: "",
  sambutanKepsek: "Selamat datang di website resmi TK Negeri Pembina Kecamatan Seririt. Kami berkomitmen menghadirkan layanan PAUD yang aman, ramah anak, dan menyenangkan.",
  visi: "Mewujudkan peserta didik yang beriman, kreatif, mandiri, dan berbudaya.",
  sejarah: "TK Negeri Pembina Kecamatan Seririt melayani pendidikan anak usia dini di wilayah Kecamatan Seririt, Kabupaten Buleleng, Bali."
};

const DEFAULT_ROMBEL = {
  taman_bermain: { nama: "Taman Bermain / Kelompok Bermain", usia: "2 - 4 Tahun", kuota: "Menyesuaikan", deskripsi: "Stimulasi motorik, bahasa, dan sosialisasi awal." },
  kelompok_a: { nama: "Kelompok A", usia: "4 - 5 Tahun", kuota: "Menyesuaikan", deskripsi: "Pengembangan kognitif, kreativitas, dan kemandirian." },
  kelompok_b: { nama: "Kelompok B", usia: "5 - 6 Tahun", kuota: "Menyesuaikan", deskripsi: "Persiapan matang menuju jenjang Sekolah Dasar." }
};

const state = {
  loading: true,
  firestoreError: null,
  activePage: "beranda",
  galleryFilter: "Semua",
  profil: { ...DEFAULT_PROFIL },
  rombel: { ...DEFAULT_ROMBEL },
  gtk: [],
  fasilitas: [],
  program: [],
  pengumuman: [],
  berita: [],
  galeri: []
};

let renderScheduled = false;
let loadingFallbackTimer = null;

function escapeHtml(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function safeMediaUrl(url) {
  const raw = String(url ?? "").trim();
  if (!raw) return "";
  if (/^https?:\/\//i.test(raw)) return raw;
  return "";
}

function isImageLike(url, type = "") {
  if (type === "image") return Boolean(safeMediaUrl(url));
  return /\.(jpg|jpeg|png|webp|gif)(\?.*)?$/i.test(url) || /res\.cloudinary\.com/i.test(url);
}

function toMillis(ts) {
  if (!ts) return 0;
  if (typeof ts.toMillis === "function") return ts.toMillis();
  if (typeof ts.seconds === "number") return ts.seconds * 1000;
  const parsed = Date.parse(ts);
  return Number.isNaN(parsed) ? 0 : parsed;
}

function refreshIcons() {
  if (window.lucide && typeof window.lucide.createIcons === "function") {
    window.lucide.createIcons();
  }
}

function scheduleRender() {
  if (renderScheduled) return;
  renderScheduled = true;
  requestAnimationFrame(() => {
    renderScheduled = false;
    renderPage();
  });
}

function getAppContainer() {
  return (
    document.getElementById("app") ||
    document.getElementById("main-content") ||
    document.querySelector("main")
  );
}

function renderLoadingView(container) {
  container.innerHTML = `
    <div class="py-24 px-4 flex flex-col items-center justify-center text-center gap-4">
      <div class="w-12 h-12 rounded-full border-4 border-sky-200 border-t-sky-600 animate-spin"></div>
      <p class="text-slate-600 font-semibold text-sm">Memuat informasi ${escapeHtml(state.profil.namaSekolah)}...</p>
    </div>
  `;
}

function renderBeranda() {
  const p = state.profil;
  const heroUrl = safeMediaUrl(p.heroImage);
  const kepsekUrl = safeMediaUrl(p.fotoKepsek);
  const beritaTerbaru = state.berita.slice(0, 3);
  const pengumumanTerbaru = state.pengumuman.slice(0, 3);
  const galeriTerbaru = state.galeri.slice(0, 6);

  return `
    <section class="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-12">
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center bg-white rounded-3xl p-6 sm:p-10 border border-slate-100 shadow-sm">
        <div class="lg:col-span-7 space-y-4">
          <span class="inline-block px-3 py-1 rounded-full bg-sky-50 text-sky-700 text-xs font-bold">
            NPSN ${escapeHtml(p.npsn)} • ${escapeHtml(p.akreditasi)}
          </span>
          <h1 class="text-3xl sm:text-4xl font-black text-slate-900 leading-tight">
            ${escapeHtml(p.namaSekolah)}
          </h1>
          <p class="text-slate-600 text-sm sm:text-base leading-relaxed">
            ${escapeHtml(p.sambutanKepsek)}
          </p>
          <div class="flex flex-wrap gap-3 pt-2">
            <button type="button" data-nav="profil" class="px-5 py-3 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-sm font-bold">
              Profil Sekolah
            </button>
            <button type="button" data-nav="galeri" class="px-5 py-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-sm font-bold">
              Lihat Galeri
            </button>
          </div>
        </div>
        <div class="lg:col-span-5">
          ${heroUrl
            ? `<img src="${escapeHtml(heroUrl)}" alt="Banner ${escapeHtml(p.namaSekolah)}" class="w-full h-64 sm:h-72 object-cover rounded-2xl border border-slate-200" />`
            : `<div class="w-full h-64 sm:h-72 rounded-2xl bg-sky-50 border border-sky-100 flex flex-col items-center justify-center text-sky-700 p-6 text-center">
                 <i data-lucide="sparkles" class="w-10 h-10 mb-2"></i>
                 <p class="font-bold text-sm">Belajar Bermain &amp; Berkreasi</p>
                 <p class="text-xs text-sky-600 mt-1">${escapeHtml(p.alamat)}</p>
               </div>`
          }
        </div>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-3 gap-6 bg-white rounded-3xl p-6 border border-slate-100 shadow-sm">
        <div class="md:col-span-1 flex flex-col items-center text-center justify-center p-4 rounded-2xl bg-slate-50">
          ${kepsekUrl
            ? `<img src="${escapeHtml(kepsekUrl)}" alt="${escapeHtml(p.namaKepsek)}" class="w-28 h-28 rounded-full object-cover border-4 border-white shadow mb-3" />`
            : `<div class="w-28 h-28 rounded-full bg-sky-100 text-sky-700 flex items-center justify-center mb-3"><i data-lucide="user-check" class="w-10 h-10"></i></div>`
          }
          <h2 class="font-extrabold text-slate-800 text-base">${escapeHtml(p.namaKepsek)}</h2>
          <p class="text-xs text-slate-500">Kepala Sekolah</p>
        </div>
        <div class="md:col-span-2 space-y-3 flex flex-col justify-center">
          <h3 class="text-lg font-black text-slate-800">Sambutan &amp; Visi</h3>
          <p class="text-sm text-slate-600 leading-relaxed">${escapeHtml(p.sambutanKepsek)}</p>
          <p class="text-sm text-slate-700 font-medium bg-sky-50/70 p-4 rounded-2xl border border-sky-100">
            <span class="font-bold text-sky-800">Visi:</span> ${escapeHtml(p.visi)}
          </p>
        </div>
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div class="bg-white rounded-3xl p-6 border border-slate-100 shadow-sm space-y-4">
          <div class="flex items-center justify-between">
            <h2 class="text-lg font-black text-slate-800">Pengumuman &amp; SPMB</h2>
            <button type="button" data-nav="informasi" class="text-xs font-bold text-sky-600 hover:underline">Semua</button>
          </div>
          ${pengumumanTerbaru.length ? pengumumanTerbaru.map((item) => `
            <article class="p-4 rounded-2xl bg-slate-50 border border-slate-100 space-y-1">
              <div class="text-[11px] font-bold text-sky-700">${escapeHtml(item.kategori || "Info Resmi")} • ${escapeHtml(item.tanggal || "")}</div>
              <h3 class="font-bold text-slate-800 text-sm">${escapeHtml(item.judul || item.nama || "Pengumuman")}</h3>
              <p class="text-xs text-slate-600 line-clamp-2">${escapeHtml(item.isi || item.deskripsi || "")}</p>
            </article>
          `).join("") : `<p class="text-sm text-slate-400">Belum ada pengumuman terbaru.</p>`}
        </div>

        <div class="bg-white rounded-3xl p-6 border border-slate-100 shadow-sm space-y-4">
          <div class="flex items-center justify-between">
            <h2 class="text-lg font-black text-slate-800">Berita Kegiatan</h2>
            <button type="button" data-nav="informasi" class="text-xs font-bold text-sky-600 hover:underline">Semua</button>
          </div>
          ${beritaTerbaru.length ? beritaTerbaru.map((item) => {
            const img = safeMediaUrl(item.fileUrl || item.mediaUrl || item.foto);
            return `
              <article class="flex gap-3 p-3 rounded-2xl bg-slate-50 border border-slate-100">
                ${img ? `<img src="${escapeHtml(img)}" alt="${escapeHtml(item.judul || "")}" class="w-20 h-16 rounded-xl object-cover shrink-0" />` : ""}
                <div class="min-w-0">
                  <div class="text-[11px] font-bold text-emerald-700">${escapeHtml(item.tanggal || "")}</div>
                  <h3 class="font-bold text-slate-800 text-sm truncate">${escapeHtml(item.judul || item.nama || "Berita")}</h3>
                  <p class="text-xs text-slate-600 line-clamp-2">${escapeHtml(item.isi || item.deskripsi || "")}</p>
                </div>
              </article>
            `;
          }).join("") : `<p class="text-sm text-slate-400">Belum ada berita kegiatan.</p>`}
        </div>
      </div>

      <div class="bg-white rounded-3xl p-6 border border-slate-100 shadow-sm space-y-4">
        <div class="flex items-center justify-between">
          <h2 class="text-lg font-black text-slate-800">Galeri Terbaru</h2>
          <button type="button" data-nav="galeri" class="text-xs font-bold text-sky-600 hover:underline">Buka Galeri</button>
        </div>
        ${galeriTerbaru.length ? `
          <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            ${galeriTerbaru.map((item) => {
              const url = safeMediaUrl(item.mediaUrl || item.fileUrl || item.foto);
              return `
                <div class="rounded-2xl overflow-hidden border border-slate-100 bg-slate-50">
                  ${url && isImageLike(url, item.mediaType || item.fileType)
                    ? `<img src="${escapeHtml(url)}" alt="${escapeHtml(item.judul || "Galeri")}" class="w-full h-44 object-cover" />`
                    : `<div class="w-full h-44 flex items-center justify-center text-slate-400 text-xs">Media Dokumentasi</div>`
                  }
                  <div class="p-3">
                    <span class="text-[10px] font-bold text-sky-700 uppercase">${escapeHtml(item.kategori || "Dokumentasi")}</span>
                    <h3 class="font-bold text-sm text-slate-800 truncate">${escapeHtml(item.judul || "Kegiatan")}</h3>
                  </div>
                </div>
              `;
            }).join("")}
          </div>
        ` : `<p class="text-sm text-slate-400">Belum ada foto atau dokumentasi di galeri.</p>`}
      </div>
    </section>
  `;
}

function renderProfil() {
  const p = state.profil;
  const rombelList = Object.entries(state.rombel || {});
  return `
    <section class="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-8">
      <div class="bg-white rounded-3xl p-8 border border-slate-100 shadow-sm space-y-4">
        <h1 class="text-2xl font-black text-slate-900">Profil ${escapeHtml(p.namaSekolah)}</h1>
        <p class="text-sm text-slate-600 leading-relaxed">${escapeHtml(p.sejarah)}</p>
        <div class="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2 text-sm">
          <div class="p-4 rounded-2xl bg-slate-50"><span class="text-xs text-slate-400 block">NPSN</span><strong>${escapeHtml(p.npsn)}</strong></div>
          <div class="p-4 rounded-2xl bg-slate-50"><span class="text-xs text-slate-400 block">Akreditasi</span><strong>${escapeHtml(p.akreditasi)}</strong></div>
          <div class="p-4 rounded-2xl bg-slate-50"><span class="text-xs text-slate-400 block">Jam Layanan</span><strong>${escapeHtml(p.jamOperasional)}</strong></div>
        </div>
      </div>

      <div class="bg-white rounded-3xl p-8 border border-slate-100 shadow-sm space-y-4">
        <h2 class="text-xl font-black text-slate-900">Guru &amp; Tenaga Kependidikan (GTK)</h2>
        ${state.gtk.length ? `
          <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            ${state.gtk.map((g) => {
              const foto = safeMediaUrl(g.foto || g.mediaUrl || g.fileUrl);
              return `
                <div class="p-4 rounded-2xl border border-slate-100 bg-slate-50 flex items-center gap-4">
                  ${foto
                    ? `<img src="${escapeHtml(foto)}" alt="${escapeHtml(g.nama || "")}" class="w-16 h-16 rounded-full object-cover shrink-0" />`
                    : `<div class="w-16 h-16 rounded-full bg-sky-100 text-sky-700 flex items-center justify-center shrink-0 font-black">${escapeHtml((g.nama || "G").slice(0, 1))}</div>`
                  }
                  <div class="min-w-0">
                    <h3 class="font-bold text-slate-800 text-sm truncate">${escapeHtml(g.nama || "GTK")}</h3>
                    <p class="text-xs text-slate-500">${escapeHtml(g.jabatan || "Tenaga Pendidik")}</p>
                  </div>
                </div>
              `;
            }).join("")}
          </div>
        ` : `<p class="text-sm text-slate-400">Data GTK belum tersedia.</p>`}
      </div>

      <div class="bg-white rounded-3xl p-8 border border-slate-100 shadow-sm space-y-4">
        <h2 class="text-xl font-black text-slate-900">Rombongan Belajar</h2>
        <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
          ${rombelList.map(([key, r]) => `
            <div class="p-5 rounded-2xl bg-sky-50/60 border border-sky-100 space-y-1.5">
              <h3 class="font-extrabold text-slate-800">${escapeHtml(r.nama || key)}</h3>
              <p class="text-xs font-bold text-sky-700">${escapeHtml(r.usia || "")}</p>
              <p class="text-xs text-slate-600">${escapeHtml(r.deskripsi || "")}</p>
            </div>
          `).join("")}
        </div>
      </div>
    </section>
  `;
}

function renderProgramFasilitas() {
  const cards = (items, emptyText) => items.length ? `
    <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
      ${items.map((item) => {
        const foto = safeMediaUrl(item.foto || item.mediaUrl || item.fileUrl);
        return `
          <div class="rounded-2xl border border-slate-100 bg-slate-50 overflow-hidden">
            ${foto ? `<img src="${escapeHtml(foto)}" alt="${escapeHtml(item.nama || item.judul || "")}" class="w-full h-44 object-cover" />` : ""}
            <div class="p-4 space-y-1">
              <h3 class="font-bold text-slate-800">${escapeHtml(item.nama || item.judul || "Item")}</h3>
              <p class="text-xs text-slate-600">${escapeHtml(item.deskripsi || item.isi || "")}</p>
            </div>
          </div>
        `;
      }).join("")}
    </div>
  ` : `<p class="text-sm text-slate-400">${emptyText}</p>`;

  return `
    <section class="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-10">
      <div class="bg-white rounded-3xl p-8 border border-slate-100 shadow-sm space-y-4">
        <h1 class="text-2xl font-black text-slate-900">Program Sekolah</h1>
        ${cards(state.program, "Belum ada program sekolah yang ditambahkan.")}
      </div>
      <div class="bg-white rounded-3xl p-8 border border-slate-100 shadow-sm space-y-4">
        <h2 class="text-2xl font-black text-slate-900">Fasilitas Sekolah</h2>
        ${cards(state.fasilitas, "Belum ada fasilitas yang ditambahkan.")}
      </div>
    </section>
  `;
}

function renderInformasi() {
  return `
    <section class="max-w-7xl mx-auto px-4 sm:px-6 py-10 grid grid-cols-1 lg:grid-cols-2 gap-8">
      <div class="bg-white rounded-3xl p-6 border border-slate-100 shadow-sm space-y-4">
        <h1 class="text-xl font-black text-slate-900">Pengumuman &amp; SPMB</h1>
        ${state.pengumuman.length ? state.pengumuman.map((item) => `
          <article class="p-4 rounded-2xl bg-slate-50 border border-slate-100 space-y-1">
            <div class="text-xs font-bold text-sky-700">${escapeHtml(item.kategori || "Info Resmi")} • ${escapeHtml(item.tanggal || "")}</div>
            <h2 class="font-bold text-slate-800">${escapeHtml(item.judul || item.nama || "Pengumuman")}</h2>
            <p class="text-sm text-slate-600 whitespace-pre-line">${escapeHtml(item.isi || item.deskripsi || "")}</p>
          </article>
        `).join("") : `<p class="text-sm text-slate-400">Belum ada pengumuman.</p>`}
      </div>
      <div class="bg-white rounded-3xl p-6 border border-slate-100 shadow-sm space-y-4">
        <h2 class="text-xl font-black text-slate-900">Berita Kegiatan</h2>
        ${state.berita.length ? state.berita.map((item) => {
          const img = safeMediaUrl(item.fileUrl || item.mediaUrl || item.foto);
          return `
            <article class="p-4 rounded-2xl bg-slate-50 border border-slate-100 space-y-2">
              ${img ? `<img src="${escapeHtml(img)}" alt="${escapeHtml(item.judul || "")}" class="w-full h-48 object-cover rounded-xl" />` : ""}
              <div class="text-xs font-bold text-emerald-700">${escapeHtml(item.tanggal || "")}</div>
              <h3 class="font-bold text-slate-800">${escapeHtml(item.judul || item.nama || "Berita")}</h3>
              <p class="text-sm text-slate-600 whitespace-pre-line">${escapeHtml(item.isi || item.deskripsi || "")}</p>
            </article>
          `;
        }).join("") : `<p class="text-sm text-slate-400">Belum ada berita.</p>`}
      </div>
    </section>
  `;
}

function renderGaleri() {
  const categories = ["Semua", ...new Set(state.galeri.map((g) => g.kategori).filter(Boolean))];
  const filtered = state.galleryFilter === "Semua"
    ? state.galeri
    : state.galeri.filter((g) => g.kategori === state.galleryFilter);

  return `
    <section class="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-6">
      <div class="flex flex-wrap items-center justify-between gap-4">
        <h1 class="text-2xl font-black text-slate-900">Galeri Foto &amp; Video</h1>
        <div class="flex flex-wrap gap-2">
          ${categories.map((cat) => `
            <button type="button" data-gallery-filter="${escapeHtml(cat)}" class="px-3.5 py-1.5 rounded-full text-xs font-bold ${state.galleryFilter === cat ? "bg-sky-600 text-white" : "bg-white text-slate-700 border border-slate-200"}">
              ${escapeHtml(cat)}
            </button>
          `).join("")}
        </div>
      </div>

      ${filtered.length ? `
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          ${filtered.map((item) => {
            const url = safeMediaUrl(item.mediaUrl || item.fileUrl || item.foto);
            const type = item.mediaType || item.fileType || "image";
            return `
              <article class="bg-white rounded-2xl overflow-hidden border border-slate-100 shadow-sm">
                ${type === "video" && url
                  ? `<video src="${escapeHtml(url)}" controls class="w-full h-52 object-cover bg-black"></video>`
                  : url && isImageLike(url, type)
                    ? `<img src="${escapeHtml(url)}" alt="${escapeHtml(item.judul || "Galeri")}" class="w-full h-52 object-cover" />`
                    : `<div class="w-full h-52 bg-slate-100 flex items-center justify-center text-xs text-slate-400">Lampiran / Tautan</div>`
                }
                <div class="p-4 space-y-1">
                  <span class="text-[11px] font-bold text-sky-700">${escapeHtml(item.kategori || "Dokumentasi")}</span>
                  <h2 class="font-bold text-slate-800">${escapeHtml(item.judul || "Kegiatan")}</h2>
                  <p class="text-xs text-slate-600">${escapeHtml(item.isi || item.deskripsi || "")}</p>
                </div>
              </article>
            `;
          }).join("")}
        </div>
      ` : `<div class="bg-white rounded-3xl p-10 text-center text-sm text-slate-400 border border-slate-100">Belum ada dokumentasi pada kategori ini.</div>`}
    </section>
  `;
}

function renderKontak() {
  const p = state.profil;
  return `
    <section class="max-w-4xl mx-auto px-4 sm:px-6 py-10">
      <div class="bg-white rounded-3xl p-8 border border-slate-100 shadow-sm space-y-4">
        <h1 class="text-2xl font-black text-slate-900">Kontak &amp; Lokasi</h1>
        <p class="text-sm text-slate-600"><strong>Alamat:</strong> ${escapeHtml(p.alamat)}</p>
        <p class="text-sm text-slate-600"><strong>Jam Operasional:</strong> ${escapeHtml(p.jamOperasional)}</p>
        <p class="text-sm text-slate-600"><strong>NPSN:</strong> ${escapeHtml(p.npsn)} (${escapeHtml(p.akreditasi)})</p>
      </div>
    </section>
  `;
}

function renderPage() {
  const container = getAppContainer();
  if (!container) return;

  if (state.loading) {
    renderLoadingView(container);
    refreshIcons();
    return;
  }

  let html = "";
  switch (state.activePage) {
    case "profil":
      html = renderProfil();
      break;
    case "program":
    case "fasilitas":
      html = renderProgramFasilitas();
      break;
    case "informasi":
    case "berita":
    case "pengumuman":
      html = renderInformasi();
      break;
    case "galeri":
      html = renderGaleri();
      break;
    case "kontak":
      html = renderKontak();
      break;
    default:
      html = renderBeranda();
      break;
  }

  container.innerHTML = html;

  container.querySelectorAll("[data-nav]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.activePage = btn.dataset.nav;
      renderPage();
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  });

  container.querySelectorAll("[data-gallery-filter]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.galleryFilter = btn.dataset.galleryFilter;
      renderPage();
    });
  });

  refreshIcons();
}

function handleSnapshotError(colName, err) {
  console.warn(`[Firestore] Listener ${colName}:`, err?.message || err);
  state.loading = false;
  scheduleRender();
}

function listenOrderedCollection(colName, stateKey) {
  const colRef = collection(db, colName);
  const orderedQuery = query(colRef, orderBy("createdAt", "desc"));

  const applyRows = (rows) => {
    rows.sort((a, b) => toMillis(b.createdAt) - toMillis(a.createdAt));
    state[stateKey] = rows;
    state.loading = false;
    scheduleRender();
  };

  const attachRaw = () => {
    onSnapshot(
      colRef,
      (snap) => applyRows(snap.docs.map((d) => ({ id: d.id, ...d.data() }))),
      (err) => handleSnapshotError(colName, err)
    );
  };

  onSnapshot(
    orderedQuery,
    (snap) => applyRows(snap.docs.map((d) => ({ id: d.id, ...d.data() }))),
    (err) => {
      if (err?.code === "failed-precondition") {
        attachRaw();
        return;
      }
      handleSnapshotError(colName, err);
    }
  );
}

function initNavigation() {
  document.querySelectorAll("[data-page], nav a[href^='#']").forEach((el) => {
    el.addEventListener("click", (e) => {
      const target = el.dataset.page || (el.getAttribute("href") || "").replace("#", "");
      if (!target) return;
      e.preventDefault();
      state.activePage = target;
      renderPage();
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  });
}

function initRealtimeListeners() {
  onSnapshot(
    doc(db, "settings", "profil"),
    (snap) => {
      if (snap.exists()) {
        state.profil = { ...DEFAULT_PROFIL, ...snap.data() };
      }
      state.loading = false;
      scheduleRender();
    },
    (err) => handleSnapshotError("profil", err)
  );

  const applyGtk = (rows) => {
    rows.sort((a, b) => (Number(a.urutan ?? 999) - Number(b.urutan ?? 999)));
    state.gtk = rows;
    state.loading = false;
    scheduleRender();
  };

  onSnapshot(
    query(collection(db, "gtk"), orderBy("urutan", "asc")),
    (snap) => applyGtk(snap.docs.map((d) => ({ id: d.id, ...d.data() }))),
    () => {
      onSnapshot(
        collection(db, "gtk"),
        (snap) => applyGtk(snap.docs.map((d) => ({ id: d.id, ...d.data() }))),
        (err) => handleSnapshotError("gtk", err)
      );
    }
  );

  onSnapshot(
    collection(db, "rombel"),
    (snap) => {
      const merged = { ...DEFAULT_ROMBEL };
      snap.forEach((d) => {
        merged[d.id] = { ...(merged[d.id] || {}), ...d.data() };
      });
      state.rombel = merged;
      state.loading = false;
      scheduleRender();
    },
    (err) => handleSnapshotError("rombel", err)
  );

  onSnapshot(
    collection(db, "fasilitas"),
    (snap) => {
      state.fasilitas = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
      state.loading = false;
      scheduleRender();
    },
    (err) => handleSnapshotError("fasilitas", err)
  );

  onSnapshot(
    collection(db, "program"),
    (snap) => {
      state.program = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
      state.loading = false;
      scheduleRender();
    },
    (err) => handleSnapshotError("program", err)
  );

  listenOrderedCollection("pengumuman", "pengumuman");
  listenOrderedCollection("berita", "berita");
  listenOrderedCollection("galeri", "galeri");
}

renderPage();
initNavigation();
initRealtimeListeners();

loadingFallbackTimer = setTimeout(() => {
  if (state.loading) {
    state.loading = false;
    renderPage();
  }
}, 2500);
