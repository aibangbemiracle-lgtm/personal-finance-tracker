
// FIREBASE CONNECTION
const firebaseConfig = {
    apiKey: "AIzaSyCYbVU3T87PBdifn8SqSt9Ni9VLPk6bRbo",
    authDomain: "personal-finance-tracker-4cad3.firebaseapp.com",
    projectId: "personal-finance-tracker-4cad3",
    storageBucket: "personal-finance-tracker-4cad3.firebasestorage.app",
    messagingSenderId: "552649976120",
    appId: "1:552649976120:web:3539deeba2bd72878cf9cd"
};

// Initialize Firebase
firebase.initializeApp(firebaseConfig);

const auth = firebase.auth();
const db = firebase.firestore();

console.log("Firebase connected!");

// FIREBASE SIGN-IN
window.addEventListener("load", function() {
    const loginBox = document.createElement("div");

    loginBox.style.cssText = `
        position: fixed;
        top: 20px;
        right: 10px;
        z-index: 99999;
        background: white;
        color: black;
        padding: 15px;
        border: 1px solid #ccc;
        border-radius: 10px;
        width: 250px;
        box-shadow: 0 2px 10px #999;
    `;

    loginBox.innerHTML = `
        <h3>Cloud Sync Login</h3>
        <input id="firebase-email" type="email"
            placeholder="Your email"
            style="width:95%;padding:10px;margin-bottom:8px;">

        <input id="firebase-password" type="password"
            placeholder="Your password"
            style="width:95%;padding:10px;margin-bottom:8px;">

        <button id="firebase-login" type="button"
            style="padding:10px;width:100%;background:#2563eb;color:white;border:0;">
            Sign In
        </button>

        <p id="firebase-message"></p>
    `;

    document.body.appendChild(loginBox);

    document.getElementById("firebase-login").onclick = async function() {
        const email = document.getElementById("firebase-email").value.trim();
        const password = document.getElementById("firebase-password").value;
        const message = document.getElementById("firebase-message");

        try {
            message.textContent = "Signing in...";
            await auth.signInWithEmailAndPassword(email, password);
            message.textContent = "Signed in successfully!";
        } catch (error) {
            message.textContent = error.message;
            console.error("Firebase sign-in error:", error);
        }
    };
});
