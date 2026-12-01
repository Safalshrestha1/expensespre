import { useMemo, useState } from "react";
import { Link, useOutletContext } from 'react-router-dom'
import { Badge, Card } from '../components/ui'
import useApiCollection from '../hooks/useApiCollection'
import formatCurrency from '../utils/formatCurrency'
import {
  Search,
  Plus,
  ArrowDownLeft,
  ArrowUpRight,
  ArrowLeftRight,
  Download,
  Pencil,
  Trash2,
  X,
  Wallet,
  TrendingUp,
  TrendingDown,
  ShoppingBag,
  Utensils,
  Car,
  Home,
  HeartPulse,
  GraduationCap,
  CircleDollarSign,
  Briefcase,
  Filter,
} from "lucide-react";

import "./Transactions.css";

const categories = [
  "Food & Dining",
  "Transportation",
  "Shopping",
  "Bills & Utilities",
  "Healthcare",
  "Education",
  "Salary",
  "Freelance",
  "Other Income",
  "Other",
];

const categoryIcons = {
  "Food & Dining": Utensils,
  Transportation: Car,
  Shopping: ShoppingBag,
  "Bills & Utilities": Home,
  Healthcare: HeartPulse,
  Education: GraduationCap,
  Salary: Briefcase,
  Freelance: CircleDollarSign,
};

