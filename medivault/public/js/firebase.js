// ================================
// firebase.js
// MediVault - Smart Health Record Management System
// ================================
window.addEventListener("load", () => {
    if (!window.firebase) {
      console.error("⚠️ Firebase SDK not found. Please check script tags in your HTML file.");
      return;
    }
  
    const firebaseConfig = {
      apiKey: "AIzaSyCxwvTTlvUm-O4Eo5MZyHEXo4eA3jgsvjw",
      authDomain: "mediavault-3e0f8.firebaseapp.com",
      projectId: "mediavault-3e0f8",
      storageBucket: "mediavault-3e0f8.appspot.com",
      messagingSenderId: "267906762883",
      appId: "1:267906762883:web:fc9d8d4cde65b45eadf3b6"
    };
  
    if (!firebase.apps.length) {
      firebase.initializeApp(firebaseConfig);
      console.log("✅ Firebase initialized successfully!");
    }
  
    window.auth = firebase.auth();
    window.db = firebase.firestore();
    window.storage = firebase.storage();
  });
  
  