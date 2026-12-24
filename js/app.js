import { db } from "./firebase-config.js";
import {
  collection,
  doc,
  onSnapshot,
  query,
  orderBy
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";
import {
  DEFAULT_PROFIL,
  DEFAULT_ROMBEL,
  toMillis,
  renderTopNav,
  renderSiteContent
} from "./site-view.js";

const state = {
  loading: true,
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

function refreshIcons() {
  if (window.lucide && typeof window.lucide.createIcons === "function") {
    window.lucide.createIcons();
  }
}

function getAppContainer() {
  return document.getElementById("app") || document.getElementById("main-content") || document.querySelector("main");
}

function renderPage() {
  const navHost = document.getElementById("site-nav");
  if (navHost) navHost.innerHTML = renderTopNav(state.activePage, false);

  const container = getAppContainer();
  if (!container) return;
  container.innerHTML = renderSiteContent(state, false);

  document.querySelectorAll("[data-nav]").forEach((btn) => {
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

function listenOrdered(colName, key) {
  const colRef = collection(db, colName);
  const applyRows = (rows) => {
    rows.sort((a, b) => toMillis(b.createdAt) - toMillis(a.createdAt));
    state[key] = rows;
    state.loading = false;
    renderPage();
  };

  onSnapshot(
    query(colRef, orderBy("createdAt", "desc")),
    (snap) => applyRows(snap.docs.map((d) => ({ id: d.id, ...d.data() }))),
    () => {
      onSnapshot(colRef, (snap) => applyRows(snap.docs.map((d) => ({ id: d.id, ...d.data() }))), () => {
        state.loading = false;
        renderPage();
      });
    }
  );
}

renderPage();

onSnapshot(doc(db, "settings", "profil"), (snap) => {
  if (snap.exists()) state.profil = { ...DEFAULT_PROFIL, ...snap.data() };
  state.loading = false;
  renderPage();
}, () => { state.loading = false; renderPage(); });

onSnapshot(collection(db, "gtk"), (snap) => {
  state.gtk = snap.docs.map((d) => ({ id: d.id, ...d.data() })).sort((a, b) => (Number(a.urutan ?? 999) - Number(b.urutan ?? 999)));
  state.loading = false;
  renderPage();
});

onSnapshot(collection(db, "rombel"), (snap) => {
  const merged = { ...DEFAULT_ROMBEL };
  snap.forEach((d) => { merged[d.id] = { ...(merged[d.id] || {}), ...d.data() }; });
  state.rombel = merged;
  state.loading = false;
  renderPage();
});

onSnapshot(collection(db, "fasilitas"), (snap) => {
  state.fasilitas = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
  state.loading = false;
  renderPage();
});

onSnapshot(collection(db, "program"), (snap) => {
  state.program = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
  state.loading = false;
  renderPage();
});

listenOrdered("pengumuman", "pengumuman");
listenOrdered("berita", "berita");
listenOrdered("galeri", "galeri");

setTimeout(() => {
  if (state.loading) {
    state.loading = false;
    renderPage();
  }
}, 2500);
