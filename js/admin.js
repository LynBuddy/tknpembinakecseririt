import { db, auth, CLOUDINARY_CLOUD_NAME, CLOUDINARY_UPLOAD_PRESET } from "./firebase-config.js";
import {
  signInWithEmailAndPassword,
  onAuthStateChanged,
  signOut
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import {
  collection,
  addDoc,
  setDoc,
  doc,
  deleteDoc,
  onSnapshot,
  query,
  orderBy,
  serverTimestamp
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

let activeTab = "berita";
let selectedFile = null;
let cachedLists = {
  berita: [],
  pengumuman: [],
  galeri: [],
  gtk: [],
  rombel: {}
};

// Pantau Status Login
onAuthStateChanged(auth, (user) => {
  if (user) {
    document.getElementById("login-screen").classList.add("hidden");
    document.getElementById("admin-dashboard").classList.remove("hidden");
    listenAdminData();
    renderAdminWorkspace();
  } else {
    document.getElementById("login-screen").classList.remove("hidden");
    document.getElementById("admin-dashboard").classList.add("hidden");
  }
  lucide.createIcons();
});

// Proses Login
document.getElementById("login-form").addEventListener("submit", async (e) => {
  e.preventDefault();
  const email = document.getElementById("login-email").value;
  const pass = document.getElementById("login-password").value;
  const errEl = document.getElementById("login-error");
  errEl.classList.add("hidden");

  try {
    await signInWithEmailAndPassword(auth, email, pass);
  } catch (err) {
    errEl.textContent = "Email atau kata sandi belum sesuai. Silakan periksa kembali.";
    errEl.classList.remove("hidden");
  }
});

document.getElementById("logout-btn").addEventListener("click", () => signOut(auth));

// Notifikasi Ramah Pengguna
function showToast(msg) {
  const box = document.getElementById("toast-box");
  document.getElementById("toast-message").textContent = msg;
  box.classList.remove("hidden");
  lucide.createIcons();
  setTimeout(() => box.classList.add("hidden"), 4000);
}

// Sinkronisasi Daftar Konten di Panel Admin
function listenAdminData() {
  onSnapshot(query(collection(db, "berita"), orderBy("createdAt", "desc")), (s) => {
    cachedLists.berita = s.docs.map((d) => ({ id: d.id, ...d.data() }));
    if (activeTab === "berita") renderAdminWorkspace();
  });
  onSnapshot(query(collection(db, "pengumuman"), orderBy("createdAt", "desc")), (s) => {
    cachedLists.pengumuman = s.docs.map((d) => ({ id: d.id, ...d.data() }));
    if (activeTab === "pengumuman") renderAdminWorkspace();
  });
  onSnapshot(query(collection(db, "galeri"), orderBy("createdAt", "desc")), (s) => {
    cachedLists.galeri = s.docs.map((d) => ({ id: d.id, ...d.data() }));
    if (activeTab === "galeri") renderAdminWorkspace();
  });
  onSnapshot(query(collection(db, "gtk"), orderBy("urutan", "asc")), (s) => {
    cachedLists.gtk = s.docs.map((d) => ({ id: d.id, ...d.data() }));
    if (activeTab === "gtk") renderAdminWorkspace();
  });
  onSnapshot(collection(db, "rombel"), (s) => {
    s.forEach((d) => (cachedLists.rombel[d.id] = d.data()));
    if (activeTab === "rombel") renderAdminWorkspace();
  });
}

window.switchAdminTab = function (tab) {
  activeTab = tab;
  selectedFile = null;
  document.querySelectorAll(".admin-tab").forEach((btn) => {
    const isActive = btn.dataset.tab === tab;
    btn.classList.toggle("bg-sky-50", isActive);
    btn.classList.toggle("text-sky-700", isActive);
    btn.classList.toggle("text-slate-600", !isActive);
  });
  renderAdminWorkspace();
};

// Pembantu Unggah Foto, Video & PDF Gratis via Cloudinary
async function uploadMediaFile(file, folder) {
  if (!file) return { url: "", type: "" };

  let type = "image";
  if (file.type.includes("video")) type = "video";
  else if (file.type.includes("pdf")) type = "pdf";

  const formData = new FormData();
  formData.append("file", file);
  formData.append("upload_preset", CLOUDINARY_UPLOAD_PRESET);
  formData.append("folder", folder);

  const endpoint = `https://api.cloudinary.com/v1_1/${CLOUDINARY_CLOUD_NAME}/auto/upload`;

  const response = await fetch(endpoint, {
    method: "POST",
    body: formData
  });

  if (!response.ok) {
    throw new Error("Gagal mengunggah file. Pastikan Cloud Name dan Upload Preset Unsigned sudah benar.");
  }

  const data = await response.json();
  return { url: data.secure_url, type };
}

// Komponen Kotak Pilih / Seret File dengan Pratinjau
function fileDropzoneHTML(label, accept = "image/*,video/*,.pdf") {
  return `
    <div class="space-y-2">
      <label class="block text-sm font-bold text-slate-700">${label}</label>
      <div id="dropzone-area" onclick="document.getElementById('file-input').click()"
        class="border-2 border-dashed border-sky-300 bg-sky-50/50 hover:bg-sky-50 rounded-2xl p-6 text-center cursor-pointer transition">
        <i data-lucide="upload-cloud" class="w-10 h-10 text-sky-600 mx-auto mb-2"></i>
        <p class="text-sm font-bold text-slate-700">Klik untuk Pilih Foto / Video / File PDF dari Perangkat</p>
        <p class="text-xs text-slate-500 mt-1">Atau seret dan lepaskan file ke dalam kotak biru ini</p>
        <input type="file" id="file-input" accept="${accept}" class="hidden" />
      </div>
      <div id="file-preview-box" class="hidden p-4 rounded-2xl bg-white border border-slate-200"></div>
    </div>
  `;
}

function attachDropzoneEvents() {
  const input = document.getElementById("file-input");
  const area = document.getElementById("dropzone-area");
  if (!input || !area) return;

  const handleFile = (file) => {
    if (!file) return;
    selectedFile = file;
    const preview = document.getElementById("file-preview-box");
    preview.classList.remove("hidden");

    const objectUrl = URL.createObjectURL(file);
    if (file.type.includes("image")) {
      preview.innerHTML = `<p class="text-xs font-bold text-emerald-600 mb-2">Pratinjau Foto Siap Tayang:</p><img src="${objectUrl}" class="max-h-56 rounded-xl mx-auto" />`;
    } else if (file.type.includes("video")) {
      preview.innerHTML = `<p class="text-xs font-bold text-emerald-600 mb-2">Pratinjau Video Siap Tayang:</p><video src="${objectUrl}" controls class="max-h-56 rounded-xl mx-auto"></video>`;
    } else {
      preview.innerHTML = `<p class="text-sm font-bold text-rose-700 flex items-center gap-2"><i data-lucide="file-text" class="w-5 h-5"></i> Dokumen PDF Terpilih: ${file.name}</p>`;
    }
    lucide.createIcons();
  };

  input.addEventListener("change", (e) => handleFile(e.target.files[0]));
  area.addEventListener("dragover", (e) => {
    e.preventDefault();
    area.classList.add("bg-sky-100");
  });
  area.addEventListener("dragleave", () => area.classList.remove("bg-sky-100"));
  area.addEventListener("drop", (e) => {
    e.preventDefault();
    area.classList.remove("bg-sky-100");
    handleFile(e.dataTransfer.files[0]);
  });
}

/* ==================== RENDER FORMULIR PENGELOLA ==================== */

function renderAdminWorkspace() {
  const ws = document.getElementById("admin-workspace");

  if (activeTab === "berita") {
    ws.innerHTML = `
      <div class="space-y-8">
        <div class="bg-white rounded-3xl p-6 sm:p-8 shadow-sm border border-slate-200 space-y-5">
          <h2 class="text-2xl font-black text-slate-800 flex items-center gap-2">
            <span class="p-2 rounded-xl bg-emerald-100 text-emerald-600"><i data-lucide="plus-circle" class="w-6 h-6"></i></span>
            Tulis Berita Kegiatan Baru
          </h2>
          <form id="form-berita" class="space-y-4">
            <div>
              <label class="block text-sm font-bold text-slate-700 mb-1">Judul Berita Kegiatan</label>
              <input type="text" id="berita-judul" required placeholder="Contoh: Keceriaan Anak-Anak Bermain Angklung Bali" class="w-full px-4 py-3 rounded-xl border border-slate-300" />
            </div>
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label class="block text-sm font-bold text-slate-700 mb-1">Tanggal Kegiatan</label>
                <input type="text" id="berita-tanggal" required value="24 Desember 2026" class="w-full px-4 py-3 rounded-xl border border-slate-300" />
              </div>
              <div>
                <label class="block text-sm font-bold text-slate-700 mb-1">Nama Penulis</label>
                <input type="text" id="berita-penulis" required value="Guru Kelas TK Pembina" class="w-full px-4 py-3 rounded-xl border border-slate-300" />
              </div>
            </div>
            <div>
              <label class="block text-sm font-bold text-slate-700 mb-1">Cerita / Isi Berita</label>
              <textarea id="berita-isi" rows="4" required placeholder="Ceritakan keseruan kegiatan anak-anak hari ini..." class="w-full px-4 py-3 rounded-xl border border-slate-300"></textarea>
            </div>
            ${fileDropzoneHTML("Lampiran Foto, Video, atau Dokumen PDF (Opsional)")}
            <button type="submit" id="btn-submit-berita" class="px-8 py-4 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-base shadow-lg flex items-center gap-2">
              <i data-lucide="send" class="w-5 h-5"></i> Simpan & Tayangkan Berita
            </button>
          </form>
        </div>

        <div class="space-y-3">
          <h3 class="text-lg font-extrabold text-slate-800">Daftar Berita yang Sudah Tayang</h3>
          ${cachedLists.berita.map((b) => `
            <div class="bg-white p-4 rounded-2xl border border-slate-200 flex justify-between items-center gap-4">
              <div>
                <h4 class="font-bold text-slate-800">${b.judul}</h4>
                <p class="text-xs text-slate-400">${b.tanggal} • ${b.penulis}</p>
              </div>
              <button onclick="deleteContent('berita', '${b.id}')" class="px-4 py-2 rounded-xl bg-rose-50 text-rose-600 font-bold text-xs hover:bg-rose-100">Hapus</button>
            </div>
          `).join("")}
        </div>
      </div>
    `;
    attachDropzoneEvents();
    document.getElementById("form-berita").addEventListener("submit", async (e) => {
      e.preventDefault();
      const btn = document.getElementById("btn-submit-berita");
      btn.disabled = true;
      btn.textContent = "Sedang Mengunggah & Menayangkan...";

      try {
        const media = await uploadMediaFile(selectedFile, "berita");
        await addDoc(collection(db, "berita"), {
          judul: document.getElementById("berita-judul").value,
          tanggal: document.getElementById("berita-tanggal").value,
          penulis: document.getElementById("berita-penulis").value,
          isi: document.getElementById("berita-isi").value,
          fileUrl: media.url,
          fileType: media.type,
          createdAt: serverTimestamp()
        });

        selectedFile = null;
        showToast("Berhasil! Berita kegiatan sudah tayang di website sekolah.");
        renderAdminWorkspace();
      } catch (err) {
        alert(err.message);
        btn.disabled = false;
        btn.textContent = "Simpan & Tayangkan Berita";
      }
    });
  }

  else if (activeTab === "pengumuman") {
    ws.innerHTML = `
      <div class="space-y-8">
        <div class="bg-white rounded-3xl p-6 sm:p-8 shadow-sm border border-slate-200 space-y-5">
          <h2 class="text-2xl font-black text-slate-800 flex items-center gap-2">
            <span class="p-2 rounded-xl bg-amber-100 text-amber-600"><i data-lucide="megaphone" class="w-6 h-6"></i></span>
            Buat Pengumuman / Info SPMB Baru
          </h2>
          <form id="form-pengumuman" class="space-y-4">
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label class="block text-sm font-bold text-slate-700 mb-1">Jenis Informasi</label>
                <select id="info-kategori" class="w-full px-4 py-3 rounded-xl border border-slate-300 bg-white">
                  <option value="Info SPMB">Info SPMB (Penerimaan Murid Baru)</option>
                  <option value="Kalender Akademik">Kalender Akademik</option>
                  <option value="Surat Edaran Orang Tua">Surat Edaran Orang Tua</option>
                </select>
              </div>
              <div>
                <label class="block text-sm font-bold text-slate-700 mb-1">Tanggal Pengumuman</label>
                <input type="text" id="info-tanggal" required value="24 Desember 2026" class="w-full px-4 py-3 rounded-xl border border-slate-300" />
              </div>
            </div>
            <div>
              <label class="block text-sm font-bold text-slate-700 mb-1">Judul Pengumuman</label>
              <input type="text" id="info-judul" required placeholder="Contoh: Jadwal Pendaftaran Murid Baru Tahun Ajaran 2027/2028" class="w-full px-4 py-3 rounded-xl border border-slate-300" />
            </div>
            <div>
              <label class="block text-sm font-bold text-slate-700 mb-1">Isi Pengumuman Lengkap</label>
              <textarea id="info-isi" rows="4" required placeholder="Tuliskan rincian informasi untuk orang tua murid..." class="w-full px-4 py-3 rounded-xl border border-slate-300"></textarea>
            </div>
            ${fileDropzoneHTML("Lampirkan Brosur Foto, Video Penjelasan, atau File Edaran PDF")}
            <button type="submit" id="btn-submit-info" class="px-8 py-4 rounded-2xl bg-sky-600 hover:bg-sky-700 text-white font-extrabold text-base shadow-lg flex items-center gap-2">
              <i data-lucide="check-circle" class="w-5 h-5"></i> Simpan & Tayangkan Pengumuman
            </button>
          </form>
        </div>

        <div class="space-y-3">
          <h3 class="text-lg font-extrabold text-slate-800">Daftar Pengumuman Tayang</h3>
          ${cachedLists.pengumuman.map((p) => `
            <div class="bg-white p-4 rounded-2xl border border-slate-200 flex justify-between items-center gap-4">
              <div>
                <span class="text-xs font-bold text-sky-600">${p.kategori}</span>
                <h4 class="font-bold text-slate-800">${p.judul}</h4>
              </div>
              <button onclick="deleteContent('pengumuman', '${p.id}')" class="px-4 py-2 rounded-xl bg-rose-50 text-rose-600 font-bold text-xs hover:bg-rose-100">Hapus</button>
            </div>
          `).join("")}
        </div>
      </div>
    `;
    attachDropzoneEvents();
    document.getElementById("form-pengumuman").addEventListener("submit", async (e) => {
      e.preventDefault();
      const btn = document.getElementById("btn-submit-info");
      btn.disabled = true;
      btn.textContent = "Sedang Menayangkan...";

      try {
        const media = await uploadMediaFile(selectedFile, "pengumuman");
        await addDoc(collection(db, "pengumuman"), {
          kategori: document.getElementById("info-kategori").value,
          tanggal: document.getElementById("info-tanggal").value,
          judul: document.getElementById("info-judul").value,
          isi: document.getElementById("info-isi").value,
          fileUrl: media.url,
          fileType: media.type,
          createdAt: serverTimestamp()
        });

        selectedFile = null;
        showToast("Berhasil! Pengumuman sudah tayang dan dapat diunduh orang tua.");
        renderAdminWorkspace();
      } catch (err) {
        alert(err.message);
        btn.disabled = false;
        btn.textContent = "Simpan & Tayangkan Pengumuman";
      }
    });
  }

  else if (activeTab === "galeri") {
    ws.innerHTML = `
      <div class="space-y-8">
        <div class="bg-white rounded-3xl p-6 sm:p-8 shadow-sm border border-slate-200 space-y-5">
          <h2 class="text-2xl font-black text-slate-800">Tambah Foto atau Video ke Galeri</h2>
          <form id="form-galeri" class="space-y-4">
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label class="block text-sm font-bold text-slate-700 mb-1">Judul Dokumentasi</label>
                <input type="text" id="galeri-judul" required placeholder="Contoh: Pentas Seni Akhir Tahun" class="w-full px-4 py-3 rounded-xl border border-slate-300" />
              </div>
              <div>
                <label class="block text-sm font-bold text-slate-700 mb-1">Kategori Album</label>
                <select id="galeri-kategori" class="w-full px-4 py-3 rounded-xl border border-slate-300 bg-white">
                  <option value="Pembelajaran">Pembelajaran</option>
                  <option value="Lomba & Seni">Lomba & Seni</option>
                  <option value="Outing Class">Outing Class</option>
                  <option value="Perayaan Hari Besar">Perayaan Hari Besar</option>
                </select>
              </div>
            </div>
            ${fileDropzoneHTML("Pilih Foto atau Video dari Perangkat", "image/*,video/*")}
            <div>
              <label class="block text-sm font-bold text-slate-700 mb-1">Atau Tempel Tautan Video YouTube (Jika tidak mengunggah file video)</label>
              <input type="url" id="galeri-yt" placeholder="https://www.youtube.com/watch?v=..." class="w-full px-4 py-3 rounded-xl border border-slate-300" />
            </div>
            <button type="submit" class="px-8 py-4 rounded-2xl bg-violet-600 hover:bg-violet-700 text-white font-extrabold text-base shadow-lg">
              Simpan & Tayangkan ke Galeri
            </button>
          </form>
        </div>
      </div>
    `;
    attachDropzoneEvents();
    document.getElementById("form-galeri").addEventListener("submit", async (e) => {
      e.preventDefault();
      const ytUrl = document.getElementById("galeri-yt").value;
      let mediaUrl = ytUrl;
      let mediaType = ytUrl ? "youtube" : "image";

      try {
        if (selectedFile) {
          const up = await uploadMediaFile(selectedFile, "galeri");
          mediaUrl = up.url;
          mediaType = up.type;
        }

        await addDoc(collection(db, "galeri"), {
          judul: document.getElementById("galeri-judul").value,
          kategori: document.getElementById("galeri-kategori").value,
          mediaUrl,
          mediaType,
          createdAt: serverTimestamp()
        });

        selectedFile = null;
        showToast("Berhasil! Foto/Video sudah masuk ke Galeri Sekolah.");
        renderAdminWorkspace();
      } catch (err) {
        alert(err.message);
      }
    });
  }

  else if (activeTab === "rombel") {
    ws.innerHTML = `
      <div class="bg-white rounded-3xl p-6 sm:p-8 shadow-sm border border-slate-200 space-y-5">
        <h2 class="text-2xl font-black text-slate-800">Perbarui Data Kelas (A, B1, B2, B3)</h2>
        <form id="form-rombel" class="space-y-4">
          <div>
            <label class="block text-sm font-bold text-slate-700 mb-1">Pilih Rombongan Belajar</label>
            <select id="rombel-kode" class="w-full px-4 py-3 rounded-xl border border-slate-300 bg-white font-bold">
              <option value="A">Kelompok A</option>
              <option value="B1">Kelompok B1</option>
              <option value="B2">Kelompok B2</option>
              <option value="B3">Kelompok B3</option>
            </select>
          </div>
          <div>
            <label class="block text-sm font-bold text-slate-700 mb-1">Nama Wali Kelas (Lengkap dengan Gelar)</label>
            <input type="text" id="rombel-wali" required placeholder="Contoh: Ni Putu Ayu Lestari, S.Pd" class="w-full px-4 py-3 rounded-xl border border-slate-300" />
          </div>
          <div class="grid grid-cols-2 gap-4">
            <div>
              <label class="block text-sm font-bold text-slate-700 mb-1">Jumlah Murid Laki-Laki</label>
              <input type="number" id="rombel-laki" required value="12" class="w-full px-4 py-3 rounded-xl border border-slate-300" />
            </div>
            <div>
              <label class="block text-sm font-bold text-slate-700 mb-1">Jumlah Murid Perempuan</label>
              <input type="number" id="rombel-perempuan" required value="12" class="w-full px-4 py-3 rounded-xl border border-slate-300" />
            </div>
          </div>
          <div>
            <label class="block text-sm font-bold text-slate-700 mb-1">Deskripsi Fokus Kegiatan Kelas</label>
            <textarea id="rombel-desk" rows="3" required class="w-full px-4 py-3 rounded-xl border border-slate-300"></textarea>
          </div>
          ${fileDropzoneHTML("Ganti Foto Wali Kelas (Opsional)", "image/*")}
          <button type="submit" class="px-8 py-4 rounded-2xl bg-sky-600 hover:bg-sky-700 text-white font-extrabold text-base shadow-lg">
            Simpan Perubahan Data Kelas
          </button>
        </form>
      </div>
    `;
    attachDropzoneEvents();
    document.getElementById("form-rombel").addEventListener("submit", async (e) => {
      e.preventDefault();
      const kode = document.getElementById("rombel-kode").value;
      const payload = {
        waliKelas: document.getElementById("rombel-wali").value,
        laki: Number(document.getElementById("rombel-laki").value),
        perempuan: Number(document.getElementById("rombel-perempuan").value),
        deskripsi: document.getElementById("rombel-desk").value
      };
      try {
        if (selectedFile) {
          const up = await uploadMediaFile(selectedFile, "rombel");
          payload.fotoWali = up.url;
        }
        await setDoc(doc(db, "rombel", kode), payload, { merge: true });
        selectedFile = null;
        showToast(`Berhasil! Data Kelas ${kode} telah diperbarui.`);
      } catch (err) {
        alert(err.message);
      }
    });
  }

  else if (activeTab === "gtk") {
    ws.innerHTML = `
      <div class="space-y-8">
        <div class="bg-white rounded-3xl p-6 sm:p-8 shadow-sm border border-slate-200 space-y-5">
          <h2 class="text-2xl font-black text-slate-800">+ Tambah Data Guru / Staf GTK</h2>
          <form id="form-gtk" class="space-y-4">
            <div>
              <label class="block text-sm font-bold text-slate-700 mb-1">Nama Lengkap & Gelar</label>
              <input type="text" id="gtk-nama" required placeholder="Contoh: Ni Made Sri Wahyuni, S.Pd.AUD" class="w-full px-4 py-3 rounded-xl border border-slate-300" />
            </div>
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label class="block text-sm font-bold text-slate-700 mb-1">Jabatan</label>
                <input type="text" id="gtk-jabatan" required placeholder="Contoh: Guru Kelas Kelompok B1" class="w-full px-4 py-3 rounded-xl border border-slate-300" />
              </div>
              <div>
                <label class="block text-sm font-bold text-slate-700 mb-1">Nomor Urut Tampil</label>
                <input type="number" id="gtk-urutan" required value="1" class="w-full px-4 py-3 rounded-xl border border-slate-300" />
              </div>
            </div>
            ${fileDropzoneHTML("Pilih Foto Profil Guru / Staf", "image/*")}
            <button type="submit" class="px-8 py-4 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-base shadow-lg">
              Simpan & Tayangkan Profil GTK
            </button>
          </form>
        </div>

        <div class="space-y-3">
          ${cachedLists.gtk.map((g) => `
            <div class="bg-white p-4 rounded-2xl border border-slate-200 flex justify-between items-center">
              <div>
                <h4 class="font-bold text-slate-800">${g.nama}</h4>
                <p class="text-xs text-slate-500">${g.jabatan}</p>
              </div>
              <button onclick="deleteContent('gtk', '${g.id}')" class="px-4 py-2 rounded-xl bg-rose-50 text-rose-600 font-bold text-xs">Hapus</button>
            </div>
          `).join("")}
        </div>
      </div>
    `;
    attachDropzoneEvents();
    document.getElementById("form-gtk").addEventListener("submit", async (e) => {
      e.preventDefault();
      try {
        const up = await uploadMediaFile(selectedFile, "gtk");
        await addDoc(collection(db, "gtk"), {
          nama: document.getElementById("gtk-nama").value,
          jabatan: document.getElementById("gtk-jabatan").value,
          urutan: Number(document.getElementById("gtk-urutan").value),
          foto: up.url || "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=400&q=80"
        });
        selectedFile = null;
        showToast("Berhasil! Data Guru/Staf telah ditayangkan.");
        renderAdminWorkspace();
      } catch (err) {
        alert(err.message);
      }
    });
  }

  else if (activeTab === "profil") {
    ws.innerHTML = `
      <div class="bg-white rounded-3xl p-6 sm:p-8 shadow-sm border border-slate-200 space-y-5">
        <h2 class="text-2xl font-black text-slate-800">Ubah Sambutan Kepala Sekolah & Foto Gedung</h2>
        <form id="form-profil" class="space-y-4">
          <div>
            <label class="block text-sm font-bold text-slate-700 mb-1">Nama Kepala Sekolah</label>
            <input type="text" id="prof-kepsek" required value="Ni Made Sri Wahyuni, S.Pd.AUD" class="w-full px-4 py-3 rounded-xl border border-slate-300" />
          </div>
          <div>
            <label class="block text-sm font-bold text-slate-700 mb-1">Teks Sambutan Beranda</label>
            <textarea id="prof-sambutan" rows="4" required class="w-full px-4 py-3 rounded-xl border border-slate-300">Om Swastiastu, Selamat datang di portal resmi TK Negeri Pembina Kecamatan Seririt.</textarea>
          </div>
          <div>
            <label class="block text-sm font-bold text-slate-700 mb-1">Visi Sekolah</label>
            <textarea id="prof-visi" rows="2" required class="w-full px-4 py-3 rounded-xl border border-slate-300">Terwujudnya Peserta Didik Usia Dini yang Berkarakter Mulia, Cerdas, Ceria, Mandiri, dan Berbudaya.</textarea>
          </div>
          ${fileDropzoneHTML("Ganti Foto Utama Gedung Sekolah (Opsional)", "image/*")}
          <button type="submit" class="px-8 py-4 rounded-2xl bg-sky-600 hover:bg-sky-700 text-white font-extrabold text-base shadow-lg">
            Simpan & Perbarui Profil Sekolah
          </button>
        </form>
      </div>
    `;
    attachDropzoneEvents();
    document.getElementById("form-profil").addEventListener("submit", async (e) => {
      e.preventDefault();
      const payload = {
        namaKepsek: document.getElementById("prof-kepsek").value,
        sambutanKepsek: document.getElementById("prof-sambutan").value,
        visi: document.getElementById("prof-visi").value
      };
      try {
        if (selectedFile) {
          const up = await uploadMediaFile(selectedFile, "profil");
          payload.heroImage = up.url;
        }
        await setDoc(doc(db, "settings", "profil"), payload, { merge: true });
        selectedFile = null;
        showToast("Berhasil! Profil dan sambutan sekolah sudah diperbarui.");
      } catch (err) {
        alert(err.message);
      }
    });
  }

  lucide.createIcons();
}

// Hapus Konten dengan Konfirmasi Bahasa Indonesia
window.deleteContent = async function (colName, id) {
  if (confirm("Apakah Anda yakin ingin menghapus informasi ini dari website sekolah?")) {
    await deleteDoc(doc(db, colName, id));
    showToast("Informasi berhasil dihapus dari website.");
  }
};