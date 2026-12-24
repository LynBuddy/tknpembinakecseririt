import { db, auth, CLOUDINARY_CLOUD_NAME, CLOUDINARY_UPLOAD_PRESET } from "./firebase-config.js";
import {
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import {
  collection,
  doc,
  addDoc,
  updateDoc,
  setDoc,
  deleteDoc,
  getDocs,
  query,
  orderBy,
  serverTimestamp
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

const adminState = {
  activeTab: "pengumuman",
  editingId: null,
  cache: {
    pengumuman: [],
    berita: [],
    galeri: [],
    gtk: [],
    fasilitas: [],
    program: [],
    rombel: [],
    profil: null
  }
};

function refreshIcons() {
  if (window.lucide && typeof window.lucide.createIcons === "function") {
    window.lucide.createIcons();
  }
}

function escapeHtml(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

// Pop-up Notifikasi Admin
let toastTimer = null;
function showToast(title, message, type = "success") {
  const toast = document.getElementById("admin-toast");
  const titleEl = document.getElementById("toast-title");
  const msgEl = document.getElementById("toast-message");
  const wrap = document.getElementById("toast-icon-wrap");
  if (!toast || !titleEl || !msgEl || !wrap) return;

  titleEl.textContent = title;
  msgEl.textContent = message;
  wrap.className = type === "error"
    ? "w-9 h-9 rounded-xl bg-rose-500/20 text-rose-400 flex items-center justify-center shrink-0"
    : "w-9 h-9 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center shrink-0";
  wrap.innerHTML = `<i data-lucide="${type === "error" ? "alert-circle" : "check-circle-2"}" class="w-5 h-5"></i>`;
  toast.classList.remove("hidden");
  refreshIcons();

  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.add("hidden"), 4500);
}

document.getElementById("toast-close-btn")?.addEventListener("click", () => {
  document.getElementById("admin-toast")?.classList.add("hidden");
});

// Upload file ke Cloudinary (foto, video, PDF)
async function uploadToCloudinary(file) {
  if (!file) return null;
  if (!CLOUDINARY_CLOUD_NAME || !CLOUDINARY_UPLOAD_PRESET) {
    throw new Error("Konfigurasi Cloudinary belum lengkap.");
  }

  const isPdf = file.type === "application/pdf" || file.name.toLowerCase().endsWith(".pdf");
  const isVideo = file.type.startsWith("video/");
  const resourceType = isPdf ? "raw" : isVideo ? "video" : "image";

  const formData = new FormData();
  formData.append("file", file);
  formData.append("upload_preset", CLOUDINARY_UPLOAD_PRESET);

  const endpoint = `https://api.cloudinary.com/v1_1/${CLOUDINARY_CLOUD_NAME}/${resourceType}/upload`;
  const res = await fetch(endpoint, { method: "POST", body: formData });
  const data = await res.json();

  if (!res.ok || !data.secure_url) {
    throw new Error(data.error?.message || "Gagal mengunggah file ke Cloudinary.");
  }

  const fileType = isPdf ? "pdf" : isVideo ? "video" : "image";
  showToast("Foto / File Berhasil Diunggah", `${file.name} tersimpan di Cloudinary.`, "success");
  return { url: data.secure_url, fileType };
}

// Auth Listeners
onAuthStateChanged(auth, async (user) => {
  const loginView = document.getElementById("login-view");
  const dashView = document.getElementById("dashboard-view");
  const emailEl = document.getElementById("admin-user-email");

  if (user) {
    loginView?.classList.add("hidden");
    dashView?.classList.remove("hidden");
    if (emailEl) emailEl.textContent = user.email || "";
    await loadAllData();
    renderWorkspace();
  } else {
    dashView?.classList.add("hidden");
    loginView?.classList.remove("hidden");
  }
  refreshIcons();
});

document.getElementById("login-form")?.addEventListener("submit", async (e) => {
  e.preventDefault();
  const email = document.getElementById("login-email").value.trim();
  const pass = document.getElementById("login-password").value;
  const errEl = document.getElementById("login-error");
  errEl.classList.add("hidden");

  try {
    await signInWithEmailAndPassword(auth, email, pass);
    showToast("Login Berhasil", "Selamat datang di panel pengelola sekolah.");
  } catch (err) {
    errEl.textContent = `Login gagal: ${err.message}`;
    errEl.classList.remove("hidden");
  }
});

document.getElementById("logout-btn")?.addEventListener("click", async () => {
  await signOut(auth);
});

// Navigasi Tab Admin
document.querySelectorAll(".admin-tab").forEach((btn) => {
  btn.addEventListener("click", () => {
    adminState.activeTab = btn.dataset.tab;
    document.querySelectorAll(".admin-tab").forEach((b) => {
      const active = b.dataset.tab === adminState.activeTab;
      b.classList.toggle("bg-sky-600", active && b.dataset.tab !== "preview");
      b.classList.toggle("text-white", active && b.dataset.tab !== "preview");
      b.classList.toggle("ring-2", active && b.dataset.tab === "preview");
      b.classList.toggle("ring-emerald-500", active && b.dataset.tab === "preview");
    });
    renderWorkspace();
  });
});

// Muat seluruh koleksi
async function loadAllData() {
  const fetchCollection = async (colName, useOrder = false) => {
    const ref = collection(db, colName);
    const snap = await getDocs(useOrder ? query(ref, orderBy("createdAt", "desc")) : ref);
    return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
  };

  const [pengumuman, berita, galeri, gtk, fasilitas, program, rombel, settingsSnap] = await Promise.all([
    fetchCollection("pengumuman", true).catch(() => fetchCollection("pengumuman", false)),
    fetchCollection("berita", true).catch(() => fetchCollection("berita", false)),
    fetchCollection("galeri", true).catch(() => fetchCollection("galeri", false)),
    fetchCollection("gtk", false),
    fetchCollection("fasilitas", false),
    fetchCollection("program", false),
    fetchCollection("rombel", false),
    getDocs(collection(db, "settings"))
  ]);

  adminState.cache.pengumuman = pengumuman;
  adminState.cache.berita = berita;
  adminState.cache.galeri = galeri;
  adminState.cache.gtk = gtk;
  adminState.cache.fasilitas = fasilitas;
  adminState.cache.program = program;
  adminState.cache.rombel = rombel;
  const profilDoc = settingsSnap.docs.find((d) => d.id === "profil");
  adminState.cache.profil = profilDoc ? profilDoc.data() : null;
}

function renderWorkspace() {
  const ws = document.getElementById("admin-workspace");
  if (!ws) return;

  if (adminState.activeTab === "preview") {
    ws.innerHTML = `
      <div class="space-y-4">
        <div class="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 class="text-xl font-black text-slate-800">Pantau Tampilan Web Publik</h2>
            <p class="text-xs text-slate-500">Pratinjau langsung halaman publik (index.html) setelah perubahan disimpan.</p>
          </div>
          <div class="flex gap-2">
            <button type="button" id="refresh-preview-btn" class="px-4 py-2 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs font-bold flex items-center gap-1.5">
              <i data-lucide="refresh-cw" class="w-4 h-4"></i> Muat Ulang Preview
            </button>
            <a href="index.html" target="_blank" rel="noopener noreferrer" class="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold">
              Buka Tab Baru
            </a>
          </div>
        </div>
        <div class="rounded-2xl overflow-hidden border border-slate-200 bg-slate-50">
          <iframe id="public-preview-frame" src="index.html?t=${Date.now()}" title="Pratinjau Web Publik" class="w-full h-[720px]"></iframe>
        </div>
      </div>
    `;
    document.getElementById("refresh-preview-btn")?.addEventListener("click", () => {
      const frame = document.getElementById("public-preview-frame");
      if (frame) frame.src = `index.html?t=${Date.now()}`;
      showToast("Preview Diperbarui", "Menampilkan versi publik terbaru.");
    });
    refreshIcons();
    return;
  }

  if (adminState.activeTab === "profil") {
    const p = adminState.cache.profil || {};
    ws.innerHTML = `
      <div class="space-y-5">
        <h2 class="text-xl font-black text-slate-800">Profil Sekolah &amp; Sambutan Kepala Sekolah</h2>
        <form id="profil-form" class="space-y-4">
          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label class="block text-xs font-bold text-slate-600 mb-1">Nama Kepala Sekolah</label>
              <input name="namaKepsek" value="${escapeHtml(p.namaKepsek || "")}" class="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm" />
            </div>
            <div>
              <label class="block text-xs font-bold text-slate-600 mb-1">URL Foto Kepala Sekolah</label>
              <input id="profil-foto-url" name="fotoKepsek" value="${escapeHtml(p.fotoKepsek || "")}" class="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm" />
              <input type="file" accept="image/*" id="profil-foto-file" class="mt-2 text-xs" />
            </div>
          </div>
          <div>
            <label class="block text-xs font-bold text-slate-600 mb-1">URL Hero Banner</label>
            <input id="profil-hero-url" name="heroImage" value="${escapeHtml(p.heroImage || "")}" class="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm" />
            <input type="file" accept="image/*" id="profil-hero-file" class="mt-2 text-xs" />
          </div>
          <div>
            <label class="block text-xs font-bold text-slate-600 mb-1">Sambutan Kepala Sekolah</label>
            <textarea name="sambutanKepsek" rows="3" class="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm">${escapeHtml(p.sambutanKepsek || "")}</textarea>
          </div>
          <div>
            <label class="block text-xs font-bold text-slate-600 mb-1">Visi Sekolah</label>
            <textarea name="visi" rows="2" class="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm">${escapeHtml(p.visi || "")}</textarea>
          </div>
          <div>
            <label class="block text-xs font-bold text-slate-600 mb-1">Sejarah Singkat</label>
            <textarea name="sejarah" rows="3" class="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm">${escapeHtml(p.sejarah || "")}</textarea>
          </div>
          <button type="submit" class="px-6 py-3 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-sm font-bold">Simpan Perubahan Profil</button>
        </form>
      </div>
    `;

    document.getElementById("profil-foto-file")?.addEventListener("change", async (e) => {
      const f = e.target.files?.[0];
      if (!f) return;
      try {
        const up = await uploadToCloudinary(f);
        if (up) document.getElementById("profil-foto-url").value = up.url;
      } catch (err) {
        showToast("Gagal Unggah", err.message, "error");
      }
    });

    document.getElementById("profil-hero-file")?.addEventListener("change", async (e) => {
      const f = e.target.files?.[0];
      if (!f) return;
      try {
        const up = await uploadToCloudinary(f);
        if (up) document.getElementById("profil-hero-url").value = up.url;
      } catch (err) {
        showToast("Gagal Unggah", err.message, "error");
      }
    });

    document.getElementById("profil-form")?.addEventListener("submit", async (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      try {
        await setDoc(doc(db, "settings", "profil"), {
          namaKepsek: fd.get("namaKepsek"),
          fotoKepsek: fd.get("fotoKepsek"),
          heroImage: fd.get("heroImage"),
          sambutanKepsek: fd.get("sambutanKepsek"),
          visi: fd.get("visi"),
          sejarah: fd.get("sejarah"),
          updatedAt: serverTimestamp()
        }, { merge: true });
        await loadAllData();
        showToast("Profil Tersimpan", "Perubahan profil langsung sinkron ke web publik.");
      } catch (err) {
        showToast("Gagal Simpan", err.message, "error");
      }
    });
    refreshIcons();
    return;
  }

  const col = adminState.activeTab;
  const rows = adminState.cache[col] || [];
  const labelMap = {
    pengumuman: "Pengumuman & SPMB",
    berita: "Berita Kegiatan",
    galeri: "Galeri Foto & Video",
    gtk: "Guru & GTK",
    fasilitas: "Fasilitas",
    program: "Program Sekolah",
    rombel: "Rombongan Belajar"
  };

  ws.innerHTML = `
    <div class="space-y-5">
      <div class="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 class="text-xl font-black text-slate-800">Kelola ${escapeHtml(labelMap[col] || col)}</h2>
          <p class="text-xs text-slate-500">Tambah, edit, atau hapus data yang tampil di web publik.</p>
        </div>
        <button type="button" id="open-add-btn" class="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold flex items-center gap-1.5">
          <i data-lucide="plus" class="w-4 h-4"></i> Tambah Data Baru
        </button>
      </div>

      <div class="overflow-x-auto">
        <table class="w-full text-left border-collapse text-sm">
          <thead>
            <tr class="border-b border-slate-200 text-xs uppercase text-slate-400">
              <th class="py-3 px-3">Judul / Nama</th>
              <th class="py-3 px-3">Media / Info</th>
              <th class="py-3 px-3 text-right">Aksi</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-100">
            ${rows.length ? rows.map((item) => {
              const title = item.judul || item.nama || item.id;
              const previewUrl = item.mediaUrl || item.fileUrl || item.foto || "";
              const sub = item.kategori || item.jabatan || item.tanggal || "";
              return `
                <tr>
                  <td class="py-3 px-3 font-bold text-slate-800">
                    ${escapeHtml(title)}
                    ${sub ? `<span class="block text-xs font-normal text-slate-400">${escapeHtml(sub)}</span>` : ""}
                  </td>
                  <td class="py-3 px-3">
                    ${previewUrl && /\.(jpg|jpeg|png|webp|gif)|cloudinary/i.test(previewUrl)
                      ? `<img src="${escapeHtml(previewUrl)}" alt="${escapeHtml(title)}" class="w-16 h-12 rounded-lg object-cover border border-slate-200" />`
                      : `<span class="text-xs text-slate-500">${escapeHtml(previewUrl ? "Lampiran/Tautan" : "-")}</span>`}
                  </td>
                  <td class="py-3 px-3 text-right space-x-2 whitespace-nowrap">
                    <button type="button" data-edit-id="${escapeHtml(item.id)}" class="edit-row-btn px-3 py-1.5 rounded-lg bg-sky-50 text-sky-700 hover:bg-sky-100 text-xs font-bold">Edit</button>
                    <button type="button" data-del-id="${escapeHtml(item.id)}" class="del-row-btn px-3 py-1.5 rounded-lg bg-rose-50 text-rose-600 hover:bg-rose-100 text-xs font-bold">Hapus</button>
                  </td>
                </tr>
              `;
            }).join("") : `
              <tr><td colspan="3" class="py-8 text-center text-slate-400">Belum ada data pada bagian ini.</td></tr>
            `}
          </tbody>
        </table>
      </div>
    </div>
  `;

  document.getElementById("open-add-btn")?.addEventListener("click", () => openCrudModal(col, null));

  ws.querySelectorAll(".edit-row-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const record = rows.find((r) => r.id === btn.dataset.editId) || null;
      openCrudModal(col, record);
    });
  });

  ws.querySelectorAll(".del-row-btn").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const id = btn.dataset.delId;
      if (!confirm("Yakin ingin menghapus data ini secara permanen?")) return;
      try {
        await deleteDoc(doc(db, col, id));
        await loadAllData();
        renderWorkspace();
        showToast("Data Dihapus", "Item berhasil dihapus dari database dan web publik.");
      } catch (err) {
        showToast("Gagal Hapus", err.message, "error");
      }
    });
  });

  refreshIcons();
}

