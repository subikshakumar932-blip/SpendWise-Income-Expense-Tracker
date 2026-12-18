
// ============================================
// SPENDWISE - INCOME & EXPENSE TRACKER
// ============================================


// 1. GET HTML ELEMENTS

const transactionForm = document.getElementById("transactionForm");

const descriptionInput = document.getElementById("description");
const amountInput = document.getElementById("amount");
const typeInput = document.getElementById("type");
const categoryInput = document.getElementById("category");
const dateInput = document.getElementById("date");

const transactionList = document.getElementById("transactionList");
const errorMessage = document.getElementById("errorMessage");

const totalIncome = document.getElementById("totalIncome");
const totalExpense = document.getElementById("totalExpense");
const totalBalance = document.getElementById("totalBalance");

const themeToggle = document.getElementById("themeToggle");

const searchInput = document.getElementById("searchInput");
const filterType = document.getElementById("filterType");

const transactionCount = document.getElementById("transactionCount");


// 2. CURRENT DATE

const getTodayDate = () => {

    const today = new Date();

    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, "0");
    const day = String(today.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;

};

document.getElementById("currentDate").textContent =
    new Date().toLocaleDateString("en-IN", {
        day: "numeric",
        month: "long",
        year: "numeric"
    });

dateInput.value = getTodayDate();


// 3. LOAD LOCAL STORAGE

let transactions = [];

try {

    const savedData = JSON.parse(
        localStorage.getItem("transactions")
    );

    if (Array.isArray(savedData)) {

        transactions = savedData.filter((item) => {

            return (
                item &&
                typeof item.id === "string" &&
                typeof item.description === "string" &&
                Number.isFinite(Number(item.amount)) &&
                Number(item.amount) > 0 &&
                ["income", "expense"].includes(item.type) &&
                typeof item.category === "string" &&
                isValidDate(item.date)
            );

        }).map((item) => ({
            ...item,
            amount: Number(item.amount)
        }));

    }

} catch (error) {

    transactions = [];

}


// 4. SAVE TRANSACTIONS

const saveTransactions = () => {

    localStorage.setItem(
        "transactions",
        JSON.stringify(transactions)
    );

};


// 5. FORMAT CURRENCY

const formatCurrency = (amount) => {

    return new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: "INR",
        minimumFractionDigits: 2
    }).format(amount);

};


// 6. DATE VALIDATION

function isValidDate(date) {

    if (typeof date !== "string" ||
        !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
        return false;
    }

    const [year, month, day] = date.split("-").map(Number);

    const selectedDate = new Date(year, month - 1, day);

    return (
        selectedDate.getFullYear() === year &&
        selectedDate.getMonth() === month - 1 &&
        selectedDate.getDate() === day
    );

}


// 7. ADD TRANSACTION

transactionForm.addEventListener("submit", (event) => {

    event.preventDefault();

    const description = descriptionInput.value.trim();

    const amount = Number(amountInput.value);

    const type = typeInput.value;

    const category = categoryInput.value;

    const date = dateInput.value;


    // Validate empty fields

    if (
        !description ||
        !amountInput.value.trim() ||
        !type ||
        !category ||
        !date
    ) {

        errorMessage.textContent =
            "Please fill in all the fields.";

        return;

    }


    // Validate amount

    if (!Number.isFinite(amount) || amount <= 0) {

        errorMessage.textContent =
            "Please enter an amount greater than zero.";

        return;

    }


    // Validate type

    if (!["income", "expense"].includes(type)) {

        errorMessage.textContent =
            "Please select a valid transaction type.";

        return;

    }


    // Validate date

    if (!isValidDate(date)) {

        errorMessage.textContent =
            "Please enter a valid date.";

        return;

    }


    // Create transaction

    const transaction = {

        id: Date.now().toString() +
            Math.random().toString(16).slice(2),

        description,
        amount,
        type,
        category,
        date

    };


    // Store transaction

    transactions.push(transaction);

    saveTransactions();

    updateDashboard();


    // Reset form

    transactionForm.reset();

    dateInput.value = getTodayDate();

    errorMessage.textContent = "";

});


// 8. UPDATE DASHBOARD

