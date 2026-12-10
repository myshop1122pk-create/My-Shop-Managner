MY SHOP MANAGER — PROFESSIONAL SHARED STARTER

This package improves the visual dashboard for mobile and desktop. It is a Firebase-ready starter, NOT yet connected to a live database.

Included:
- Professional responsive dashboard (desktop sidebar + mobile bottom navigation)
- Today's sales, expenses, net and total balances
- Quick actions, account overview and recent transactions
- New Entry, Daily Register, Opening Balances
- Firebase Google sign-in and Firestore live sync code

Required before real use:
1. Create a Firebase project at https://console.firebase.google.com/
2. Add a Web App and paste its config into firebase-config.js
3. Enable Google in Authentication > Sign-in method
4. Create Firestore Database
5. Publish firestore.rules
6. Deploy this folder to an HTTPS host such as Firebase Hosting
7. Open the hosted HTTPS address on both devices and sign in with the same Google account.

Important:
- Google account being the same does not itself sync data; Firebase setup and hosting are mandatory.
- Monthly Google Drive automatic backup is not implemented in this starter.
- This is not a complete production accounting system. Test carefully before entering real shop records.
- Never share your Google password, one-time codes, or Firebase service-account private key.
