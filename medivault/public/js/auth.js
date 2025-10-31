// Auth page handlers

function attachSignupHandler() {
  const form = document.getElementById("signupForm");
  const err = document.getElementById("signupError");
  if (!form) return;
  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    err.classList.add("hidden");
    const name = document.getElementById("name").value.trim();
    const age = Number(document.getElementById("age").value);
    const contact = document.getElementById("contact").value.trim();
    const healthId = document.getElementById("healthId").value.trim();
    const role = document.getElementById("role").value;
    const email = document.getElementById("email").value.trim();
    const password = document.getElementById("password").value;

    try {
      const cred = await auth.createUserWithEmailAndPassword(email, password);
      const uid = cred.user.uid;
      await db.collection("users").doc(uid).set({
        name,
        age,
        contact,
        healthId,
        role,
        email,
        createdAt: firebase.firestore.FieldValue.serverTimestamp(),
      });
      window.location.href = "dashboard.html";
    } catch (e) {
      err.textContent = e.message || "Failed to sign up";
      err.classList.remove("hidden");
    }
  });
}

function attachLoginHandler() {
  const form = document.getElementById("loginForm");
  const err = document.getElementById("loginError");
  if (!form) return;
  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    err.classList.add("hidden");
    const email = document.getElementById("email").value.trim();
    const password = document.getElementById("password").value;
    try {
      await auth.signInWithEmailAndPassword(email, password);
      window.location.href = "dashboard.html";
    } catch (e) {
      err.textContent = e.message || "Failed to log in";
      err.classList.remove("hidden");
    }
  });
}
