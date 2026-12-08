// GET HTML ELEMENTS

const balanceElement = document.getElementById("balance");

const incomeElement = document.getElementById("income");

const expenseElement = document.getElementById("expense");

const form = document.getElementById("transaction-form");

const searchInput = document.getElementById("search-transaction");

const sortSelect = document.getElementById("sort-transactions");

const downloadButton = document.getElementById("download-report");

const monthFilter = document.getElementById("month-filter");

const pinScreen = document.getElementById("pin-screen");

const pinInput = document.getElementById("pin-input");

const unlockButton = document.getElementById("unlock-button");

const pinMessage = document.getElementById("pin-message");

const changePinButton = document.getElementById("change-pin-button");

const settingsChangePinButton = document.getElementById("settings-change-pin");

const openSettingsButton = document.getElementById("open-settings-button");

const descriptionInput = document.getElementById("description");

const amountInput = document.getElementById("amount");

const typeInput = document.getElementById("type");

const categoryInput = document.getElementById("category");

const transactionList = document.getElementById("transaction-list");

const emptyMessage = document.getElementById("empty-message");


// LOAD SAVED TRANSACTIONS

let transactions = [];

try {
    transactions = JSON.parse(
        localStorage.getItem("financeTransactions")
    ) || [];

    if (!Array.isArray(transactions)) {
        transactions = [];
    }

} catch (error) {
    transactions = [];
}


// FORMAT NIGERIAN CURRENCY

function formatMoney(amount) {

    return new Intl.NumberFormat("en-NG", {
        style: "currency",
        currency: "NGN"
    }).format(amount);

}


// SAVE TRANSACTIONS

function saveTransactions() {

    localStorage.setItem(
        "financeTransactions",
        JSON.stringify(transactions)
    );

}


// UPDATE DASHBOARD

function updateDashboard() {

    let totalIncome = 0;
    let totalExpenses = 0;

    transactions.forEach(function(transaction) {

        if (transaction.type === "income") {
            totalIncome += transaction.amount;
        } else {
            totalExpenses += transaction.amount;
        }

    });

    let balance = totalIncome - totalExpenses;

    balanceElement.textContent = formatMoney(balance);
    incomeElement.textContent = formatMoney(totalIncome);
    expenseElement.textContent = formatMoney(totalExpenses);

    // Update Financial Analytics
    updateAnalytics();

}



// ADD TRANSACTION

form.addEventListener("submit", function(event) {

    event.preventDefault();


    const description = descriptionInput.value.trim();

    const amount = Number(amountInput.value);

    const type = typeInput.value;


    if (
        description === "" ||
        !Number.isFinite(amount) ||
        amount <= 0
    ) {

        alert("Please enter a valid description and amount.");

        return;

    }


   const transaction = {
    id: Date.now() + Math.random(),
    description,
    amount,
    type,
    category: categoryInput.value,
    date: new Date().toISOString().slice(0, 10)
};


    transactions.unshift(transaction);


    saveTransactions();

    updateDashboard();

    displayTransactions();

updateMonthlyReport();

updateCategorySummary();

updateExpenseChart();

displayBudgets();

    form.reset();

});


// DISPLAY TRANSACTIONS

function displayTransactions(transactionsToDisplay = transactions) {

    transactionList.innerHTML = "";


    emptyMessage.style.display =
        transactions.length === 0 ? "block" : "none";


    transactionsToDisplay.forEach(function(transaction) {

        const item = document.createElement("div");

        item.className = "transaction-item";


        const details = document.createElement("div");

        details.className = "transaction-details";


        const title = document.createElement("h3");

        title.textContent = transaction.description;


        const date = document.createElement("p");

        date.textContent = transaction.date;

        const category = document.createElement("p");

category.textContent = "Category: " + (transaction.category || "Uncategorized");



        details.appendChild(title);

        details.appendChild(date);

        details.appendChild(category);


        const amount = document.createElement("span");

        amount.className = "transaction-amount";


        if (transaction.type === "income") {

            amount.textContent = "+" + formatMoney(transaction.amount);

            amount.classList.add("income-text");

        } else {

            amount.textContent = "-" + formatMoney(transaction.amount);

            amount.classList.add("expense-text");

        }


        const deleteButton = document.createElement("button");

        deleteButton.textContent = "Delete";

        deleteButton.className = "delete-button";


        deleteButton.addEventListener("click", function() {

            deleteTransaction(transaction.id);

        });
        const editButton = document.createElement("button");

editButton.textContent = "Edit";

editButton.className = "edit-button";

editButton.addEventListener("click", function() {

    editTransaction(transaction.id);

});


        item.appendChild(details);

        item.appendChild(amount);

        item.appendChild(deleteButton);

        item.appendChild(editButton);


        transactionList.appendChild(item);

    });

}