function openCrudModal(col, record) {
  adminState.editingId = record?.id || null;
  const modal = document.getElementById("crud-modal");
  const titleEl = document.getElementById("crud-modal-title");
  const form = document.getElementById("crud-form");
  if (!modal || !titleEl || !form) return;

  titleEl.textContent = record ? `Edit Data (${col})` : `Tambah Data (${col})`;

  const isGaleri = col === "galeri";
  const isGtk = col === "gtk";
  const isFasilitas = col === "fasilitas";
  const isProgram = col === "program";

  const currentUrl = record?.mediaUrl || record?.fileUrl || record?.foto || "";
  const currentType = record?.mediaType || record?.fileType || "image";

  form.innerHTML = `
    <div>
      <label class="block text-xs font-bold text-slate-600 mb-1">${isGtk ? "Nama Lengkap" : "Judul / Nama"}</label>
      <input name="titleField" required value="${escapeHtml(record?.judul || record?.nama || "")}" class="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm" />
    </div>
    <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
      <div>
        <label class="block text-xs font-bold text-slate-600 mb-1">${isGtk ? "Jabatan" : "Kategori"}</label>
        <input name="catField" value="${escapeHtml(record?.kategori || record?.jabatan || "")}" placeholder="${isGaleri ? "Pembelajaran / Lomba & Seni / Outing Class" : "Info Resmi"}" class="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm" />
      </div>
      <div>
        <label class="block text-xs font-bold text-slate-600 mb-1">${isGtk ? "Urutan Tampil" : "Tanggal"}</label>
        <input name="metaField" value="${escapeHtml(isGtk ? (record?.urutan ?? 1) : (record?.tanggal || new Date().toLocaleDateString("id-ID")))}" class="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm" />
      </div>
    </div>
    ${!isGtk ? `
      <div>
        <label class="block text-xs font-bold text-slate-600 mb-1">Deskripsi / Isi</label>
        <textarea name="bodyField" rows="4" class="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm">${escapeHtml(record?.isi || record?.deskripsi || "")}</textarea>
      </div>
    ` : ""}
    <div class="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
      <label class="block text-xs font-bold text-slate-700">Unggah Foto / Video / PDF (Cloudinary)</label>
      <input type="file" id="crud-file-input" accept="image/*,video/*,application/pdf" class="text-xs" />
      <div class="grid grid-cols-1 sm:grid-cols-3 gap-2">
        <input id="crud-media-url" name="mediaUrl" value="${escapeHtml(currentUrl)}" placeholder="https://..." class="sm:col-span-2 px-3 py-2 rounded-xl border border-slate-200 text-xs bg-white" />
        <select id="crud-media-type" name="mediaType" class="px-3 py-2 rounded-xl border border-slate-200 text-xs bg-white">
          <option value="image" ${currentType === "image" ? "selected" : ""}>Foto</option>
          <option value="video" ${currentType === "video" ? "selected" : ""}>Video</option>
          <option value="youtube" ${currentType === "youtube" ? "selected" : ""}>YouTube</option>
          <option value="pdf" ${currentType === "pdf" ? "selected" : ""}>PDF</option>
        </select>
      </div>
    </div>
    <div class="flex justify-end gap-2 pt-2">
      <button type="button" id="crud-cancel-btn" class="px-4 py-2.5 rounded-xl bg-slate-100 text-slate-700 text-xs font-bold">Batal</button>
      <button type="submit" class="px-6 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs font-bold">Simpan ke Publik</button>
    </div>
  `;

  document.getElementById("crud-file-input")?.addEventListener("change", async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const uploaded = await uploadToCloudinary(file);
      if (uploaded) {
        document.getElementById("crud-media-url").value = uploaded.url;
        const typeSel = document.getElementById("crud-media-type");
        if (typeSel && uploaded.fileType !== "image") typeSel.value = uploaded.fileType;
        else if (typeSel) typeSel.value = "image";
      }
    } catch (err) {
      showToast("Upload Gagal", err.message, "error");
    }
  });

  form.onsubmit = async (e) => {
    e.preventDefault();
    const fd = new FormData(form);
    const titleVal = fd.get("titleField")?.toString().trim();
    const catVal = fd.get("catField")?.toString().trim();
    const metaVal = fd.get("metaField")?.toString().trim();
    const bodyVal = fd.get("bodyField")?.toString() || "";
    const urlVal = fd.get("mediaUrl")?.toString().trim() || "";
    const typeVal = fd.get("mediaType")?.toString() || "image";

    const payload = { updatedAt: serverTimestamp() };
    if (isGtk) {
      payload.nama = titleVal;
      payload.jabatan = catVal;
      payload.urutan = Number(metaVal) || 1;
      payload.foto = urlVal;
    } else if (isFasilitas || isProgram) {
      payload.nama = titleVal;
      payload.judul = titleVal;
      payload.kategori = catVal;
      payload.deskripsi = bodyVal;
      payload.foto = urlVal;
    } else if (isGaleri) {
      payload.judul = titleVal;
      payload.kategori = catVal || "Pembelajaran";
      payload.tanggal = metaVal;
      payload.isi = bodyVal;
      payload.mediaUrl = urlVal;
      payload.mediaType = typeVal;
    } else {
      payload.judul = titleVal;
      payload.kategori = catVal || "Info Resmi";
      payload.tanggal = metaVal;
      payload.isi = bodyVal;
      payload.fileUrl = urlVal;
      payload.fileType = typeVal;
    }

    try {
      if (adminState.editingId) {
        await updateDoc(doc(db, col, adminState.editingId), payload);
        showToast("Berhasil Diperbarui", "Perubahan sudah tersimpan dan tampil di web publik.");
      } else {
        payload.createdAt = serverTimestamp();
        await addDoc(collection(db, col), payload);
        showToast("Berhasil Dipublikasikan", "Data & unggahan baru sudah masuk ke web publik.");
      }
      modal.classList.add("hidden");
      await loadAllData();
      renderWorkspace();
    } catch (err) {
      showToast("Gagal Menyimpan", err.message, "error");
    }
  };

  modal.classList.remove("hidden");
  refreshIcons();
}

document.getElementById("crud-modal-close")?.addEventListener("click", () => {
  document.getElementById("crud-modal")?.classList.add("hidden");
});
document.getElementById("crud-cancel-btn")?.addEventListener("click", () => {
  document.getElementById("crud-modal")?.classList.add("hidden");
});
