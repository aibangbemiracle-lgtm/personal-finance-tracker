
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
            message.textContent = "Preparing records...";

            const documentRef = db
                .collection("users")
                .doc(user.uid)
                .collection("appData")
                .doc("main");

            const cloudDocument = await documentRef.get();

            const laptopTransactions = JSON.parse(
                localStorage.getItem("financeTransactions") || "[]"
            );

            const laptopSavings = JSON.parse(
                localStorage.getItem("financeSavings") ||
                '{"target":0,"saved":0}'
            );

            const laptopBudgets = JSON.parse(
                localStorage.getItem("financeBudgets") || "[]"
            );

            let cloudTransactions = [];
            let cloudSavings = {target: 0, saved: 0};
            let cloudBudgets = {};

            if (cloudDocument.exists) {
                const cloudData = cloudDocument.data();

                cloudTransactions = cloudData.transactions || [];
                cloudSavings = cloudData.savings || cloudSavings;
                cloudBudgets = cloudData.budgets || {};
            }

            // COMBINE TRANSACTIONS WITHOUT DUPLICATES
            const combinedTransactions = [...cloudTransactions];

            laptopTransactions.forEach(function(transaction) {

                const alreadyExists = combinedTransactions.some(
                    function(existing) {
                        return (
                            existing.date === transaction.date &&
                            existing.description === transaction.description &&
                            Number(existing.amount) === Number(transaction.amount) &&
                            existing.type === transaction.type &&
                            existing.category === transaction.category
                        );
                    }
                );

                if (!alreadyExists) {
                    combinedTransactions.push(transaction);
                }
            });

            // COMBINE BUDGETS
const combinedBudgets = {
    ...(Array.isArray(cloudBudgets) ? {} : cloudBudgets),
    ...(Array.isArray(laptopBudgets) ? {} : laptopBudgets)
};

            // KEEP LAPTOP SAVINGS IF THEY CONTAIN A GOAL
            const combinedSavings =
                (Number(laptopSavings.target) > 0 ||
                 Number(laptopSavings.saved) > 0)
                    ? laptopSavings
                    : cloudSavings;

            await documentRef.set({
                transactions: combinedTransactions,
                savings: combinedSavings,
                budgets: combinedBudgets,
                updatedAt: firebase.firestore.FieldValue.serverTimestamp()
            });

            message.textContent =
                "Upload successful! Your records have been combined.";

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
                JSON.stringify(data.budgets || {})
            );

            message.textContent =
                "Records downloaded! Refresh the app to display them.";

        } catch (error) {
            message.textContent = "Download failed: " + error.message;
        }
    });

});

// AUTOMATIC CLOUD SYNCHRONIZATION