// DELETE TRANSACTION

function deleteTransaction(id) {

    transactions = transactions.filter(function(transaction) {

        return transaction.id !== id;

    });


    saveTransactions();

    updateDashboard();

    displayTransactions();

}


// INITIALIZE APPLICATION

updateDashboard();

displayTransactions();
// SAVINGS GOALS SYSTEM

// Get savings elements
const targetInput = document.getElementById("savings-target");
const contributionInput = document.getElementById("savings-contribution");

const setGoalButton = document.getElementById("set-goal-button");
const addSavingsButton = document.getElementById("add-savings-button");

const savedAmountElement = document.getElementById("saved-amount");
const remainingAmountElement = document.getElementById("remaining-amount");

const progressBar = document.getElementById("progress-bar");
const progressPercentage = document.getElementById("progress-percentage");


// Load saved savings data
let savingsData = {
    target: 0,
    saved: 0
};

try {
    const storedSavings = JSON.parse(
        localStorage.getItem("financeSavings")
    );

    if (
        storedSavings &&
        Number.isFinite(storedSavings.target) &&
        Number.isFinite(storedSavings.saved) &&
        storedSavings.target >= 0 &&
        storedSavings.saved >= 0
    ) {
        savingsData = storedSavings;
    }
} catch (error) {
    console.log("Could not load savings data.");
}


// Save savings data
function saveSavings() {
    localStorage.setItem(
        "financeSavings",
        JSON.stringify(savingsData)
    );
}


// Update savings display
function updateSavingsDisplay() {

    const target = savingsData.target;
    const saved = savingsData.saved;

    const remaining = Math.max(target - saved, 0);

    let percentage = target > 0
        ? (saved / target) * 100
        : 0;

    percentage = Math.min(percentage, 100);

    savedAmountElement.textContent = formatMoney(saved);

    remainingAmountElement.textContent =
        "Remaining: " + formatMoney(remaining);

    progressBar.style.width = percentage + "%";

    progressPercentage.textContent =
        percentage.toFixed(1) + "% Completed";
}


// Set savings target
setGoalButton.addEventListener("click", function() {

    const target = Number(targetInput.value);

    if (!Number.isFinite(target) || target <= 0) {
        alert("Please enter a valid savings target.");
        return;
    }

    if (
        savingsData.saved > 0 &&
        !confirm("Changing your target will keep your current savings. Continue?")
    ) {
        return;
    }

    savingsData.target = target;

    saveSavings();

    updateSavingsDisplay();

    targetInput.value = "";

});


// Add money to savings
addSavingsButton.addEventListener("click", function() {

    const contribution = Number(contributionInput.value);

    if (!Number.isFinite(contribution) || contribution <= 0) {
        alert("Please enter a valid savings amount.");
        return;
    }

    savingsData.saved += contribution;

    saveSavings();

    updateSavingsDisplay();

    contributionInput.value = "";

});


// Display saved progress when app opens
updateSavingsDisplay();

// Financial Analytics

