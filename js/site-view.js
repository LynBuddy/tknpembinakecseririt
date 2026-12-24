export const DEFAULT_PROFIL = {
  namaSekolah: "TK Negeri Pembina Kecamatan Seririt",
  npsn: "69871260",
  akreditasi: "Terakreditasi B",
  alamat: "Kecamatan Seririt, Kabupaten Buleleng, Bali",
  jamOperasional: "Senin - Jumat: 07.30 - 12.00 WITA",
  namaKepsek: "Kepala Sekolah TK Negeri Pembina Kecamatan Seririt",
  fotoKepsek: "",
  heroImage: "",
  videoSekolah: "",
  sambutanKepsek: "Selamat datang di website resmi TK Negeri Pembina Kecamatan Seririt. Kami berkomitmen menghadirkan layanan PAUD yang aman, ramah anak, dan menyenangkan.",
  visi: "Mewujudkan peserta didik yang beriman, kreatif, mandiri, dan berbudaya.",
  sejarah: "TK Negeri Pembina Kecamatan Seririt melayani pendidikan anak usia dini di wilayah Kecamatan Seririt, Kabupaten Buleleng, Bali."
};

export const DEFAULT_ROMBEL = {
  taman_bermain: { nama: "Taman Bermain / Kelompok Bermain", usia: "2 - 4 Tahun", kuota: "Menyesuaikan", deskripsi: "Stimulasi motorik, bahasa, dan sosialisasi awal." },
  kelompok_a: { nama: "Kelompok A", usia: "4 - 5 Tahun", kuota: "Menyesuaikan", deskripsi: "Pengembangan kognitif, kreativitas, dan kemandirian." },
  kelompok_b: { nama: "Kelompok B", usia: "5 - 6 Tahun", kuota: "Menyesuaikan", deskripsi: "Persiapan matang menuju jenjang Sekolah Dasar." }
};