document.addEventListener("DOMContentLoaded", function() {

    let cloudSyncReady = false;
    let applyingCloudData = false;
    let syncTimer = null;
    let stopCloudListener = null;

    // SAVE LOCAL DATA TO FIREBASE
    async function uploadLocalData() {

        const user = auth.currentUser;

        if (!user || !cloudSyncReady || applyingCloudData) {
            return;
        }

        try {

            const documentRef = db
                .collection("users")
                .doc(user.uid)
                .collection("appData")
                .doc("main");

            await documentRef.set({
                transactions: JSON.parse(
                    localStorage.getItem("financeTransactions") || "[]"
                ),
                savings: JSON.parse(
                    localStorage.getItem("financeSavings") ||
                    '{"target":0,"saved":0}'
                ),
                budgets: JSON.parse(
                   localStorage.getItem("financeBudgets") || "{}"
                ),
                updatedAt: firebase.firestore.FieldValue.serverTimestamp()
            });

            console.log("Automatic cloud sync completed!");

        } catch (error) {
            console.error("Automatic sync failed:", error);
        }
    }

    // WAIT BRIEFLY BEFORE UPLOADING
    function scheduleCloudSync() {

        if (!cloudSyncReady || applyingCloudData) {
            return;
        }

        clearTimeout(syncTimer);

        syncTimer = setTimeout(uploadLocalData, 1000);
    }

    // AUTOMATICALLY APPLY CLOUD CHANGES
    function startCloudListener(user) {

        if (stopCloudListener) {
            stopCloudListener();
        }

        cloudSyncReady = false;

        const documentRef = db
            .collection("users")
            .doc(user.uid)
            .collection("appData")
            .doc("main");

        stopCloudListener = documentRef.onSnapshot(async function(snapshot) {

            try {

                if (!snapshot.exists) {

                    cloudSyncReady = true;
                    await uploadLocalData();
                    return;
                }

                const data = snapshot.data();

                applyingCloudData = true;

   const cloudTransactions = data.transactions || [];

const cloudSavings = data.savings || {
    target: 0,
    saved: 0
};

const cloudBudgets =
    data.budgets && !Array.isArray(data.budgets)
        ? data.budgets
        : {};

const localTransactions = JSON.parse(
    localStorage.getItem("financeTransactions") || "[]"
);

const localSavings = JSON.parse(
    localStorage.getItem("financeSavings") ||
    '{"target":0,"saved":0}'
);

const savedLocalBudgets = JSON.parse(
    localStorage.getItem("financeBudgets") || "{}"
);

const localBudgets = Array.isArray(savedLocalBudgets)
    ? {}
    : savedLocalBudgets;

const combinedBudgets = {
    ...cloudBudgets,
    ...localBudgets
};

const cloudDataString = JSON.stringify({
    transactions: cloudTransactions,
    savings: cloudSavings,
    budgets: combinedBudgets
});

const localDataString = JSON.stringify({
    transactions: localTransactions,
    savings: localSavings,
    budgets: localBudgets
});

                if (cloudDataString !== localDataString) {

                    localStorage.setItem(
                        "financeTransactions",
                        JSON.stringify(cloudTransactions)
                    );

                    localStorage.setItem(
                        "financeSavings",
                        JSON.stringify(cloudSavings)
                    );

                    localStorage.setItem(
                        "financeBudgets",
                       JSON.stringify(combinedBudgets)
                    );

                    // UPDATE THE APP'S LIVE DATA
                    transactions = cloudTransactions;
                    savingsData = cloudSavings;
                    budgets = combinedBudgets;

                    if (typeof updateDashboard === "function") {
                        updateDashboard();
                    }

                    if (typeof displayTransactions === "function") {
                        displayTransactions();
                    }

                    if (typeof updateSavingsDisplay === "function") {
                        updateSavingsDisplay();
                    }

                    if (typeof displayBudgets === "function") {
                        displayBudgets();
                    }

                    if (typeof updateMonthlyReport === "function") {
                        updateMonthlyReport();
                    }

                    if (typeof updateCategorySummary === "function") {
                        updateCategorySummary();
                    }

                    if (typeof updateExpenseChart === "function") {
                        updateExpenseChart();
                    }

                    console.log("Cloud changes received!");
                }

                cloudSyncReady = true;
                applyingCloudData = false;

            } catch (error) {

                applyingCloudData = false;
                console.error("Cloud listener error:", error);
            }

        }, function(error) {

            cloudSyncReady = false;
            console.error("Cloud connection error:", error);
        });
    }

    // AUTOMATICALLY SYNC WHEN LOCAL SAVE FUNCTIONS RUN
    function connectSaveFunction(functionName) {

        const originalFunction = window[functionName];

        if (typeof originalFunction !== "function") {
            console.warn(functionName + " was not found.");
            return;
        }

        window[functionName] = function(...args) {

            const result = originalFunction.apply(this, args);

            scheduleCloudSync();

            return result;
        };
    }

    connectSaveFunction("saveTransactions");
    connectSaveFunction("saveSavings");
    connectSaveFunction("saveBudgets");

  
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
            message.textContent = "Preparing records...";

            const documentRef = db
                .collection("users")
                .doc(user.uid)
                .collection("appData")
                .doc("main");

            const cloudDocument = await documentRef.get();

            const laptopTransactions = JSON.parse(
                localStorage.getItem("financeTransactions") || "[]"
            );

            const laptopSavings = JSON.parse(
                localStorage.getItem("financeSavings") ||
                '{"target":0,"saved":0}'
            );

            const laptopBudgets = JSON.parse(
                localStorage.getItem("financeBudgets") || "[]"
            );

            let cloudTransactions = [];
            let cloudSavings = {target: 0, saved: 0};
            let cloudBudgets = {};

            if (cloudDocument.exists) {
                const cloudData = cloudDocument.data();

                cloudTransactions = cloudData.transactions || [];
                cloudSavings = cloudData.savings || cloudSavings;
                cloudBudgets = cloudData.budgets || {};
            }

            // COMBINE TRANSACTIONS WITHOUT DUPLICATES
            const combinedTransactions = [...cloudTransactions];

            laptopTransactions.forEach(function(transaction) {

                const alreadyExists = combinedTransactions.some(
                    function(existing) {
                        return (
                            existing.date === transaction.date &&
                            existing.description === transaction.description &&
                            Number(existing.amount) === Number(transaction.amount) &&
                            existing.type === transaction.type &&
                            existing.category === transaction.category
                        );
                    }
                );

                if (!alreadyExists) {
                    combinedTransactions.push(transaction);
                }
            });

            // COMBINE BUDGETS
const combinedBudgets = {
    ...(Array.isArray(cloudBudgets) ? {} : cloudBudgets),
    ...(Array.isArray(laptopBudgets) ? {} : laptopBudgets)
};

            // KEEP LAPTOP SAVINGS IF THEY CONTAIN A GOAL
            const combinedSavings =
                (Number(laptopSavings.target) > 0 ||
                 Number(laptopSavings.saved) > 0)
                    ? laptopSavings
                    : cloudSavings;

            await documentRef.set({
                transactions: combinedTransactions,
                savings: combinedSavings,
                budgets: combinedBudgets,
                updatedAt: firebase.firestore.FieldValue.serverTimestamp()
            });

            message.textContent =
                "Upload successful! Your records have been combined.";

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
                JSON.stringify(data.budgets || {})
            );

            message.textContent =
                "Records downloaded! Refresh the app to display them.";

        } catch (error) {
            message.textContent = "Download failed: " + error.message;
        }
    });

});

