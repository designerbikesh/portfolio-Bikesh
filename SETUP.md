# YUWA STATION BOYS HOSTEL – PWA setup

## Features added
- Separate student portal at `?portal=student` with student registration and login.
- Firebase Authentication creates a real account using the student's email and password; the profile name and details are saved in Firestore. A student's name alone is never used as a password or login credential.
- Admission starts as **Pending**. Admin can review the application and change status/room/fee from the dashboard.
- One universal QR code opens the student portal URL. It is generated from the deployed site URL and is reusable for every student.
- Weekly daily menu editor publishes to Firestore and the student portal displays the menu for the current Nepal day.
- PWA manifest and service worker allow installation on supported Android, iPhone/iPad (Add to Home Screen), Windows and macOS browsers. Admin dashboard and student portal are the same installable app.
- Existing admission form, records, rooms, food routine, print features and Nepal clock are retained.

## 1. Create Firebase project
1. Create a Firebase project at https://console.firebase.google.com/ and add a **Web App**.
2. Enable **Authentication → Email/Password**.
3. Create **Firestore Database**.
4. Copy the Firebase web config into `HOSTEL_FIREBASE_CONFIG` in `index.html` (search for `PASTE_FIREBASE_WEB_API_KEY`).
5. Replace `admin@example.com` in `HOSTEL_ADMIN_EMAILS` with the real admin email. Create that admin user in Firebase Authentication.
6. Replace the same email in `firestore.rules`, then deploy rules with Firebase CLI: `firebase deploy --only firestore:rules`.

## 2. Deploy
Upload the complete contents of this folder to a static HTTPS host (Firebase Hosting, Netlify, Vercel, or your own HTTPS domain). Do not open the HTML as `file://`; PWA install and service workers require HTTPS (localhost is suitable for development).

## 3. Use
- Admin: open the site root, sign in using the admin account. Generate/download the universal QR from the dashboard.
- Student: scan QR or open the `?portal=student` link, register with email and password, then log in.
- Admin: open Food Routine → Daily Menu Editor → edit meals → Publish Menu.
- Approve a student by editing their record in the Students list and setting Status to Admitted plus room/fee. The student sees the updated status on their portal after refresh/listener update.

## Important security and data notes
- Do not store passwords in student records. Firebase Authentication handles passwords.
- Replace the sample admin email in both app and Firestore rules. Do not publish permissive Firestore rules.
- The legacy photo/signature fields use browser storage and are not uploaded to cloud storage by this initial integration; avoid collecting sensitive identity documents until Firebase Storage rules and upload handling are configured.
- The service worker caches the app shell only. Authentication and live cloud records/menu require internet.
- The old browser-local demo records are not automatically migrated to Firestore. Import/verify them deliberately after deploying and signing in as admin.
- A student must use their own email/password; the app does not infer credentials from the student's name.