const updateDashboard = () => {

    const income = transactions

        .filter(({ type }) => type === "income")

        .reduce((sum, item) => sum + item.amount, 0);


    const expense = transactions

        .filter(({ type }) => type === "expense")

        .reduce((sum, item) => sum + item.amount, 0);


    const balance = income - expense;


    totalIncome.textContent = formatCurrency(income);

    totalExpense.textContent = formatCurrency(expense);

    totalBalance.textContent = formatCurrency(balance);


    displayTransactions();

};


// 9. DISPLAY TRANSACTIONS

const displayTransactions = () => {

    transactionList.innerHTML = "";


    const searchText = searchInput.value.trim().toLowerCase();

    const selectedFilter = filterType.value;


    const filteredTransactions = transactions.filter((item) => {

        const matchesSearch =
            item.description.toLowerCase().includes(searchText) ||
            item.category.toLowerCase().includes(searchText);

        const matchesType =
            selectedFilter === "all" ||
            item.type === selectedFilter;

        return matchesSearch && matchesType;

    });


    const sortedTransactions = [...filteredTransactions].sort(
        (a, b) =>
            b.date.localeCompare(a.date) ||
            b.id.localeCompare(a.id)
    );


    transactionCount.textContent =
        `${filteredTransactions.length} transaction${filteredTransactions.length !== 1 ? "s" : ""}`;


    // Empty state

    if (sortedTransactions.length === 0) {

        const empty = document.createElement("div");

        empty.className = "empty-state";

        const icon = document.createElement("div");
        icon.className = "empty-icon";
        icon.textContent = "₹";

        const heading = document.createElement("h3");
        heading.textContent = transactions.length === 0
            ? "Your story starts here"
            : "No matching transactions";

        const message = document.createElement("p");
        message.textContent = transactions.length === 0
            ? "Add your first transaction to see your activity."
            : "Try changing your search or filter.";

        empty.append(icon, heading, message);

        transactionList.appendChild(empty);

        return;

    }


    // Create transaction elements

    sortedTransactions.forEach((transaction) => {

        const {
            id,
            description,
            amount,
            type,
            category,
            date
        } = transaction;

        const isIncome = type === "income";


        const transactionElement =
            document.createElement("article");

        transactionElement.className = "transaction-item";


        const info = document.createElement("div");

        info.className = "transaction-info";


        const title = document.createElement("h3");

        title.textContent = description;


        const details = document.createElement("p");

        const displayDate = new Date(
            date + "T00:00:00"
        ).toLocaleDateString("en-IN");

        details.textContent = `${category} • ${displayDate}`;


        info.append(title, details);


        const right = document.createElement("div");

        right.className = "transaction-right";


        const price = document.createElement("p");

        price.className = `transaction-amount ${
            isIncome ? "income-text" : "expense-text"
        }`;

        price.textContent =
            `${isIncome ? "+" : "-"} ${formatCurrency(amount)}`;


        const deleteButton =
            document.createElement("button");

        deleteButton.className = "delete-btn";

        deleteButton.textContent = "Delete";

        deleteButton.setAttribute(
            "aria-label",
            `Delete ${description}`
        );


        deleteButton.addEventListener("click", () => {

            deleteTransaction(id);

        });


        right.append(price, deleteButton);

        transactionElement.append(info, right);

        transactionList.appendChild(transactionElement);

    });

};


// 10. DELETE TRANSACTION

const deleteTransaction = (id) => {

    transactions = transactions.filter(
        (item) => item.id !== id
    );

    saveTransactions();

    updateDashboard();

};


// 11. SEARCH TRANSACTIONS

searchInput.addEventListener("input", () => {

    displayTransactions();

});


// 12. FILTER TRANSACTIONS

filterType.addEventListener("change", () => {

    displayTransactions();

});


// 13. DARK MODE

const applyTheme = (isDark) => {

    document.body.classList.toggle("dark-mode", isDark);

    themeToggle.textContent = isDark ? "☀️" : "🌙";

};

themeToggle.addEventListener("click", () => {

    const isDark =
        !document.body.classList.contains("dark-mode");

    applyTheme(isDark);

    localStorage.setItem("darkMode", isDark);

});


// 14. LOAD SAVED THEME

applyTheme(localStorage.getItem("darkMode") === "true");


// 15. INITIAL DASHBOARD

updateDashboard();