export function escapeHtml(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export function safeMediaUrl(url) {
  const raw = String(url ?? "").trim();
  if (!raw) return "";
  if (/^https?:\/\//i.test(raw)) return raw;
  return "";
}

export function isImageLike(url, type = "") {
  if (type === "image") return Boolean(safeMediaUrl(url));
  return /\.(jpg|jpeg|png|webp|gif)(\?.*)?$/i.test(url) || /res\.cloudinary\.com/i.test(url);
}

export function extractYouTubeId(url) {
  const raw = String(url ?? "").trim();
  if (!raw) return "";
  const match = raw.match(/(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([A-Za-z0-9_-]{6,})/);
  return match ? match[1] : "";
}

export function toMillis(ts) {
  if (!ts) return 0;
  if (typeof ts.toMillis === "function") return ts.toMillis();
  if (typeof ts.seconds === "number") return ts.seconds * 1000;
  const parsed = Date.parse(ts);
  return Number.isNaN(parsed) ? 0 : parsed;
}

function menuDotsHtml({ col, id, canDelete = true, label = "Opsi" }) {
  return `
    <div class="relative z-20" data-menu-root>
      <button
        type="button"
        data-menu-toggle
        aria-label="${escapeHtml(label)}"
        class="w-8 h-8 rounded-full bg-white/95 hover:bg-slate-100 text-slate-700 border border-slate-200 shadow-sm flex items-center justify-center"
      >
        <i data-lucide="more-vertical" class="w-4 h-4"></i>
      </button>
      <div
        data-menu-dropdown
        class="hidden absolute right-0 mt-1.5 w-44 rounded-2xl bg-white border border-slate-200 shadow-xl py-1.5 text-left"
      >
        <button
          type="button"
          data-action="edit"
          data-col="${escapeHtml(col)}"
          data-id="${escapeHtml(id)}"
          class="w-full px-3.5 py-2 text-xs font-bold text-slate-700 hover:bg-sky-50 hover:text-sky-700 flex items-center gap-2"
        >
          <i data-lucide="pencil" class="w-3.5 h-3.5"></i> Edit / Ganti
        </button>
        ${canDelete ? `
          <button
            type="button"
            data-action="delete"
            data-col="${escapeHtml(col)}"
            data-id="${escapeHtml(id)}"
            class="w-full px-3.5 py-2 text-xs font-bold text-rose-600 hover:bg-rose-50 flex items-center gap-2"
          >
            <i data-lucide="trash-2" class="w-3.5 h-3.5"></i> Hapus
          </button>
        ` : ""}
      </div>
    </div>
  `;
}

function renderVideoPlayer(url, title = "Video Profil Sekolah") {
  const safeUrl = safeMediaUrl(url);
  if (!safeUrl) {
    return `
      <div class="w-full h-64 sm:h-80 rounded-2xl bg-slate-50 border border-dashed border-slate-200 flex flex-col items-center justify-center text-slate-400 p-6 text-center">
        <i data-lucide="video" class="w-10 h-10 mb-2 text-sky-500"></i>
        <p class="text-sm font-bold text-slate-600">Video Profil Sekolah Belum Diunggah</p>
        <p class="text-xs mt-1">Admin dapat mengunggah video MP4 atau menempelkan tautan YouTube melalui menu titik tiga.</p>
      </div>
    `;
  }

  const ytId = extractYouTubeId(safeUrl);
  if (ytId) {
    return `
      <div class="w-full aspect-video rounded-2xl overflow-hidden border border-slate-200 bg-black">
        <iframe
          src="https://www.youtube.com/embed/${escapeHtml(ytId)}"
          title="${escapeHtml(title)}"
          class="w-full h-full"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowfullscreen
        ></iframe>
      </div>
    `;
  }

  return `
    <div class="w-full rounded-2xl overflow-hidden border border-slate-200 bg-black">
      <video src="${escapeHtml(safeUrl)}" controls preload="metadata" class="w-full max-h-[460px] object-contain mx-auto"></video>
    </div>
  `;
}

export function renderTopNav(activePage, isAdmin = false) {
  const items = [
    { id: "beranda", label: "Beranda" },
    { id: "profil", label: "Profil Sekolah" },
    { id: "gtk", label: "Guru & GTK" },
    { id: "rombel", label: "Rombongan Belajar" },
    { id: "fasilitas", label: "Fasilitas" },
    { id: "program", label: "Program" },
    { id: "informasi", label: "SPMB & Info" },
    { id: "berita", label: "Berita" },
    { id: "galeri", label: "Galeri" }
  ];

  return `
    <nav class="flex flex-wrap items-center gap-1 sm:gap-2">
      ${items.map((it) => {
        const active = activePage === it.id;
        return `
          <button
            type="button"
            data-nav="${it.id}"
            class="px-3 py-1.5 rounded-full text-xs sm:text-sm font-semibold transition ${
              active
                ? "bg-sky-100 text-sky-800"
                : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
            }"
          >
            ${it.label}
          </button>
        `;
      }).join("")}
      ${isAdmin ? `
        <span class="ml-1 px-2.5 py-1 rounded-full text-[11px] font-extrabold bg-emerald-100 text-emerald-800">
          Mode Edit Aktif
        </span>
      ` : ""}
    </nav>
  `;
}

export function renderSiteContent(state, isAdmin = false) {
  if (state.loading) {
    return `
      <div class="py-24 px-4 flex flex-col items-center justify-center text-center gap-4">
        <div class="w-12 h-12 rounded-full border-4 border-sky-200 border-t-sky-600 animate-spin"></div>
        <p class="text-slate-600 font-semibold text-sm">Memuat informasi ${escapeHtml(state.profil.namaSekolah)}...</p>
      </div>
    `;
  }

  const p = state.profil;
  const page = state.activePage;

  if (page === "profil") {
    const kepsekUrl = safeMediaUrl(p.fotoKepsek);
    return `
      <section class="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-8">
        <div class="bg-white rounded-3xl p-8 border border-slate-100 shadow-sm relative space-y-6">
          ${isAdmin ? `<div class="absolute top-5 right-5">${menuDotsHtml({ col: "settings", id: "profil", canDelete: false, label: "Edit Profil Sekolah" })}</div>` : ""}
          <div class="space-y-2 pr-10">
            <span class="inline-block px-3 py-1 rounded-full bg-sky-50 text-sky-700 text-xs font-bold">Profil Satuan Pendidikan</span>
            <h1 class="text-2xl sm:text-3xl font-black text-slate-900">${escapeHtml(p.namaSekolah)}</h1>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-sm">
            <div class="p-4 rounded-2xl bg-slate-50 border border-slate-100">
              <span class="text-xs text-slate-400 block">NPSN</span>
              <strong class="text-slate-800">${escapeHtml(p.npsn)}</strong>
            </div>
            <div class="p-4 rounded-2xl bg-slate-50 border border-slate-100">
              <span class="text-xs text-slate-400 block">Akreditasi</span>
              <strong class="text-slate-800">${escapeHtml(p.akreditasi)}</strong>
            </div>
            <div class="p-4 rounded-2xl bg-slate-50 border border-slate-100">
              <span class="text-xs text-slate-400 block">Jam Layanan</span>
              <strong class="text-slate-800">${escapeHtml(p.jamOperasional)}</strong>
            </div>
            <div class="p-4 rounded-2xl bg-slate-50 border border-slate-100">
              <span class="text-xs text-slate-400 block">Lokasi</span>
              <strong class="text-slate-800">${escapeHtml(p.alamat)}</strong>
            </div>
          </div>

          <div class="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center pt-2">
            <div class="lg:col-span-4 flex flex-col items-center text-center p-5 rounded-2xl bg-slate-50 border border-slate-100">
              ${kepsekUrl
                ? `<img src="${escapeHtml(kepsekUrl)}" alt="${escapeHtml(p.namaKepsek)}" class="w-28 h-28 rounded-full object-cover border-4 border-white shadow mb-3" />`
                : `<div class="w-28 h-28 rounded-full bg-sky-100 text-sky-700 flex items-center justify-center mb-3"><i data-lucide="user-check" class="w-10 h-10"></i></div>`
              }
              <h2 class="font-extrabold text-slate-800 text-base">${escapeHtml(p.namaKepsek)}</h2>
              <p class="text-xs text-slate-500">Kepala Sekolah</p>
            </div>
            <div class="lg:col-span-8 space-y-4">
              <div class="space-y-1.5">
                <h3 class="text-base font-black text-slate-800">Sambutan Kepala Sekolah</h3>
                <p class="text-sm text-slate-600 leading-relaxed whitespace-pre-line">${escapeHtml(p.sambutanKepsek)}</p>
              </div>
              <div class="p-4 rounded-2xl bg-sky-50/80 border border-sky-100 space-y-1">
                <h3 class="text-sm font-black text-sky-900">Visi Sekolah</h3>
                <p class="text-sm text-slate-700 leading-relaxed">${escapeHtml(p.visi)}</p>
              </div>
              <div class="space-y-1.5">
                <h3 class="text-base font-black text-slate-800">Sejarah Singkat</h3>
                <p class="text-sm text-slate-600 leading-relaxed whitespace-pre-line">${escapeHtml(p.sejarah)}</p>
              </div>
            </div>
          </div>
        </div>
      </section>
    `;
  }

  if (page === "gtk") {
    return `
      <section class="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-6">
        <div class="flex items-center justify-between gap-3">
          <div>
            <h1 class="text-2xl font-black text-slate-900">Guru &amp; Tenaga Kependidikan (GTK)</h1>
            <p class="text-xs text-slate-500 mt-0.5">Profil lengkap pendidik dan tenaga kependidikan sekolah.</p>
          </div>
          ${isAdmin ? `<button type="button" data-action="add" data-col="gtk" class="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold">+ Tambah GTK</button>` : ""}
        </div>
        ${state.gtk.length ? `
          <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            ${state.gtk.map((g) => {
              const foto = safeMediaUrl(g.foto || g.mediaUrl || g.fileUrl);
              return `
                <div class="p-5 rounded-3xl border border-slate-100 bg-white shadow-sm relative flex items-start gap-4">
                  ${isAdmin ? `<div class="absolute top-3.5 right-3.5">${menuDotsHtml({ col: "gtk", id: g.id })}</div>` : ""}
                  ${foto
                    ? `<img src="${escapeHtml(foto)}" alt="${escapeHtml(g.nama || "")}" class="w-20 h-20 rounded-2xl object-cover border border-slate-200 shrink-0" />`
                    : `<div class="w-20 h-20 rounded-2xl bg-sky-100 text-sky-700 flex items-center justify-center shrink-0 font-black text-xl">${escapeHtml((g.nama || "G").slice(0, 1))}</div>`
                  }
                  <div class="min-w-0 pr-7 space-y-1">
                    <h2 class="font-extrabold text-slate-800 text-sm leading-snug">${escapeHtml(g.nama || "GTK")}</h2>
                    <p class="text-xs font-semibold text-sky-700">${escapeHtml(g.jabatan || "Tenaga Pendidik")}</p>
                    <p class="text-xs text-slate-500">
                      <span class="font-semibold text-slate-600">Pendidikan Terakhir:</span> ${escapeHtml(g.pendidikan || "-")}
                    </p>
                  </div>
                </div>
              `;
            }).join("")}
          </div>
        ` : `<div class="bg-white rounded-3xl p-8 text-sm text-slate-400 border border-slate-100">Data GTK belum tersedia.</div>`}
      </section>
    `;
  }

  if (page === "rombel") {
    const entries = Object.entries(state.rombel || {});
    return `
      <section class="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-6">
        <h1 class="text-2xl font-black text-slate-900">Rombongan Belajar</h1>
        <div class="grid grid-cols-1 md:grid-cols-3 gap-5">
          ${entries.map(([key, r]) => `
            <div class="p-6 rounded-3xl bg-white border border-slate-100 shadow-sm relative space-y-2">
              ${isAdmin ? `<div class="absolute top-4 right-4">${menuDotsHtml({ col: "rombel", id: key, canDelete: false })}</div>` : ""}
              <h2 class="font-extrabold text-slate-800 pr-8">${escapeHtml(r.nama || key)}</h2>
              <p class="text-xs font-bold text-sky-700">${escapeHtml(r.usia || "")}</p>
              <p class="text-sm text-slate-600">${escapeHtml(r.deskripsi || "")}</p>
            </div>
          `).join("")}
        </div>
      </section>
    `;
  }

  if (page === "fasilitas" || page === "program") {
    const isFas = page === "fasilitas";
    const items = isFas ? state.fasilitas : state.program;
    return `
      <section class="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-6">
        <div class="flex items-center justify-between gap-3">
          <h1 class="text-2xl font-black text-slate-900">${isFas ? "Fasilitas Sekolah" : "Program Sekolah"}</h1>
          ${isAdmin ? `<button type="button" data-action="add" data-col="${page}" class="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold">+ Tambah ${isFas ? "Fasilitas" : "Program"}</button>` : ""}
        </div>
        ${items.length ? `
          <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            ${items.map((item) => {
              const foto = safeMediaUrl(item.foto || item.mediaUrl || item.fileUrl);
              return `
                <article class="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden relative">
                  ${isAdmin ? `<div class="absolute top-3 right-3">${menuDotsHtml({ col: page, id: item.id })}</div>` : ""}
                  ${foto ? `<img src="${escapeHtml(foto)}" alt="${escapeHtml(item.nama || item.judul || "")}" class="w-full h-44 object-cover" />` : ""}
                  <div class="p-4 space-y-1">
                    <h2 class="font-bold text-slate-800 pr-6">${escapeHtml(item.nama || item.judul || "Item")}</h2>
                    <p class="text-xs text-slate-600">${escapeHtml(item.deskripsi || item.isi || "")}</p>
                  </div>
                </article>
              `;
            }).join("")}
          </div>
        ` : `<div class="bg-white rounded-3xl p-8 text-sm text-slate-400 border border-slate-100">Belum ada data.</div>`}
      </section>
    `;
  }

  if (page === "informasi" || page === "berita") {
    const isBerita = page === "berita";
    const items = isBerita ? state.berita : state.pengumuman;
    const col = isBerita ? "berita" : "pengumuman";
    return `
      <section class="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-6">
        <div class="flex items-center justify-between gap-3">
          <h1 class="text-2xl font-black text-slate-900">${isBerita ? "Berita Kegiatan" : "Pengumuman & SPMB"}</h1>
          ${isAdmin ? `<button type="button" data-action="add" data-col="${col}" class="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold">+ Tambah ${isBerita ? "Berita" : "Pengumuman"}</button>` : ""}
        </div>
        ${items.length ? `
          <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
            ${items.map((item) => {
              const img = safeMediaUrl(item.fileUrl || item.mediaUrl || item.foto);
              return `
                <article class="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden relative">
                  ${isAdmin ? `<div class="absolute top-3 right-3">${menuDotsHtml({ col, id: item.id })}</div>` : ""}
                  ${img ? `<img src="${escapeHtml(img)}" alt="${escapeHtml(item.judul || "")}" class="w-full h-48 object-cover" />` : ""}
                  <div class="p-5 space-y-1.5">
                    <div class="text-xs font-bold text-sky-700">${escapeHtml(item.kategori || "Info Resmi")} • ${escapeHtml(item.tanggal || "")}</div>
                    <h2 class="font-bold text-slate-800 pr-6">${escapeHtml(item.judul || item.nama || "Informasi")}</h2>
                    <p class="text-sm text-slate-600 whitespace-pre-line">${escapeHtml(item.isi || item.deskripsi || "")}</p>
                  </div>
                </article>
              `;
            }).join("")}
          </div>
        ` : `<div class="bg-white rounded-3xl p-8 text-sm text-slate-400 border border-slate-100">Belum ada data.</div>`}
      </section>
    `;
  }

  if (page === "galeri") {
    const categories = ["Semua", ...new Set(state.galeri.map((g) => g.kategori).filter(Boolean))];
    const filtered = state.galleryFilter === "Semua"
      ? state.galeri
      : state.galeri.filter((g) => g.kategori === state.galleryFilter);

    return `
      <section class="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-6">
        <div class="flex flex-wrap items-center justify-between gap-4">
          <h1 class="text-2xl font-black text-slate-900">Galeri Foto &amp; Video</h1>
          <div class="flex flex-wrap items-center gap-2">
            ${categories.map((cat) => `
              <button type="button" data-gallery-filter="${escapeHtml(cat)}" class="px-3.5 py-1.5 rounded-full text-xs font-bold ${state.galleryFilter === cat ? "bg-sky-600 text-white" : "bg-white text-slate-700 border border-slate-200"}">
                ${escapeHtml(cat)}
              </button>
            `).join("")}
            ${isAdmin ? `<button type="button" data-action="add" data-col="galeri" class="px-4 py-1.5 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold">+ Unggah Foto</button>` : ""}
          </div>
        </div>
        ${filtered.length ? `
          <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            ${filtered.map((item) => {
              const url = safeMediaUrl(item.mediaUrl || item.fileUrl || item.foto);
              const type = item.mediaType || item.fileType || "image";
              return `
                <article class="bg-white rounded-2xl overflow-hidden border border-slate-100 shadow-sm relative">
                  ${isAdmin ? `<div class="absolute top-3 right-3">${menuDotsHtml({ col: "galeri", id: item.id })}</div>` : ""}
                  ${type === "video" && url
                    ? `<video src="${escapeHtml(url)}" controls class="w-full h-52 object-cover bg-black"></video>`
                    : url && isImageLike(url, type)
                      ? `<img src="${escapeHtml(url)}" alt="${escapeHtml(item.judul || "Galeri")}" class="w-full h-52 object-cover" />`
                      : `<div class="w-full h-52 bg-slate-100 flex items-center justify-center text-xs text-slate-400">Lampiran / Tautan</div>`
                  }
                  <div class="p-4 space-y-1">
                    <span class="text-[11px] font-bold text-sky-700">${escapeHtml(item.kategori || "Dokumentasi")}</span>
                    <h2 class="font-bold text-slate-800 pr-6">${escapeHtml(item.judul || "Kegiatan")}</h2>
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

  // Beranda (default)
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
        <div class="lg:col-span-5 relative">
          ${isAdmin ? `<div class="absolute top-3 right-3">${menuDotsHtml({ col: "hero", id: "profil", canDelete: true, label: "Opsi Foto Beranda" })}</div>` : ""}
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

      <!-- Slot Video Sekolah di Beranda -->
      <div class="bg-white rounded-3xl p-6 sm:p-8 border border-slate-100 shadow-sm relative space-y-4">
        <div class="flex items-center justify-between gap-3">
          <div>
            <h2 class="text-xl font-black text-slate-800">Video Profil Sekolah</h2>
            <p class="text-xs text-slate-500">Suasana belajar, kegiatan anak, dan lingkungan ${escapeHtml(p.namaSekolah)}.</p>
          </div>
          ${isAdmin ? menuDotsHtml({ col: "video", id: "profil", canDelete: true, label: "Opsi Video Sekolah" }) : ""}
        </div>
        ${renderVideoPlayer(p.videoSekolah, `Video Profil ${p.namaSekolah}`)}
      </div>

      <div class="grid grid-cols-1 md:grid-cols-3 gap-6 bg-white rounded-3xl p-6 border border-slate-100 shadow-sm relative">
        ${isAdmin ? `<div class="absolute top-4 right-4">${menuDotsHtml({ col: "settings", id: "profil", canDelete: false, label: "Opsi Profil Kepsek" })}</div>` : ""}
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
            <article class="p-4 rounded-2xl bg-slate-50 border border-slate-100 relative space-y-1">
              ${isAdmin ? `<div class="absolute top-3 right-3">${menuDotsHtml({ col: "pengumuman", id: item.id })}</div>` : ""}
              <div class="text-[11px] font-bold text-sky-700">${escapeHtml(item.kategori || "Info Resmi")} • ${escapeHtml(item.tanggal || "")}</div>
              <h3 class="font-bold text-slate-800 text-sm pr-6">${escapeHtml(item.judul || item.nama || "Pengumuman")}</h3>
              <p class="text-xs text-slate-600 line-clamp-2">${escapeHtml(item.isi || item.deskripsi || "")}</p>
            </article>
          `).join("") : `<p class="text-sm text-slate-400">Belum ada pengumuman terbaru.</p>`}
        </div>

        <div class="bg-white rounded-3xl p-6 border border-slate-100 shadow-sm space-y-4">
          <div class="flex items-center justify-between">
            <h2 class="text-lg font-black text-slate-800">Berita Kegiatan</h2>
            <button type="button" data-nav="berita" class="text-xs font-bold text-sky-600 hover:underline">Semua</button>
          </div>
          ${beritaTerbaru.length ? beritaTerbaru.map((item) => {
            const img = safeMediaUrl(item.fileUrl || item.mediaUrl || item.foto);
            return `
              <article class="flex gap-3 p-3 rounded-2xl bg-slate-50 border border-slate-100 relative">
                ${isAdmin ? `<div class="absolute top-2.5 right-2.5">${menuDotsHtml({ col: "berita", id: item.id })}</div>` : ""}
                ${img ? `<img src="${escapeHtml(img)}" alt="${escapeHtml(item.judul || "")}" class="w-20 h-16 rounded-xl object-cover shrink-0" />` : ""}
                <div class="min-w-0 pr-6">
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
                <div class="rounded-2xl overflow-hidden border border-slate-100 bg-slate-50 relative">
                  ${isAdmin ? `<div class="absolute top-2.5 right-2.5">${menuDotsHtml({ col: "galeri", id: item.id })}</div>` : ""}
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

export function bindMenuDots(container, { onEdit, onDelete, onAdd }) {
  container.querySelectorAll("[data-menu-toggle]").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      const root = btn.closest("[data-menu-root]");
      const dropdown = root?.querySelector("[data-menu-dropdown]");
      const willOpen = dropdown?.classList.contains("hidden");
      document.querySelectorAll("[data-menu-dropdown]").forEach((d) => d.classList.add("hidden"));
      if (dropdown && willOpen) dropdown.classList.remove("hidden");
    });
  });

  container.querySelectorAll('[data-action="edit"]').forEach((btn) => {
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      document.querySelectorAll("[data-menu-dropdown]").forEach((d) => d.classList.add("hidden"));
      onEdit?.(btn.dataset.col, btn.dataset.id);
    });
  });

  container.querySelectorAll('[data-action="delete"]').forEach((btn) => {
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      document.querySelectorAll("[data-menu-dropdown]").forEach((d) => d.classList.add("hidden"));
      onDelete?.(btn.dataset.col, btn.dataset.id);
    });
  });

  container.querySelectorAll('[data-action="add"]').forEach((btn) => {
    btn.addEventListener("click", () => onAdd?.(btn.dataset.col));
  });
}

if (!window.__siteMenuOutsideBound) {
  window.__siteMenuOutsideBound = true;
  document.addEventListener("click", () => {
    document.querySelectorAll("[data-menu-dropdown]").forEach((d) => d.classList.add("hidden"));
  });
}
