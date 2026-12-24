function listenOrderedCollection(colName, stateKey) {
  const colRef = collection(db, colName);
  const orderedQuery = query(colRef, orderBy("createdAt", "desc"));

  const attachRawListener = () => {
    onSnapshot(
      colRef,
      (snap) => {
        const rows = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
        rows.sort((a, b) => {
          const ta = a.createdAt?.toMillis ? a.createdAt.toMillis() : 0;
          const tb = b.createdAt?.toMillis ? b.createdAt.toMillis() : 0;
          return tb - ta;
        });
        state[stateKey] = rows;
        state.firestoreError = null;
        renderPage();
      },
      (err) => handleSnapshotError(colName, err)
    );
  };

  onSnapshot(
    orderedQuery,
    (snap) => {
      state[stateKey] = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
      state.firestoreError = null;
      renderPage();
    },
    (err) => {
      if (err?.code === "failed-precondition") {
        attachRawListener();
        return;
      }
      handleSnapshotError(colName, err);
    }
  );
}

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
    () => {
      onSnapshot(collection(db, "gtk"), (snap) => {
        state.gtk = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
        renderPage();
      });
    }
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

  onSnapshot(collection(db, "fasilitas"), (snap) => {
    state.fasilitas = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
    renderPage();
  }, (err) => handleSnapshotError("fasilitas", err));

  onSnapshot(collection(db, "program"), (snap) => {
    state.program = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
    renderPage();
  }, (err) => handleSnapshotError("program", err));

  listenOrderedCollection("pengumuman", "pengumuman");
  listenOrderedCollection("berita", "berita");
  listenOrderedCollection("galeri", "galeri");
}
