let transactions = [];
let nextTransactionId = 1;
const STORAGE_KEY = "budgetTrackerTransactions";

// --- DOM Elements ---
const form = document.getElementById("transaction-form");
const amountInput = document.getElementById("amount-input");
const remarkInput = document.getElementById("remark-input");
// const categoryInput = document.getElementById('category-input');
const historyContainer = document.getElementById("transaction-history");
const balanceEl = document.getElementById("current-balance");
const incomeEl = document.getElementById("total-income");
const expensesEl = document.getElementById("total-expenses");

// --- Helper Function ---
const formatCurrency = (amount) => {
  const sign = amount >= 0 ? "+" : "-";
  const absAmount = Math.abs(amount).toFixed(2);
  return `${sign}$${absAmount}`;
};

// --- Local Storage Functions ---
function saveToLocalStorage() {
  // Save the transactions array to Local Storage, converting it to a JSON string
  localStorage.setItem(STORAGE_KEY, JSON.stringify(transactions));
}

function loadFromLocalStorage() {
  // Retrieve the data from Local Storage
  const storedTransactions = localStorage.getItem(STORAGE_KEY);

  if (storedTransactions) {
    // If data exists, parse the JSON string back into a JavaScript array
    transactions = JSON.parse(storedTransactions);

    // Find the highest existing ID and set nextTransactionId higher
    const maxId =
      transactions.length > 0 ? Math.max(...transactions.map((t) => t.id)) : 0;
    nextTransactionId = maxId + 1;
  } else {
    // If no data exists, start with an empty array
    transactions = [];
    nextTransactionId = 1;
  }
}

// --- Core Logic ---

function calculateTotals() {
  let totalIncome = 0;
  let totalExpenses = 0;

  transactions.forEach((t) => {
    if (t.amount > 0) {
      totalIncome += t.amount;
    } else {
      totalExpenses += Math.abs(t.amount);
    }
  });

  const currentBalance = totalIncome - totalExpenses;

  // Update UI
  balanceEl.textContent = `$${currentBalance.toFixed(2)}`;
  // Style the balance based on its value
  balanceEl.classList.toggle("text-red-500", currentBalance < 0);
  balanceEl.classList.toggle("text-green-300", currentBalance >= 0);

  incomeEl.textContent = `$${totalIncome.toFixed(2)}`;
  expensesEl.textContent = `$${totalExpenses.toFixed(2)}`;
}

function renderTransactions() {
  historyContainer.innerHTML = "";

  if (transactions.length === 0) {
    historyContainer.innerHTML =
      '<div class="text-center text-gray-400 p-4">No transactions yet.</div>';
    return;
  }

  // Render in reverse chronological order (newest first)
  transactions
    .slice()
    .reverse()
    .forEach((t) => {
      const isIncome = t.amount >= 0;
      const signClass = isIncome ? "border-green-500" : "border-red-500";
      const textColor = isIncome ? "text-green-600" : "text-red-600";
      // const categoryBg = isIncome ? 'bg-green-500' : 'bg-red-500';

      const transactionEl = document.createElement("div");
      transactionEl.className = `flex justify-between items-center bg-white p-3 rounded-xl shadow-md border-l-4 ${signClass}`;
      transactionEl.dataset.id = t.id;

      transactionEl.innerHTML = `
                    <div class="flex flex-col">
                        <span class="text-base font-medium text-gray-800">${
                          t.remark
                        }</span>
                    </div>
                    <div class="flex items-center space-x-3">
                        <span class="text-lg font-bold ${textColor}">
                            ${formatCurrency(t.amount)}
                        </span>
                        <button class="delete-btn text-white bg-red-500 hover:bg-red-600 rounded-full w-6 h-6 flex items-center justify-center text-sm font-bold shadow-md transition duration-150 ease-in-out" data-id="${
                          t.id
                        }">
                            &times;
                        </button>
                    </div>
                `;

      historyContainer.appendChild(transactionEl);
    });
}

function addTransaction(e) {
  e.preventDefault();

  const amount = parseFloat(amountInput.value);
  const remark = remarkInput.value.trim();
  // const category = categoryInput.value;

  if (isNaN(amount) || remark === "") {
    alert("Please enter a valid amount and remark.");
    return;
  }

  const newTransaction = {
    id: nextTransactionId++,
    amount,
    remark,
    // category
  };

  transactions.push(newTransaction); // Add to the end

  // Clear form inputs
  amountInput.value = "";
  remarkInput.value = "";
  // categoryInput.value = 'Salary'; // Reset category

  updateApp();
}

function deleteTransaction(id) {
  transactions = transactions.filter((t) => t.id !== id);
  updateApp();
}

function updateApp() {
  // 1. Recalculate totals and update display
  calculateTotals();
  // 2. Re-render the transaction list
  renderTransactions();
  // 3. Save the new state to Local Storage
  saveToLocalStorage();
}

// --- Initialization ---
function init() {
  loadFromLocalStorage(); // Load data on startup
  updateApp(); // Display the loaded data
}

// --- Event Listeners ---
form.addEventListener("submit", addTransaction);

// Delegation for deleting transactions
historyContainer.addEventListener("click", (e) => {
  if (e.target.classList.contains("delete-btn")) {
    // Parse the ID from the button's data attribute
    const id = parseInt(e.target.dataset.id);
    deleteTransaction(id);
  }
});

init();