function updateAnalytics() {
    const totalIncome = transactions
        .filter(transaction => transaction.type === "income")
        .reduce((total, transaction) => total + transaction.amount, 0);

    const totalExpenses = transactions
        .filter(transaction => transaction.type === "expense")
        .reduce((total, transaction) => total + transaction.amount, 0);

    const currentBalance = totalIncome - totalExpenses;

    // Calculate chart bar sizes

    const largestAmount = Math.max(totalIncome, totalExpenses);

    const incomePercentage = largestAmount > 0
        ? (totalIncome / largestAmount) * 100
        : 0;

    const expensePercentage = largestAmount > 0
        ? (totalExpenses / largestAmount) * 100
        : 0;

    document.getElementById("income-bar").style.width =
        incomePercentage + "%";

    document.getElementById("expense-bar").style.width =
        expensePercentage + "%";

    
document.getElementById("chart-income").textContent = formatMoney(totalIncome);

document.getElementById("chart-expense").textContent = formatMoney(totalExpenses);

document.getElementById("chart-balance").textContent = formatMoney(currentBalance);

}

// MONTHLY FINANCIAL REPORT

function updateMonthlyReport() {

    const monthInput = document.getElementById("report-month");

    const selectedMonth = monthInput.value;

    let monthlyIncome = 0;
    let monthlyExpenses = 0;

    transactions.forEach(function(transaction) {

        let transactionMonth = "";

        // New date format: YYYY-MM-DD
        if (/^\d{4}-\d{2}-\d{2}$/.test(transaction.date)) {
            transactionMonth = transaction.date.slice(0, 7);
        }

        // Older Nigerian date format: DD/MM/YYYY
        else if (/^\d{1,2}\/\d{1,2}\/\d{4}$/.test(transaction.date)) {
            const parts = transaction.date.split("/");
            transactionMonth = parts[2] + "-" + parts[1].padStart(2, "0");
        }

        if (transactionMonth === selectedMonth) {

            if (transaction.type === "income") {
                monthlyIncome += transaction.amount;
            } else if (transaction.type === "expense") {
                monthlyExpenses += transaction.amount;
            }

        }

    });

    const monthlyBalance = monthlyIncome - monthlyExpenses;

    document.getElementById("monthly-income").textContent =
        formatMoney(monthlyIncome);

    document.getElementById("monthly-expenses").textContent =
        formatMoney(monthlyExpenses);

    document.getElementById("monthly-balance").textContent =
        formatMoney(monthlyBalance);

}


// Set current month automatically
const reportMonthInput = document.getElementById("report-month");

reportMonthInput.value = new Date().toISOString().slice(0, 7);

reportMonthInput.addEventListener("change", updateMonthlyReport);

// Display report when app opens
updateMonthlyReport();
// CATEGORY SPENDING SUMMARY

function updateCategorySummary() {

    const categoryTotals = {};

    transactions.forEach(function(transaction) {

        if (transaction.type === "expense") {

            const category = transaction.category || "Uncategorized";

            if (!categoryTotals[category]) {
                categoryTotals[category] = 0;
            }

            categoryTotals[category] += transaction.amount;

        }

    });

    const summaryList = document.getElementById("category-summary-list");

    summaryList.innerHTML = "";

    const categories = Object.keys(categoryTotals);

    if (categories.length === 0) {

        summaryList.textContent = "No category spending yet.";

        return;

    }

    categories.forEach(function(category) {

        const item = document.createElement("p");

        item.textContent = category + ": " + formatMoney(categoryTotals[category]);

        summaryList.appendChild(item);

    });

}
updateCategorySummary();

// EXPENSE BREAKDOWN CHART

