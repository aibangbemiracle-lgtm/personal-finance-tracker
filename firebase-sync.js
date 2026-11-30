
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

// CREATE SIGN-IN PANEL
document.addEventListener("DOMContentLoaded", function() {

    const panel = document.createElement("section");

    panel.id = "firebase-login-panel";

    panel.innerHTML = `
        <h2>Cloud Sync Login</h2>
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

        <button id="firebase-login-button">
            Sign In
        </button>

        <p id="firebase-login-message"></p>
    `;

    document.body.appendChild(panel);

    document.getElementById("firebase-login-button")
        .addEventListener("click", async function() {

            const email = document.getElementById("firebase-email").value.trim();
            const password = document.getElementById("firebase-password").value;
            const message = document.getElementById("firebase-login-message");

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

    auth.onAuthStateChanged(function(user) {
        if (user) {
            console.log("Firebase user is signed in.");
        } else {
            console.log("No Firebase user is signed in.");
        }
    });

});
