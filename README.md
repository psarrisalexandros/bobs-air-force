# Bob's Air Force / Η Αεροπορία του Μπομπ

- `game/work/`: ο κώδικας του παιχνιδιού. `mkdir -p ../outputs && python3 build.py` φτιάχνει το `game/outputs/Bobs_Air_Force.html`, ένα αρχείο που παίζει χωρίς internet. Το `game/NOTES.md` είναι οι σημειώσεις του ελέγχου της 31/12/2026 και το `game/FACES.md` τα νέα πρόσωπα.
- `app/`: η εφαρμογή για iPhone (Capacitor). `npm ci`, μετά `npm run sync`: χτίζει το παιχνίδι και το αντιγράφει στο `app/ios`. iOS 16.4 και πάνω.
- `docs/TESTFLIGHT.md`: πώς ανεβαίνει στο TestFlight.

Οι διαφημίσεις και οι αγορές δεν έχουν συνδεθεί ακόμα: χωρίς `window.BobBridge` οι ανταμοιβές βίντεο δίνονται δωρεάν και οι αγορές είναι κλειστές.

Οι άδειες του three.js (MIT) και των γραμματοσειρών (SIL OFL) είναι στο `game/work/*.license` και μέσα στο παιχνίδι.