function updateExpenseChart() {

    const canvas = document.getElementById("expense-chart");
    const ctx = canvas.getContext("2d");

    const legend = document.getElementById("expense-legend");

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    legend.innerHTML = "";

    const categoryTotals = {};

    transactions.forEach(function(transaction) {

        if (transaction.type === "expense") {

            const category = transaction.category || "Uncategorized";

            categoryTotals[category] =
                (categoryTotals[category] || 0) + transaction.amount;

        }

    });

    const categories = Object.keys(categoryTotals);

    const totalExpenses = Object.values(categoryTotals)
        .reduce(function(total, amount) {
            return total + amount;
        }, 0);

    if (totalExpenses === 0) {

        ctx.font = "18px Arial";
        ctx.fillStyle = "#64748b";
        ctx.textAlign = "center";
        ctx.fillText("No expenses to display", 200, 200);

        legend.innerHTML = "<p>No expense categories yet.</p>";

        return;
    }

    const colors = [
        "#2563eb",
        "#16a34a",
        "#f59e0b",
        "#dc2626",
        "#9333ea",
        "#0891b2",
        "#ea580c",
        "#64748b"
    ];

    let startAngle = -Math.PI / 2;

    categories.forEach(function(category, index) {

        const amount = categoryTotals[category];

        const percentage = (amount / totalExpenses) * 100;

        const sliceAngle = (percentage / 100) * Math.PI * 2;

        const color = colors[index % colors.length];

        // DRAW CHART SLICE

        ctx.beginPath();

        ctx.arc(
            200,
            180,
            110,
            startAngle,
            startAngle + sliceAngle
        );

        ctx.strokeStyle = color;
        ctx.lineWidth = 55;
        ctx.stroke();

        startAngle += sliceAngle;

        // CREATE CATEGORY LEGEND

        const item = document.createElement("div");

        item.style.display = "flex";
        item.style.alignItems = "center";
        item.style.justifyContent = "space-between";
        item.style.padding = "12px";
        item.style.marginTop = "8px";
        item.style.borderRadius = "8px";
        item.style.background = "#f1f5f9";

        item.innerHTML = `
            <div style="display:flex; align-items:center; gap:10px;">
                <span style="
                    width:12px;
                    height:12px;
                    border-radius:50%;
                    background:${color};
                    display:inline-block;
                "></span>

                <strong>${category}</strong>
            </div>

            <div style="text-align:right;">
                <strong>${percentage.toFixed(1)}%</strong>
                <br>
                <small>${formatMoney(amount)}</small>
            </div>
        `;

        legend.appendChild(item);

    });

    // CENTER TEXT

    ctx.textAlign = "center";

    ctx.fillStyle = "#64748b";
    ctx.font = "16px Arial";
    ctx.fillText("Total Expenses", 200, 175);

    ctx.fillStyle = "#0f172a";
    ctx.font = "bold 19px Arial";
    ctx.fillText(formatMoney(totalExpenses), 200, 205);

}


updateExpenseChart();
// BUDGET MANAGEMENT

const budgetCategoryInput = document.getElementById("budget-category");
const budgetAmountInput = document.getElementById("budget-amount");
const setBudgetButton = document.getElementById("set-budget-button");
const budgetList = document.getElementById("budget-list");

// LOAD SAVED BUDGETS

let budgets = {};

try {
    budgets = JSON.parse(localStorage.getItem("financeBudgets")) || {};

    if (Array.isArray(budgets) || typeof budgets !== "object" || budgets === null) {
        budgets = {};
    }

} catch (error) {
    budgets = {};
}

// SAVE BUDGETS

function saveBudgets() {

    localStorage.setItem("financeBudgets", JSON.stringify(budgets));

}

// SET BUDGET

setBudgetButton.addEventListener("click", function() {

    const category = budgetCategoryInput.value;
    const amount = Number(budgetAmountInput.value);

    if (!Number.isFinite(amount) || amount <= 0) {

        alert("Please enter a valid budget amount.");

        return;

    }

    budgets[category] = amount;

    saveBudgets();

    budgetAmountInput.value = "";

    displayBudgets();

    alert("Budget saved successfully!");

});
// DISPLAY BUDGETS