// AUTOMATIC CLOUD SYNCHRONIZATION

document.addEventListener("DOMContentLoaded", function() {

    let cloudSyncReady = false;
    let applyingCloudData = false;
    let syncTimer = null;
    let stopCloudListener = null;

    // SAVE LOCAL DATA TO FIREBASE
    async function uploadLocalData() {

        const user = auth.currentUser;

        if (!user || !cloudSyncReady || applyingCloudData) {
            return;
        }

        try {

            const documentRef = db
                .collection("users")
                .doc(user.uid)
                .collection("appData")
                .doc("main");

            await documentRef.set({
                transactions: JSON.parse(
                    localStorage.getItem("financeTransactions") || "[]"
                ),
                savings: JSON.parse(
                    localStorage.getItem("financeSavings") ||
                    '{"target":0,"saved":0}'
                ),
                budgets: JSON.parse(
                   localStorage.getItem("financeBudgets") || "{}"
                ),
                updatedAt: firebase.firestore.FieldValue.serverTimestamp()
            });

            console.log("Automatic cloud sync completed!");

        } catch (error) {
            console.error("Automatic sync failed:", error);
        }
    }

    // WAIT BRIEFLY BEFORE UPLOADING
    function scheduleCloudSync() {

        if (!cloudSyncReady || applyingCloudData) {
            return;
        }

        clearTimeout(syncTimer);

        syncTimer = setTimeout(uploadLocalData, 1000);
    }

    // AUTOMATICALLY APPLY CLOUD CHANGES
    function startCloudListener(user) {

        if (stopCloudListener) {
            stopCloudListener();
        }

        cloudSyncReady = false;

        const documentRef = db
            .collection("users")
            .doc(user.uid)
            .collection("appData")
            .doc("main");

        stopCloudListener = documentRef.onSnapshot(async function(snapshot) {

            try {

                if (!snapshot.exists) {

                    cloudSyncReady = true;
                    await uploadLocalData();
                    return;
                }

                const data = snapshot.data();

                applyingCloudData = true;

   const cloudTransactions = data.transactions || [];

const cloudSavings = data.savings || {
    target: 0,
    saved: 0
};

const cloudBudgets =
    data.budgets && !Array.isArray(data.budgets)
        ? data.budgets
        : {};

const localTransactions = JSON.parse(
    localStorage.getItem("financeTransactions") || "[]"
);

const localSavings = JSON.parse(
    localStorage.getItem("financeSavings") ||
    '{"target":0,"saved":0}'
);

const savedLocalBudgets = JSON.parse(
    localStorage.getItem("financeBudgets") || "{}"
);

const localBudgets = Array.isArray(savedLocalBudgets)
    ? {}
    : savedLocalBudgets;

const combinedBudgets = {
    ...cloudBudgets,
    ...localBudgets
};

const cloudDataString = JSON.stringify({
    transactions: cloudTransactions,
    savings: cloudSavings,
    budgets: combinedBudgets
});

const localDataString = JSON.stringify({
    transactions: localTransactions,
    savings: localSavings,
    budgets: localBudgets
});

                if (cloudDataString !== localDataString) {

                    localStorage.setItem(
                        "financeTransactions",
                        JSON.stringify(cloudTransactions)
                    );

                    localStorage.setItem(
                        "financeSavings",
                        JSON.stringify(cloudSavings)
                    );

                    localStorage.setItem(
                        "financeBudgets",
                       JSON.stringify(combinedBudgets)
                    );

                    // UPDATE THE APP'S LIVE DATA
                    transactions = cloudTransactions;
                    savingsData = cloudSavings;
                    budgets = combinedBudgets;

                    if (typeof updateDashboard === "function") {
                        updateDashboard();
                    }

                    if (typeof displayTransactions === "function") {
                        displayTransactions();
                    }

                    if (typeof updateSavingsDisplay === "function") {
                        updateSavingsDisplay();
                    }

                    if (typeof displayBudgets === "function") {
                        displayBudgets();
                    }

                    if (typeof updateMonthlyReport === "function") {
                        updateMonthlyReport();
                    }

                    if (typeof updateCategorySummary === "function") {
                        updateCategorySummary();
                    }

                    if (typeof updateExpenseChart === "function") {
                        updateExpenseChart();
                    }

                    console.log("Cloud changes received!");
                }

                cloudSyncReady = true;
                applyingCloudData = false;

            } catch (error) {

                applyingCloudData = false;
                console.error("Cloud listener error:", error);
            }

        }, function(error) {

            cloudSyncReady = false;
            console.error("Cloud connection error:", error);
        });
    }

    // AUTOMATICALLY SYNC WHEN LOCAL SAVE FUNCTIONS RUN
    function connectSaveFunction(functionName) {

        const originalFunction = window[functionName];

        if (typeof originalFunction !== "function") {
            console.warn(functionName + " was not found.");
            return;
        }

        window[functionName] = function(...args) {

            const result = originalFunction.apply(this, args);

            scheduleCloudSync();

            return result;
        };
    }

    connectSaveFunction("saveTransactions");
    connectSaveFunction("saveSavings");
    connectSaveFunction("saveBudgets");

    
// CONNECT WHEN USER SIGNS IN
auth.onAuthStateChanged(async function(user) {

    if (user) {

        // CHECK FOR A RESTORED BACKUP
        const backupPending =
            localStorage.getItem("financeBackupPendingSync") === "true";

        if (backupPending) {

            try {

                const documentRef = db
                    .collection("users")
                    .doc(user.uid)
                    .collection("appData")
                    .doc("main");

                await documentRef.set({

                    transactions: JSON.parse(
                        localStorage.getItem("financeTransactions") || "[]"
                    ),

                    savings: JSON.parse(
                        localStorage.getItem("financeSavings") ||
                        '{"target":0,"saved":0}'
                    ),

                    budgets: JSON.parse(
                        localStorage.getItem("financeBudgets") || "{}"
                    ),

                    updatedAt: firebase.firestore.FieldValue.serverTimestamp()

                });

                localStorage.removeItem("financeBackupPendingSync");

                console.log("Restored backup uploaded to Firebase!");

                alert("Your restored backup has been uploaded to Cloud Sync successfully!");

            } catch (error) {

                console.error("Backup upload failed:", error);

                alert("Your backup is still saved on this device, but could not be uploaded to Firebase. Please check your internet connection and try signing in again.");

                return;
            }
        }

        // START CLOUD LISTENER AFTER BACKUP UPLOAD
        startCloudListener(user);

        console.log("Automatic cloud sync is active!");

    } else {

        cloudSyncReady = false;

        if (stopCloudListener) {
            stopCloudListener();
            stopCloudListener = null;
        }
    }
});
    });