export default function Transactions() {
  const { preferences, preferencesError } = useOutletContext()
  const formatNPR = (amount) => formatCurrency(amount, preferences?.currency)
  const { items: transactions, loading, error, create, update, remove } = useApiCollection('/transactions/')
  const [search, setSearch] = useState("");
  const [activeTab, setActiveTab] = useState("All");
  const [categoryFilter, setCategoryFilter] = useState("All");
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState(null);

  const emptyForm = {
    title: "",
    category: "Food & Dining",
    date: new Date().toISOString().slice(0, 10),
    amount: "",
    type: "Expense",
    method: "Cash",
  };

  const [form, setForm] = useState(emptyForm);

  // Financial calculations
  const totalIncome = transactions
    .filter((t) => t.type === "Income")
    .reduce((sum, t) => sum + Number(t.amount), 0);

  const totalExpense = transactions
    .filter((t) => t.type === "Expense")
    .reduce((sum, t) => sum + Number(t.amount), 0);

  const balance = totalIncome - totalExpense;

  // Search and filters
  const filteredTransactions = useMemo(() => {
    return transactions.filter((t) => {
      const matchesSearch =
        t.title.toLowerCase().includes(search.toLowerCase()) ||
        t.category.toLowerCase().includes(search.toLowerCase());

      const matchesTab =
        activeTab === "All" || t.type === activeTab;

      const matchesCategory =
        categoryFilter === "All" ||
        t.category === categoryFilter;

      return matchesSearch && matchesTab && matchesCategory;
    });
  }, [transactions, search, activeTab, categoryFilter]);

  // Add transaction
  const openAddModal = () => {
    setEditingId(null);
    setForm({
      ...emptyForm,
      date: new Date().toISOString().slice(0, 10),
    });
    setShowModal(true);
  };

  // Edit transaction
  const openEditModal = (transaction) => {
    setEditingId(transaction.id);
    setForm({
      ...transaction,
      amount: String(transaction.amount),
    });
    setShowModal(true);
  };

  // Save transaction
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (
      !form.title.trim() ||
      !form.amount ||
      Number(form.amount) <= 0 ||
      !Number.isFinite(Number(form.amount))
    ) {
      return;
    }

    const transaction = {
      ...form,
      title: form.title.trim(),
      amount: Number(form.amount),
    };

    try {
      if (editingId !== null) {
        await update(editingId, transaction)
      } else {
        await create(transaction)
      }
    } catch {
      return
    }

    setShowModal(false);
    setEditingId(null);
    setForm(emptyForm);
  };

  // Delete transaction
  const deleteTransaction = async (id) => {
    if (
      window.confirm(
        "Are you sure you want to delete this transaction?"
      )
    ) {
      try {
        await remove(id)
      } catch {
        return
      }
    }
  };

  // Export CSV
  const handleExport = () => {
    const headers = [
      "Title",
      "Category",
      "Date",
      "Type",
      "Amount",
      "Method",
    ];

    const rows = filteredTransactions.map((t) => [
      t.title,
      t.category,
      t.date,
      t.type,
      t.amount,
      t.method,
    ]);

    const csv = [headers, ...rows]
      .map((row) =>
        row
          .map((value) =>
            `"${String(value).replace(/"/g, '""')}"`
          )
          .join(",")
      )
      .join("\n");

    const blob = new Blob([csv], {
      type: "text/csv;charset=utf-8;",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "expenseflow-transactions.csv";
    link.click();

    URL.revokeObjectURL(url);
  };

  return (
    <div className="transactions-page">

      {/* PAGE HEADER */}
      <div className="transactions-heading">
        <div>
          <h1>Transactions</h1>
          <p>
            Manage and track all your financial activities.
          </p>
        </div>

        {(error || preferencesError) && <p role="alert" className="mb-4 rounded-md bg-danger-soft p-3 text-small text-danger">{error || preferencesError}</p>}

        <button
          className="add-transaction-btn"
          onClick={openAddModal}
        >
          <Plus size={18} />
          Add Transaction
        </button>
      </div>

      {/* SUMMARY CARDS */}
      <div className="transaction-stats">

        <div className="transaction-stat-card">
          <div className="stat-top">
            <span>Total Income</span>
            <div className="stat-icon income-icon">
              <TrendingUp size={19} />
            </div>
          </div>

          <h2>{formatNPR(totalIncome)}</h2>

          <span className="stat-description positive">
            <ArrowDownLeft size={15} />
            Money received
          </span>
        </div>

        <div className="transaction-stat-card">
          <div className="stat-top">
            <span>Total Expenses</span>
            <div className="stat-icon expense-icon">
              <TrendingDown size={19} />
            </div>
          </div>

          <h2>{formatNPR(totalExpense)}</h2>

          <span className="stat-description negative">
            <ArrowUpRight size={15} />
            Money spent
          </span>
        </div>

        <div className="transaction-stat-card">
          <div className="stat-top">
            <span>Net Balance</span>
            <div className="stat-icon balance-icon">
              <Wallet size={19} />
            </div>
          </div>

          <h2>{formatNPR(balance)}</h2>

          <span className="stat-description positive">
            <ArrowLeftRight size={15} />
            Income minus expenses
          </span>
        </div>

        <div className="transaction-stat-card">
          <div className="stat-top">
            <span>Total Transactions</span>
            <div className="stat-icon count-icon">
              <ArrowLeftRight size={19} />
            </div>
          </div>

          <h2>{transactions.length}</h2>

          <span className="stat-description">
            All recorded activities
          </span>
        </div>

      </div>

      {/* TRANSACTION TABLE */}
      <div className="transaction-container">

        <div className="transaction-toolbar">
          <div>
            <h2>All Transactions</h2>
            <p>
              View and manage your transaction history.
            </p>
          </div>

          <button
            className="secondary-btn"
            onClick={handleExport}
          >
            <Download size={16} />
            Export
          </button>
        </div>

        {/* FILTERS */}
        <div className="transaction-filters">

          <div className="transaction-tabs">
            {["All", "Income", "Expense"].map((tab) => (
              <button
                key={tab}
                className={
                  activeTab === tab ? "active" : ""
                }
                onClick={() => setActiveTab(tab)}
              >
                {tab}
              </button>
            ))}
          </div>

          <div className="filter-controls">

            <div className="transaction-search">
              <Search size={17} />

              <input
                type="text"
                placeholder="Search transactions..."
                value={search}
                onChange={(e) =>
                  setSearch(e.target.value)
                }
              />
            </div>

            <div className="category-select">
              <Filter size={16} />

              <select
                value={categoryFilter}
                onChange={(e) =>
                  setCategoryFilter(e.target.value)
                }
              >
                <option value="All">
                  All Categories
                </option>

                {categories.map((category) => (
                  <option
                    key={category}
                    value={category}
                  >
                    {category}
                  </option>
                ))}
              </select>
            </div>

          </div>
        </div>

        {/* TABLE */}
        <div className="transaction-table-wrapper">
          <table className="transaction-table">

            <thead>
              <tr>
                <th>TRANSACTION</th>
                <th>CATEGORY</th>
                <th>DATE</th>
                <th>METHOD</th>
                <th>TYPE</th>
                <th>AMOUNT</th>
                <th>ACTION</th>
              </tr>
            </thead>

            <tbody>
              {loading && <tr><td colSpan="7" className="px-4 py-8 text-center text-muted">Loading transactions…</td></tr>}
              {!loading && filteredTransactions.map((t) => {
                const Icon =
                  categoryIcons[t.category] ||
                  CircleDollarSign;

                return (
                  <tr key={t.id}>

                    <td>
                      <div className="transaction-name">
                        <div
                          className={`transaction-icon ${t.type.toLowerCase()}`}
                        >
                          <Icon size={18} />
                        </div>

                        <span>{t.title}</span>
                      </div>
                    </td>

                    <td>
                      <span className="category-label">
                        {t.category}
                      </span>
                    </td>

                    <td className="date-cell">
                      {new Date(
                        t.date + "T00:00:00"
                      ).toLocaleDateString(preferences?.date_format || "en-GB", {
                        day: "2-digit",
                        month: "short",
                        year: "numeric",
                      })}
                    </td>

                    <td>{t.method}</td>

                    <td>
                      <span
                        className={`type-badge ${t.type.toLowerCase()}`}
                      >
                        {t.type}
                      </span>
                    </td>

                    <td
                      className={`amount-cell ${t.type.toLowerCase()}`}
                    >
                      {t.type === "Income" ? "+" : "-"}
                      {" "}{formatNPR(t.amount)}
                    </td>

                    <td>
                      <div className="table-actions">

                        <button
                          title="Edit"
                          onClick={() => openEditModal(t)}
                        >
                          <Pencil size={16} />
                        </button>

                        <button
                          title="Delete"
                          onClick={() =>
                            deleteTransaction(t.id)
                          }
                        >
                          <Trash2 size={16} />
                        </button>

                      </div>
                    </td>

                  </tr>
                );
              })}
            </tbody>

          </table>

          {!loading && filteredTransactions.length === 0 && (
            <div className="transaction-empty">
              <ArrowLeftRight size={30} />
              <h3>No transactions found</h3>
              <p>
                Try changing your search or add a new transaction.
              </p>
            </div>
          )}
        </div>

        <div className="transaction-footer">
          Showing {filteredTransactions.length} of{" "}
          {transactions.length} transactions
        </div>

      </div>

      {/* ADD / EDIT MODAL */}
      {showModal && (
        <div
          className="transaction-modal-overlay"
          onClick={() => setShowModal(false)}
        >
          <div
            className="transaction-modal"
            onClick={(e) => e.stopPropagation()}
          >

            <div className="modal-heading">
              <div>
                <h2>
                  {editingId
                    ? "Edit Transaction"
                    : "Add Transaction"}
                </h2>

                <p>
                  Enter your transaction details below.
                </p>
              </div>

              <button
                className="close-modal"
                onClick={() => setShowModal(false)}
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              {error && <p role="alert" className="mb-3 rounded-md bg-danger-soft p-3 text-small text-danger">{error}</p>}

              <label>Transaction Title</label>

              <input
                required
                placeholder="e.g. Grocery Shopping"
                value={form.title}
                onChange={(e) =>
                  setForm({
                    ...form,
                    title: e.target.value,
                  })
                }
              />

              <div className="form-row">

                <div>
                  <label>Amount ({preferences?.currency || 'NPR'})</label>

                  <input
                    required
                    type="number"
                    min="0.01"
                    step="0.01"
                    placeholder="Enter amount"
                    value={form.amount}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        amount: e.target.value,
                      })
                    }
                  />
                </div>

                <div>
                  <label>Type</label>

                  <select
                    value={form.type}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        type: e.target.value,
                      })
                    }
                  >
                    <option>Expense</option>
                    <option>Income</option>
                  </select>
                </div>

              </div>

              <div className="form-row">

                <div>
                  <label>Category</label>

                  <select
                    value={form.category}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        category: e.target.value,
                      })
                    }
                  >
                    {categories.map((category) => (
                      <option
                        key={category}
                        value={category}
                      >
                        {category}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label>Payment Method</label>

                  <select
                    value={form.method}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        method: e.target.value,
                      })
                    }
                  >
                    <option>Cash</option>
                    <option>eSewa</option>
                    <option>Khalti</option>
                    <option>Mobile Banking</option>
                    <option>Bank Transfer</option>
                    <option>Card</option>
                  </select>
                </div>

              </div>

              <label>Date</label>

              <input
                required
                type="date"
                value={form.date}
                onChange={(e) =>
                  setForm({
                    ...form,
                    date: e.target.value,
                  })
                }
              />

              <div className="modal-buttons">

                <button
                  type="button"
                  className="cancel-btn"
                  onClick={() => setShowModal(false)}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="save-btn"
                >
                  {editingId
                    ? "Save Changes"
                    : "Add Transaction"}
                </button>

              </div>

            </form>

          </div>
        </div>
      )}

    </div>
  );
}