function displayBudgets() {

    budgetList.innerHTML = "";

    const categories = Object.keys(budgets);

    if (categories.length === 0) {

        budgetList.textContent = "No budgets set yet.";

        return;

    }

    categories.forEach(function(category) {

        const budgetAmount = budgets[category];

        const spent = transactions
            .filter(function(transaction) {
                return transaction.type === "expense" &&
                       transaction.category === category;
            })
            .reduce(function(total, transaction) {
                return total + transaction.amount;
            }, 0);

        const remaining = budgetAmount - spent;

        const percentage = (spent / budgetAmount) * 100;

        const item = document.createElement("div");

        item.className = "budget-item";

        const title = document.createElement("h3");

        title.textContent =
            category.charAt(0).toUpperCase() + category.slice(1);

        const details = document.createElement("p");

        details.textContent =
            formatMoney(spent) + " spent of " + formatMoney(budgetAmount);

        const progressTrack = document.createElement("div");

        progressTrack.className = "chart-track";

        const progressBar = document.createElement("div");

        progressBar.className = "chart-bar";

        progressBar.style.width = Math.min(percentage, 100) + "%";

        progressBar.style.background =
            percentage >= 100 ? "#dc2626" :
            percentage >= 80 ? "#f59e0b" : "#16a34a";

        progressTrack.appendChild(progressBar);

        const remainingText = document.createElement("p");

        remainingText.textContent =
            remaining >= 0
                ? formatMoney(remaining) + " remaining"
                : formatMoney(Math.abs(remaining)) + " over budget";

        item.appendChild(title);
        item.appendChild(details);
        item.appendChild(progressTrack);
        item.appendChild(remainingText);

        budgetList.appendChild(item);

    });

}displayBudgets();
// EDIT TRANSACTION


function editTransaction(id) {

    const transaction = transactions.find(function(item) {
        return item.id === id;
    });

    if (!transaction) {
        return;
    }

    const newDescription = prompt(
        "Enter new description:",
        transaction.description
    );

    if (newDescription === null) return;

    const newAmount = prompt(
        "Enter new amount:",
        transaction.amount
    );

    if (newAmount === null) return;

    const newType = prompt(
        "Enter type: income or expense",
        transaction.type
    );

    if (newType === null) return;

    const newCategory = prompt(
        "Enter category: food, transport, rent, electricity, education, shopping, other",
        transaction.category || "other"
    );

    if (newCategory === null) return;

    const amount = Number(newAmount);
    const type = newType.trim().toLowerCase();
    const category = newCategory.trim().toLowerCase();

    const allowedCategories = [
        "salary",
        "business",
        "food",
        "transport",
        "rent",
        "electricity",
        "education",
        "shopping",
        "other"
    ];

    if (
        newDescription.trim() === "" ||
        !Number.isFinite(amount) ||
        amount <= 0 ||
        !["income", "expense"].includes(type) ||
        !allowedCategories.includes(category)
    ) {
        alert("Please enter valid transaction details.");
        return;
    }

    transaction.description = newDescription.trim();
    transaction.amount = amount;
    transaction.type = type;
    transaction.category = category;

    saveTransactions();

    updateDashboard();
    displayTransactions();
    updateMonthlyReport();
    updateCategorySummary();
    updateExpenseChart();
    displayBudgets();

    alert("Transaction updated successfully!");

}

function getTransactionDate(dateValue) {

    if (!dateValue) return 0;

    // Handle dates like 2026-11-27
    if (dateValue.includes("-")) {
        return new Date(dateValue).getTime() || 0;
    }

    // Handle dates like 27/11/2026
    if (dateValue.includes("/")) {
        const parts = dateValue.split("/");
        const day = Number(parts[0]);
        const month = Number(parts[1]);
        const year = Number(parts[2]);

        return new Date(year, month - 1, day).getTime();
    }

    return new Date(dateValue).getTime() || 0;
}



function getTransactionMonth(dateValue) {

    if (!dateValue) return "";

    // Handle dates like 2026-11-27
    if (dateValue.includes("-")) {
        return dateValue.substring(0, 7);
    }

    // Handle dates like 27/11/2026
    if (dateValue.includes("/")) {
        const parts = dateValue.split("/");
        const month = parts[1].padStart(2, "0");
        const year = parts[2];

        return year + "-" + month;
    }

    return "";
}


