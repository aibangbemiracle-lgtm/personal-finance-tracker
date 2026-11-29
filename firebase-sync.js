
// FIREBASE CONNECTION
const firebaseConfig = {
    apiKey: "AIzaSyCYbVU3T87PBdifn8SqSt9Ni9VLP6k6bRbo",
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

// Remember the signed-in user
auth.onAuthStateChanged(function(user) {
    if (user) {
        console.log("Firebase user is signed in.");
    } else {
        console.log("No Firebase user is signed in.");
    }
});
