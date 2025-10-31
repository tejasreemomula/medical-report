// Dashboard logic: fetch and render records, handle search/filter, simple insights

async function initDashboard() {
  // Wait for auth state to be ready
  auth.onAuthStateChanged(async (user) => {
    if (!user) return;
    const profile = await getCurrentUserProfile();
    const role = profile?.role || "patient";
    document.getElementById("userName").textContent =
      profile?.name || user.email;
    document.getElementById("userRole").textContent =
      role === "doctor" ? "Doctor" : "Patient";

    const searchInput = document.getElementById("searchInput");
    const typeFilter = document.getElementById("typeFilter");
    const recordsList = document.getElementById("recordsList");
    const recordsEmpty = document.getElementById("recordsEmpty");

    let allRecords = await fetchRecords(role, user.uid);
    renderRecords(allRecords, recordsList, recordsEmpty, role, user.uid);
    renderInsights(allRecords);

    function applySearchFilter() {
      const q = (searchInput.value || "").toLowerCase();
      const t = typeFilter.value;
      const filtered = allRecords.filter((r) => {
        const matchesType = !t || r.type === t;
        const hay = `${r.title} ${r.notes || ""} ${
          r.ownerHealthId || ""
        }`.toLowerCase();
        const matchesQuery = !q || hay.includes(q);
        return matchesType && matchesQuery;
      });
      renderRecords(filtered, recordsList, recordsEmpty, role, user.uid);
      renderInsights(filtered);
    }

    searchInput.addEventListener("input", applySearchFilter);
    typeFilter.addEventListener("change", applySearchFilter);
  });
}

async function fetchRecords(role, uid) {
  const col = db.collection("records");
  let q;
  if (role === "doctor") {
    // Doctors can view all records; in real apps apply permissions
    q = col.orderBy("uploadedAt", "desc").limit(200);
  } else {
    q = col.where("ownerId", "==", uid).orderBy("uploadedAt", "desc");
  }
  const snap = await q.get();
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
}

function renderRecords(records, container, emptyEl, role, uid) {
  container.innerHTML = "";
  if (!records.length) {
    emptyEl.classList.remove("hidden");
    return;
  }
  emptyEl.classList.add("hidden");
  for (const r of records) {
    const el = document.createElement("div");
    el.className = "card record";
    el.innerHTML = `
            <div class="meta">${r.type?.toUpperCase() || "FILE"} • ${formatDate(
      r.uploadedAt
    )}${r.ownerHealthId ? " • " + r.ownerHealthId : ""}</div>
            <div><strong>${r.title || r.fileName}</strong></div>
            <div class="meta">${r.notes ? r.notes : ""}</div>
            <div class="actions">
                <a class="btn" href="${
                  r.url
                }" target="_blank" rel="noopener">View</a>
                ${
                  r.ownerId === uid
                    ? `<button class="btn" data-del="${r.id}">Delete</button>`
                    : ""
                }
            </div>
        `;
    container.appendChild(el);
    const delBtn = el.querySelector("[data-del]");
    if (delBtn) {
      delBtn.addEventListener("click", async () => {
        if (!confirm("Delete this file?")) return;
        await deleteRecord(r);
        el.remove();
      });
    }
  }
}

async function deleteRecord(record) {
  try {
    if (record.storagePath) {
      await storage.ref(record.storagePath).delete();
    }
  } catch (e) {
    // ignore missing files
  }
  await db.collection("records").doc(record.id).delete();
}

function renderInsights(records) {
  // KPIs
  const total = records.length;
  const byType = records.reduce((acc, r) => {
    acc[r.type || "other"] = (acc[r.type || "other"] || 0) + 1;
    return acc;
  }, {});
  const mostType =
    Object.entries(byType).sort((a, b) => b[1] - a[1])[0]?.[0] || "—";
  const recent = records.filter((r) => {
    const d = r.uploadedAt?.toDate
      ? r.uploadedAt.toDate()
      : new Date(r.uploadedAt);
    return Date.now() - d.getTime() < 30 * 24 * 60 * 60 * 1000;
  }).length;
  document.getElementById("kpiTotal").textContent = total;
  document.getElementById("kpiMostType").textContent = mostType
    .toString()
    .toUpperCase();
  document.getElementById("kpiRecent").textContent = recent;

  // Tiny bar chart without libs (ASCII-style inside canvas)
  const canvas = document.getElementById("miniChart");
  const ctx = canvas.getContext("2d");
  const w = (canvas.width = canvas.clientWidth);
  const h = (canvas.height = 120);
  ctx.clearRect(0, 0, w, h);
  const labels = ["report", "prescription", "image"];
  const values = labels.map((l) => byType[l] || 0);
  const max = Math.max(1, ...values);
  const barW = Math.floor((w - 40) / labels.length) - 10;
  labels.forEach((label, i) => {
    const x = 20 + i * (barW + 20);
    const barH = Math.round((values[i] / max) * (h - 40));
    ctx.fillStyle = i === 2 ? "#10b981" : "#2563eb";
    ctx.fillRect(x, h - 20 - barH, barW, barH);
    ctx.fillStyle = "#475569";
    ctx.fillText(label, x, h - 6);
  });
}