function searchTransactions() {

    const searchText = searchInput.value.toLowerCase();
    const selectedMonth = monthFilter.value;

    let filteredTransactions = transactions.filter(function(transaction) {

        const matchesSearch =
            (transaction.description || "").toLowerCase().includes(searchText) ||
            (transaction.category || "").toLowerCase().includes(searchText) ||
            (transaction.type || "").toLowerCase().includes(searchText);

        const matchesMonth =
            !selectedMonth ||
            getTransactionMonth(transaction.date) === selectedMonth;

        return matchesSearch && matchesMonth;

    });

    const sortValue = sortSelect.value;

    if (sortValue === "newest") {
        filteredTransactions.sort(function(a, b) {
            return getTransactionDate(b.date) - getTransactionDate(a.date);
        });
    }

    else if (sortValue === "oldest") {
        filteredTransactions.sort(function(a, b) {
            return getTransactionDate(a.date) - getTransactionDate(b.date);
        });
    }

    else if (sortValue === "highest") {
        filteredTransactions.sort(function(a, b) {
            return b.amount - a.amount;
        });
    }

    else if (sortValue === "lowest") {
        filteredTransactions.sort(function(a, b) {
            return a.amount - b.amount;
        });
    }

    displayTransactions(filteredTransactions);

}


searchInput.addEventListener("input", searchTransactions);

sortSelect.addEventListener("change", searchTransactions);

monthFilter.addEventListener("change", searchTransactions);


