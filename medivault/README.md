# MediVault — Smart Health Record Management System

Beginner-friendly yet realistic web app for storing and sharing medical records using Firebase (Auth, Firestore, Storage).

## Features

- Email/password authentication (Firebase Auth)
- Role-based dashboards: patient and doctor
- Upload PDFs/images to Firebase Storage
- Save metadata to Firestore
- Search and filter records
- Simple AI-style insights (computed stats)
- Clean, responsive UI (HTML, CSS, JavaScript)

## Folder Structure

```
medivault/
  index.html
  signin.html
  login.html
  dashboard.html
  upload.html
  about.html
  assets/
    css/
      styles.css
    js/
      firebase.js
      common.js
      auth.js
      dashboard.js
      upload.js
```

## Setup

1. Create a Firebase project at https://console.firebase.google.com
2. Enable the following products:
   - Authentication → Email/Password (enable)
   - Firestore Database → Start in production or test mode
   - Storage → Create default bucket
3. In Project settings → General → Your apps, add a Web app and copy the Firebase config.
4. Open `assets/js/firebase.js` and replace the placeholder config with your values.

## Firestore Structure (auto-created)

- `users/{uid}`: { name, age, contact, healthId, role, email, createdAt }
- `records/{recordId}`: { ownerId, ownerHealthId, title, type, notes, fileName, storagePath, url, uploadedAt }

## Run Locally

- Option 1: Open `index.html` with a Live Server extension (VS Code) or any static server.
- Option 2: Simple Python server:

```
python -m http.server 5500
```

Then open http://localhost:5500

## Usage

- Sign up via `signin.html` (choose role Patient or Doctor)
- Log in via `login.html`
- Upload files in `upload.html`
- View/search/filter in `dashboard.html`

## Notes

- This uses Firebase v9 compat SDKs via CDN for simplicity.
- In production, add security rules to Firestore and Storage to restrict access by user and role.
- Doctors can see all records in this demo. Patients see only their own.

## License

MIT
