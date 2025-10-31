// Shared UI and auth utilities

function renderNavbar() {
  const el = document.getElementById("navbar");
  if (!el) return;
  el.innerHTML = `
        <div class="nav">
            <a class="brand" href="index.html">
                <div class="logo"></div>
                <span>MediVault</span>
            </a>
            <nav class="cta">
                <a href="about.html">About</a>
                <a href="dashboard.html">Dashboard</a>
                <a class="btn" href="upload.html">Upload</a>
                <a class="btn primary" href="login.html">Login</a>
            </nav>
        </div>
    `;
}

function renderFooter() {
  const el = document.getElementById("footer");
  if (!el) return;
  const year = new Date().getFullYear();
  el.innerHTML = `<div class="container">© ${year} MediVault — Smart Health Record Management</div>`;
}

function requireAuth() {
  if (!window.auth) return;
  auth.onAuthStateChanged(async (user) => {
    if (!user) {
      window.location.href = "login.html";
      return;
    }
    // Attach global logout if exists on page
    const logoutBtn = document.getElementById("logoutBtn");
    if (logoutBtn) {
      logoutBtn.addEventListener("click", async () => {
        await auth.signOut();
        window.location.href = "index.html";
      });
    }
  });
}

async function getCurrentUserProfile() {
  const user = auth.currentUser;
  if (!user) return null;
  const docRef = db.collection("users").doc(user.uid);
  const snap = await docRef.get();
  return snap.exists ? snap.data() : null;
}

async function getUserRole() {
  const profile = await getCurrentUserProfile();
  return profile?.role || "patient";
}

// Utilities for formatting
function formatDate(ts) {
  try {
    const d = ts?.toDate ? ts.toDate() : new Date(ts);
    return d.toLocaleString();
  } catch (e) {
    return "";
  }
}