function downloadFinancialReport() {

    if (transactions.length === 0) {
        alert("There are no transactions to download.");
        return;
    }

    let csvContent = "Description,Amount,Type,Category,Date\n";

    transactions.forEach(function(transaction) {

        const row = [
            transaction.description,
            transaction.amount,
            transaction.type,
            transaction.category || "other",
            transaction.date
        ];

        csvContent += row.map(function(value) {
            return '"' + String(value).replace(/"/g, '""') + '"';
        }).join(",") + "\n";

    });

    const blob = new Blob([csvContent], {
        type: "text/csv;charset=utf-8;"
    });

    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");
    link.href = url;
    link.download = "financial-report.csv";

    link.click();

    URL.revokeObjectURL(url);

    alert("Financial report downloaded successfully!");

}

downloadButton.addEventListener("click", downloadFinancialReport);



function setupPinLock() {

    let savedPin = localStorage.getItem("financeAppPin");

    if (!savedPin) {

        let newPin = prompt("Create a 4-digit PIN for your Finance Tracker:");

        if (newPin === null || !/^\d{4}$/.test(newPin)) {
            alert("Please enter exactly 4 digits. Reload the page to try again.");
            return;
        }

        localStorage.setItem("financeAppPin", newPin);
        savedPin = newPin;
    }

    pinScreen.style.display = "flex";

    unlockButton.addEventListener("click", function() {

        if (pinInput.value === savedPin) {
            pinScreen.style.display = "none";
            pinInput.value = "";
            pinMessage.textContent = "";
        } else {
            pinMessage.textContent = "Incorrect PIN. Try again.";
            pinInput.value = "";
        }

    });

    function changePin() {

        const currentPin = prompt("Enter your current PIN:");

        if (currentPin === null) return;

        if (currentPin !== savedPin) {
            alert("Incorrect current PIN.");
            return;
        }

        const newPin = prompt("Enter your new 4-digit PIN:");

        if (newPin === null) return;

        if (!/^\d{4}$/.test(newPin)) {
            alert("Your new PIN must contain exactly 4 digits.");
            return;
        }

        const confirmPin = prompt("Confirm your new PIN:");

        if (confirmPin === null) return;

        if (newPin !== confirmPin) {
            alert("The PINs do not match.");
            return;
        }

        savedPin = newPin;
        localStorage.setItem("financeAppPin", newPin);

        alert("Your PIN has been changed successfully!");

    }

    changePinButton.addEventListener("click", changePin);

    settingsChangePinButton.addEventListener("click", changePin);

    pinInput.addEventListener("keydown", function(event) {
        if (event.key === "Enter") {
            unlockButton.click();
        }
    });

}




setupPinLock();
// BOTTOM NAVIGATION

const navButtons = document.querySelectorAll(".nav-button");

const appPages = document.querySelectorAll(".app-page");

navButtons.forEach(function(button) {

    button.addEventListener("click", function() {

        const pageName = button.dataset.page;

        appPages.forEach(function(page) {
            page.classList.remove("active");
        });

        const selectedPage = document.getElementById(pageName + "-page");

        if (selectedPage) {
            selectedPage.classList.add("active");
        }

        navButtons.forEach(function(navButton) {
            navButton.classList.remove("active");
        });

        button.classList.add("active");

    });

});
openSettingsButton.addEventListener("click", function() {

    document.getElementById("settings").style.display = "block";

});
// DARK MODE FUNCTIONALITY

const darkModeToggle = document.getElementById("dark-mode-toggle");

darkModeToggle.addEventListener("change", function() {

    document.body.classList.toggle("dark-mode");

    if (darkModeToggle.checked) {
        localStorage.setItem("darkMode", "enabled");
    } else {
        localStorage.setItem("darkMode", "disabled");
    }

});
// RESTORE DARK MODE PREFERENCE

const savedDarkMode = localStorage.getItem("darkMode");

if (savedDarkMode === "enabled") {
    document.body.classList.add("dark-mode");
    darkModeToggle.checked = true;
}
// REGISTER OFFLINE APP

if ("serviceWorker" in navigator) {
    window.addEventListener("load", function() {
        navigator.serviceWorker.register("./service-worker.js")
            .then(function() {
                console.log("Offline app is ready!");
            })
            .catch(function(error) {
                console.log("Service Worker Error:", error);
            });
    });
}




// FREE SMART FINANCE ASSISTANT

function getSmartFinanceInsights() {

    const records = JSON.parse(
        localStorage.getItem("financeTransactions") || "[]"
    );

    const savings = JSON.parse(
        localStorage.getItem("financeSavings") ||
        '{"target":0,"saved":0}'
    );

    const currentMonth = new Date().toISOString().slice(0, 7);

    const monthlyRecords = records.filter(item =>
        item.date &&
        getTransactionMonth(item.date) === currentMonth
    );

    const income = monthlyRecords
        .filter(item => item.type === "income")
        .reduce((total, item) => total + Number(item.amount || 0), 0);

    const expenses = monthlyRecords
        .filter(item => item.type === "expense")
        .reduce((total, item) => total + Number(item.amount || 0), 0);

    const balance = income - expenses;

    const categoryTotals = {};

    monthlyRecords
        .filter(item => item.type === "expense")
        .forEach(item => {
            const category = item.category || "other";

            categoryTotals[category] =
                (categoryTotals[category] || 0) +
                Number(item.amount || 0);
        });

    const insights = [];

    if (monthlyRecords.length === 0) {
        insights.push(
            "You have no transactions recorded this month yet. Add your income and expenses to receive financial insights."
        );
    } else {

        insights.push(
            "Your income this month is ₦" +
            income.toLocaleString("en-NG") + "."
        );

        insights.push(
            "Your expenses this month are ₦" +
            expenses.toLocaleString("en-NG") + "."
        );

        if (income > 0) {
            const spendingRate = (expenses / income) * 100;

            insights.push(
                "You have spent " +
                Math.round(spendingRate) +
                "% of your recorded monthly income."
            );
        }

        if (balance > 0) {
            insights.push(
                "You have ₦" +
                balance.toLocaleString("en-NG") +
                " remaining after expenses. Consider saving some of it."
            );
        } else if (balance < 0) {
            insights.push(
                "Your expenses are higher than your income by ₦" +
                Math.abs(balance).toLocaleString("en-NG") +
                ". Review your spending."
            );
        } else {
            insights.push(
                "Your income and expenses are equal this month. Try to create room for savings."
            );
        }

        const categories = Object.entries(categoryTotals)
            .sort((a, b) => b[1] - a[1]);

        if (categories.length > 0) {
            insights.push(
                "Your biggest spending category is " +
                categories[0][0] + " (₦" +
                categories[0][1].toLocaleString("en-NG") + ")."
            );
        }
    }

    // BUDGET ANALYSIS

    const budgetData =
        typeof budgets !== "undefined" && budgets
            ? budgets
            : {};

    const budgetCategories = Object.keys(budgetData);

    if (budgetCategories.length === 0) {

        insights.push(
            "You have not set any budgets yet. Create budgets to monitor your spending."
        );

    } else {

        budgetCategories.forEach(function(category) {

            const budgetAmount = Number(budgetData[category] || 0);

            if (budgetAmount <= 0) return;

            const spent = monthlyRecords
                .filter(item =>
                    item.type === "expense" &&
                    item.category === category
                )
                .reduce(
                    (total, item) =>
                        total + Number(item.amount || 0),
                    0
                );

            const remaining = budgetAmount - spent;
            const percentage = (spent / budgetAmount) * 100;

            if (percentage >= 100) {

                insights.push(
                    "Budget warning: You have exceeded your " +
                    category + " budget by ₦" +
                    Math.abs(remaining).toLocaleString("en-NG") + "."
                );

            } else if (percentage >= 80) {

                insights.push(
                    "Budget alert: You have used " +
                    Math.round(percentage) + "% of your " +
                    category + " budget. Only ₦" +
                    remaining.toLocaleString("en-NG") +
                    " remains."
                );

            } else {

                insights.push(
                    "Your " + category +
                    " budget is within limit. You have ₦" +
                    remaining.toLocaleString("en-NG") +
                    " remaining."
                );
            }

        });
    }

    // SAVINGS ANALYSIS

    if (Number(savings.target) > 0) {

        const progress =
            (Number(savings.saved) / Number(savings.target)) * 100;

        insights.push(
            "You have reached " +
            Math.min(100, Math.round(progress)) +
            "% of your savings goal."
        );

    } else {

        insights.push(
            "Consider setting a savings goal to build a saving habit."
        );
    }

    return insights;
}


// DISPLAY SMART FINANCE INSIGHTS

function showSmartFinanceInsights() {

    const insights = getSmartFinanceInsights();

    const display = document.getElementById("finance-insights");

    if (!display) return;

    display.innerHTML = "";

    insights.forEach(function(insight) {

        const paragraph = document.createElement("p");

        paragraph.textContent = "💡 " + insight;

        display.appendChild(paragraph);

    });

}
window.showSmartFinanceInsights = showSmartFinanceInsights;

// BACKUP MY FINANCE DATA

document.getElementById("backup-data-button").addEventListener("click", function () {

    const backupData = {
        version: 1,
        date: new Date().toISOString(),
        transactions: JSON.parse(localStorage.getItem("financeTransactions") || "[]"),
        savings: JSON.parse(localStorage.getItem("financeSavings") || '{"target":0,"saved":0}'),
        budgets: JSON.parse(localStorage.getItem("financeBudgets") || "{}")
    };

    const file = new Blob(
        [JSON.stringify(backupData, null, 2)],
        { type: "application/json" }
    );

    const link = document.createElement("a");
    link.href = URL.createObjectURL(file);
    link.download = "my-finance-backup.json";
    link.click();

    URL.revokeObjectURL(link.href);

    alert("Your finance backup has been downloaded successfully!");

});

// RESTORE MY FINANCE DATA

document.getElementById("restore-data-button").addEventListener("click", function () {

    document.getElementById("restore-file-input").click();

});

document.getElementById("restore-file-input").addEventListener("change", function (event) {

    const file = event.target.files[0];

    if (!file) return;

    const reader = new FileReader();

    reader.onload = function () {

        try {

            const backupData = JSON.parse(reader.result);

            if (
                backupData.version !== 1 ||
                !Array.isArray(backupData.transactions) ||
                typeof backupData.savings !== "object" ||
                backupData.savings === null ||
                typeof backupData.budgets !== "object" ||
                backupData.budgets === null ||
                Array.isArray(backupData.budgets)
            ) {
                throw new Error("Invalid backup file");
            }

            if (!confirm("Restoring this backup will replace your current transactions, savings and budgets. Continue?")) {
                return;
            }

            localStorage.setItem("financeTransactions", JSON.stringify(backupData.transactions));
            localStorage.setItem("financeSavings", JSON.stringify(backupData.savings));
            localStorage.setItem("financeBudgets", JSON.stringify(backupData.budgets));
            localStorage.setItem("financeBackupPendingSync", "true");

            alert("Backup restored successfully! Your app will now reload.");

            location.reload();

        } catch (error) {

            alert("Invalid backup file. Your existing records have not been changed.");

        }

    };

    reader.readAsText(file);

    event.target.value = "";

});
