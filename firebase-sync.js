
// FIREBASE CONNECTION
const firebaseConfig = {
    apiKey: "AIzaSyCYbVU3T87PBdifn8SqSt9Ni9VLPk6bRbo",
    authDomain: "personal-finance-tracker-4cad3.firebaseapp.com",
    projectId: "personal-finance-tracker-4cad3",
    storageBucket: "personal-finance-tracker-4cad3.firebasestorage.app",
    messagingSenderId: "552649976120",
    appId: "1:552649976120:web:3539deeba2bd72878cf9cd"
};

firebase.initializeApp(firebaseConfig);

const auth = firebase.auth();
const db = firebase.firestore();

console.log("Firebase connected!");

// CREATE CLOUD SYNC PANEL
document.addEventListener("DOMContentLoaded", function() {

    const panel = document.createElement("section");

    panel.id = "firebase-login-panel";

    panel.innerHTML = `
        <h2>Cloud Sync</h2>
        <p>Sign in to connect your devices.</p>

        <input
            type="email"
            id="firebase-email"
            placeholder="Your email"
        >

        <input
            type="password"
            id="firebase-password"
            placeholder="Your password"
        >

        <button id="firebase-login-button">Sign In</button>

        <p id="firebase-login-message"></p>

        <button id="firebase-upload-button" disabled>
            Upload Laptop Records
        </button>

        <button id="firebase-download-button" disabled>
            Download Cloud Records
        </button>
    `;

    document.body.appendChild(panel);

    const message = document.getElementById("firebase-login-message");
    const loginButton = document.getElementById("firebase-login-button");
    const uploadButton = document.getElementById("firebase-upload-button");
    const downloadButton = document.getElementById("firebase-download-button");

    // SIGN IN
    loginButton.addEventListener("click", async function() {

        const email = document.getElementById("firebase-email").value.trim();
        const password = document.getElementById("firebase-password").value;

        if (!email || !password) {
            message.textContent = "Enter your email and password.";
            return;
        }

        try {
            await auth.signInWithEmailAndPassword(email, password);
            message.textContent = "Signed in successfully!";
        } catch (error) {
            message.textContent = "Sign-in failed: " + error.message;
        }
    });

    // ENABLE BUTTONS AFTER SIGN IN
    auth.onAuthStateChanged(function(user) {

        uploadButton.disabled = !user;
        downloadButton.disabled = !user;

        if (user) {
            message.textContent = "Connected to your cloud account.";
        }
    });

    // UPLOAD LAPTOP RECORDS
    uploadButton.addEventListener("click", async function() {

        const user = auth.currentUser;

        if (!user) {
            message.textContent = "Please sign in first.";
            return;
        }

        try {
            message.textContent = "Checking cloud data...";

            const documentRef = db
                .collection("users")
                .doc(user.uid)
                .collection("appData")
                .doc("main");

            const cloudDocument = await documentRef.get();

            if (cloudDocument.exists) {
                message.textContent =
                    "Cloud data already exists. Upload stopped to protect your records.";
                return;
            }

            const transactions = JSON.parse(
                localStorage.getItem("financeTransactions") || "[]"
            );

            const savings = JSON.parse(
                localStorage.getItem("financeSavings") ||
                '{"target":0,"saved":0}'
            );

            const budgets = JSON.parse(
                localStorage.getItem("financeBudgets") || "[]"
            );

            if (
                transactions.length === 0 &&
                savings.target === 0 &&
                savings.saved === 0 &&
                budgets.length === 0
            ) {
                message.textContent =
                    "No laptop records found. Upload stopped.";
                return;
            }

            await documentRef.set({
                transactions: transactions,
                savings: savings,
                budgets: budgets,
                updatedAt: firebase.firestore.FieldValue.serverTimestamp()
            });

            message.textContent =
                "Laptop records uploaded successfully!";

        } catch (error) {
            message.textContent = "Upload failed: " + error.message;
        }
    });

    // DOWNLOAD CLOUD RECORDS
    downloadButton.addEventListener("click", async function() {

        const user = auth.currentUser;

        if (!user) {
            message.textContent = "Please sign in first.";
            return;
        }

        try {
            message.textContent = "Checking cloud records...";

            const documentRef = db
                .collection("users")
                .doc(user.uid)
                .collection("appData")
                .doc("main");

            const cloudDocument = await documentRef.get();

            if (!cloudDocument.exists) {
                message.textContent =
                    "No cloud records found yet. Upload your laptop records first.";
                return;
            }

            const data = cloudDocument.data();

            if (!confirm(
                "Downloading will replace the records currently on this device. Continue?"
            )) {
                message.textContent = "Download cancelled.";
                return;
            }

            localStorage.setItem(
                "financeTransactions",
                JSON.stringify(data.transactions || [])
            );

            localStorage.setItem(
                "financeSavings",
                JSON.stringify(data.savings || {target: 0, saved: 0})
            );

            localStorage.setItem(
                "financeBudgets",
                JSON.stringify(data.budgets || [])
            );

            message.textContent =
                "Records downloaded! Refresh the app to display them.";

        } catch (error) {
            message.textContent = "Download failed: " + error.message;
        }
    });

});
