# Το Bob's Air Force στο TestFlight

Η υπογραφή γίνεται στο αποθετήριο `bobs-house-defense`, που έχει ήδη τα κλειδιά της Apple: Actions > **Other iOS apps to TestFlight**, app = `airforce`.

1. `prepare`: App ID `com.bobsairforce.game` και App Store profile.
2. App Store Connect > Apps > + > New App: iOS, όνομα `Bob's Air Force`, English (U.S.), SKU `bobsairforce1`.
3. `upload`: χτίζει, υπογράφει και ανεβάζει ένα συγκεκριμένο commit.
4. TestFlight > Internal Testing > ομάδα με τον κάτοχο του λογαριασμού.

Το bundle ID δεν αλλάζει μετά το πρώτο ανέβασμα.
