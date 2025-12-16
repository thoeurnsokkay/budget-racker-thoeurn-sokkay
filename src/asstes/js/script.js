const STORAGE_KEY = "budgetTrackerTransactions";

const createStorageManager = (key) => {
  return {
    save: (data) => localStorage.setItem(key, JSON.stringify(data)),
    load: () => JSON.parse(localStorage.getItem(key)) || [],
  };
};
const storage = createStorageManager(STORAGE_KEY);

let transactions = storage.load();
const getNextId = () => {
  if (transactions.length === 0) return 1;
  return Math.max(...transactions.map((t) => t.id)) + 1;
};

const form = document.getElementById("transaction-form");
const amountInput = document.getElementById("amount-input");
const remarkInput = document.getElementById("remark-input");
const historyContainer = document.getElementById("transaction-history");
const balanceEl = document.getElementById("current-balance");
const incomeEl = document.getElementById("total-income");
const expensesEl = document.getElementById("total-expenses");

const formatCurrency = (amount) => {
  const sign = amount >= 0 ? "+" : "-";
  return `${sign}$${Math.abs(amount).toFixed(2)}`;
};

const updateApp = () => {
  const totalIncome = transactions
    .filter((t) => t.amount > 0)
    .reduce((acc, t) => acc + t.amount, 0);

  const totalExpenses = transactions
    .filter((t) => t.amount < 0)
    .reduce((acc, t) => acc + Math.abs(t.amount), 0);

  const balance = totalIncome - totalExpenses;

  balanceEl.textContent = `$${balance.toFixed(2)}`;
  incomeEl.textContent = `$${totalIncome.toFixed(2)}`;
  expensesEl.textContent = `$${totalExpenses.toFixed(2)}`;

  renderTransactions();
  storage.save(transactions);
};

const renderTransactions = () => {
  historyContainer.innerHTML = "";
  const reversedTransactions = [...transactions].reverse();

  reversedTransactions.forEach((t) => {
    const isIncome = t.amount >= 0;
    const item = document.createElement("div");
    item.className = `flex justify-between items-center bg-white p-3 rounded-xl shadow-md border-l-4 ${
      isIncome ? "border-green-500" : "border-red-500"
    }`;

    item.innerHTML = `
      <div class="flex flex-col">
          <span class="text-base font-medium text-gray-800">${t.remark}</span>
      </div>
      <div class="flex items-center space-x-3">
          <span class="text-lg font-bold ${
            isIncome ? "text-green-600" : "text-red-600"
          }">
              ${formatCurrency(t.amount)}
          </span>
          <button class="delete-btn text-white bg-red-500 rounded-full w-6 h-6 flex items-center justify-center text-sm font-bold" 
                  data-id="${t.id}">
              &times;
          </button>
      </div>
    `;
    historyContainer.appendChild(item);
  });
};

const addTransaction = (e) => {
  e.preventDefault();

  const amount = parseFloat(amountInput.value);
  const remark = remarkInput.value.trim();

  if (isNaN(amount) || remark === "") {
    alert("Please enter a valid amount and remark.");
    return;
  }

  const newTransaction = { id: getNextId(), amount, remark };
  transactions = [...transactions, newTransaction];

  amountInput.value = "";
  remarkInput.value = "";
  updateApp();
};

const deleteTransaction = (id) => {
  transactions = transactions.filter((t) => t.id !== id);
  updateApp();
};

form.addEventListener("submit", addTransaction);

historyContainer.addEventListener("click", (e) => {
  if (e.target.classList.contains("delete-btn")) {
    deleteTransaction(parseInt(e.target.dataset.id));
  }
});
updateApp();
