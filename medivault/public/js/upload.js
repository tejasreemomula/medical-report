// Upload logic: Storage + Firestore metadata

function attachUploadHandler() {
  const form = document.getElementById("uploadForm");
  const msg = document.getElementById("uploadMsg");
  if (!form) return;

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    msg.textContent = "";
    const user = auth.currentUser;
    if (!user) {
      window.location.href = "login.html";
      return;
    }

    const title = document.getElementById("title").value.trim();
    const type = document.getElementById("type").value;
    const notes = document.getElementById("notes").value.trim();
    const fileEl = document.getElementById("file");
    const file = fileEl.files[0];
    if (!file) {
      msg.textContent = "Please select a file.";
      return;
    }

    try {
      const profile = await getCurrentUserProfile();
      const ts = Date.now();
      const path = `${user.uid}/${ts}_${file.name}`;
      const ref = storage.ref(path);
      const uploadTask = await ref.put(file);
      const url = await uploadTask.ref.getDownloadURL();

      await db.collection("records").add({
        ownerId: user.uid,
        ownerHealthId: profile?.healthId || "",
        title,
        type,
        notes,
        fileName: file.name,
        storagePath: path,
        url,
        uploadedAt: firebase.firestore.FieldValue.serverTimestamp(),
      });

      msg.textContent = "Upload successful! Redirecting to dashboard...";
      setTimeout(() => (window.location.href = "dashboard.html"), 800);
    } catch (e) {
      msg.textContent = e.message || "Upload failed";
    }
  });
}
