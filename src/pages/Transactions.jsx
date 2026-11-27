import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";

import {
    Plus,
    Search,
    Pencil,
    Trash2,
    Receipt,
    LoaderCircle,
    Filter,
    RotateCcw
} from "lucide-react";

import { apiRoutes } from "../services/Routes";

const emptyFilters = {
    type: "",
    category: "",
    minimum_amount: "",
    maximum_amount: ""
};

const Transactions = () => {
    const navigate = useNavigate();

    const [transactions, setTransactions] = useState([]);
    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filtering, setFiltering] = useState(false);
    const [error, setError] = useState("");
    const [search, setSearch] = useState("");
    const [deletingId, setDeletingId] = useState(null);
    const [filters, setFilters] = useState({ ...emptyFilters });

    // Authentication Header
    const getHeaders = () => ({
        Authorization: `Bearer ${localStorage.getItem("access_token")}`
    });

    // Handle API Error
    const handleError = (err, message) => {
        if (err.response?.status === 401) {
            localStorage.removeItem("access_token");
            localStorage.removeItem("username");

            navigate("/login", { replace: true });
            return;
        }

        const detail = err.response?.data?.detail;

        if (typeof detail === "string") {
            setError(detail);
        } else if (Array.isArray(detail)) {
            setError(detail.map(item => item.msg).join(", "));
        } else {
            setError(message);
        }
    };

    // Fetch All Transactions
    useEffect(() => {
        const fetchTransactions = async () => {
            try {
                const token = localStorage.getItem("access_token");

                const response = await axios.get(
                    apiRoutes.getTransactions,
                    {
                        headers: {
                            Authorization: `Bearer ${token}`
                        }
                    }
                );

                const data = response.data;

                setTransactions(data);

                // Get Unique Categories
                setCategories(
                    [...new Set(data.map(item => item.category))].sort()
                );

            } catch (err) {
                if (err.response?.status === 401) {
                    localStorage.removeItem("access_token");
                    localStorage.removeItem("username");

                    navigate("/login", { replace: true });
                } else {
                    setError("Failed to load transactions.");
                }

            } finally {
                setLoading(false);
            }
        };

        fetchTransactions();

    }, [navigate]);

    // Filter Input Change
    const handleFilterChange = (e) => {
        const { name, value } = e.target;

        setFilters(prev => ({
            ...prev,
            [name]: value
        }));
    };

    // Apply Backend Filters
    const handleApplyFilters = async (e) => {
        e.preventDefault();

        setError("");

        const min = filters.minimum_amount;
        const max = filters.maximum_amount;

        // Amount Validation
        if (
            (min !== "" && Number(min) < 0) ||
            (max !== "" && Number(max) < 0)
        ) {
            setError("Amount cannot be negative.");
            return;
        }

        if (
            min !== "" &&
            max !== "" &&
            Number(min) > Number(max)
        ) {
            setError(
                "Minimum amount cannot be greater than maximum amount."
            );
            return;
        }

        setFiltering(true);

        try {
            const params = {};

            // Only Send Non-Empty Filters
            if (filters.type) {
                params.type = filters.type;
            }

            if (filters.category) {
                params.category = filters.category;
            }

            if (filters.minimum_amount !== "") {
                params.minimum_amount =
                    Number(filters.minimum_amount);
            }

            if (filters.maximum_amount !== "") {
                params.maximum_amount =
                    Number(filters.maximum_amount);
            }

            const response = await axios.get(
                apiRoutes.filterTransactions,
                {
                    headers: getHeaders(),
                    params: params
                }
            );

            setTransactions(response.data);

        } catch (err) {
            handleError(err, "Failed to filter transactions.");

        } finally {
            setFiltering(false);
        }
    };

    // Reset Filters
    const handleReset = async () => {
        setFilters({ ...emptyFilters });
        setSearch("");
        setError("");
        setFiltering(true);

        try {
            const response = await axios.get(
                apiRoutes.getTransactions,
                {
                    headers: getHeaders()
                }
            );

            setTransactions(response.data);

            setCategories(
                [...new Set(
                    response.data.map(item => item.category)
                )].sort()
            );

        } catch (err) {
            handleError(err, "Failed to reset filters.");

        } finally {
            setFiltering(false);
        }
    };

    // Delete Transaction
    const handleDelete = async (id) => {
        const confirmed = window.confirm(
            "Are you sure you want to delete this transaction?"
        );

        if (!confirmed) return;

        setDeletingId(id);
        setError("");

        try {
            await axios.delete(
                apiRoutes.deleteTransaction(id),
                {
                    headers: getHeaders()
                }
            );

            setTransactions(prev =>
                prev.filter(item => item.id !== id)
            );

        } catch (err) {
            handleError(err, "Failed to delete transaction.");

        } finally {
            setDeletingId(null);
        }
    };

    // Frontend Search and Sorting
    const filteredTransactions = transactions
        .filter(item => {
            const searchText = search.trim().toLowerCase();

            return (
                item.title.toLowerCase().includes(searchText) ||
                item.category.toLowerCase().includes(searchText)
            );
        })
        .sort((a, b) =>
            new Date(b.date) - new Date(a.date) ||
            b.id - a.id
        );

    // Currency Formatter
    const formatMoney = (amount) =>
        `৳${Number(amount).toLocaleString("en-BD", {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2
        })}`;

    const inputClass =
        "w-full bg-slate-800 border border-slate-700 " +
        "text-white p-3 rounded-xl outline-none " +
        "focus:border-emerald-500 transition";

    // Initial Loading
    if (loading) {
        return (
            <div className="min-h-[70vh] flex flex-col items-center justify-center gap-4">

                <LoaderCircle
                    size={40}
                    className="text-emerald-400 animate-spin"
                />

                <p className="text-slate-400">
                    Loading Transactions...
                </p>

            </div>
        );
    }

    return (
        <div className="space-y-6">

            {/* Page Heading */}
            <div className="flex flex-wrap items-center justify-between gap-4">

                <div>
                    <h1 className="text-3xl font-bold text-white">
                        All Transactions
                    </h1>

                    <p className="text-slate-400 mt-1">
                        View and manage your transactions
                    </p>
                </div>

                <Link
                    to="/add-transaction"
                    className="flex items-center gap-2 bg-emerald-500 hover:bg-emerald-600 text-white px-5 py-3 rounded-xl transition"
                >
                    <Plus size={20} />

                    Add Transaction
                </Link>

            </div>

            {/* Filter Section */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 md:p-6">

                <div className="flex items-center gap-3 mb-5">

                    <Filter
                        size={22}
                        className="text-emerald-400"
                    />

                    <h2 className="text-xl font-semibold text-white">
                        Filter Transactions
                    </h2>

                </div>

                {/* Search Input */}
                <div className="flex items-center gap-3 bg-slate-800 border border-slate-700 rounded-xl px-4 mb-5">

                    <Search
                        size={20}
                        className="text-slate-400"
                    />

                    <input
                        type="text"
                        placeholder="Search by title or category..."
                        value={search}
                        onChange={e => setSearch(e.target.value)}
                        className="w-full bg-transparent text-white py-3 outline-none"
                    />

                </div>

                {/* Backend Filter Form */}
                <form
                    onSubmit={handleApplyFilters}
                    className="space-y-5"
                >

                    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">

                        {/* Transaction Type */}
                        <div>
                            <label
                                htmlFor="type"
                                className="block text-slate-400 text-sm mb-2"
                            >
                                Transaction Type
                            </label>

                            <select
                                id="type"
                                name="type"
                                value={filters.type}
                                onChange={handleFilterChange}
                                className={inputClass}
                            >
                                <option value="">All Types</option>

                                <option value="income">
                                    Income
                                </option>

                                <option value="expense">
                                    Expense
                                </option>

                            </select>
                        </div>

                        {/* Category */}
                        <div>
                            <label
                                htmlFor="category"
                                className="block text-slate-400 text-sm mb-2"
                            >
                                Category
                            </label>

                            <select
                                id="category"
                                name="category"
                                value={filters.category}
                                onChange={handleFilterChange}
                                className={inputClass}
                            >

                                <option value="">
                                    All Categories
                                </option>

                                {categories.map(category => (
                                    <option
                                        key={category}
                                        value={category}
                                    >
                                        {category}
                                    </option>
                                ))}

                            </select>
                        </div>

                        {/* Minimum Amount */}
                        <div>
                            <label
                                htmlFor="minimum_amount"
                                className="block text-slate-400 text-sm mb-2"
                            >
                                Minimum Amount (৳)
                            </label>

                            <input
                                id="minimum_amount"
                                type="number"
                                name="minimum_amount"
                                placeholder="0.00"
                                min="0"
                                step="0.01"
                                value={filters.minimum_amount}
                                onChange={handleFilterChange}
                                className={inputClass}
                            />
                        </div>

                        {/* Maximum Amount */}
                        <div>
                            <label
                                htmlFor="maximum_amount"
                                className="block text-slate-400 text-sm mb-2"
                            >
                                Maximum Amount (৳)
                            </label>

                            <input
                                id="maximum_amount"
                                type="number"
                                name="maximum_amount"
                                placeholder="No maximum"
                                min="0"
                                step="0.01"
                                value={filters.maximum_amount}
                                onChange={handleFilterChange}
                                className={inputClass}
                            />
                        </div>

                    </div>

                    {/* Filter Buttons */}
                    <div className="flex flex-wrap gap-3">

                        <button
                            type="submit"
                            disabled={filtering || deletingId !== null}
                            className="flex items-center justify-center gap-2 bg-emerald-500 hover:bg-emerald-600 text-white px-5 py-3 rounded-xl cursor-pointer transition disabled:opacity-50"
                        >

                            {filtering ? (
                                <LoaderCircle
                                    size={18}
                                    className="animate-spin"
                                />
                            ) : (
                                <Filter size={18} />
                            )}

                            {filtering
                                ? "Loading..."
                                : "Apply Filters"}

                        </button>

                        <button
                            type="button"
                            onClick={handleReset}
                            disabled={filtering || deletingId !== null}
                            className="flex items-center justify-center gap-2 border border-slate-700 hover:bg-slate-800 text-slate-400 px-5 py-3 rounded-xl cursor-pointer transition disabled:opacity-50"
                        >

                            <RotateCcw size={18} />

                            Reset Filters

                        </button>

                    </div>

                </form>

            </div>

            {/* Error Message */}
            {error && (
                <div
                    role="alert"
                    className="bg-red-500/10 border border-red-500/30 text-red-400 p-4 rounded-xl"
                >
                    {error}
                </div>
            )}

            {/* Transactions Table */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5">

                <div className="mb-5">

                    <h2 className="text-xl font-semibold text-white">
                        Transaction History
                    </h2>

                    <p className="text-slate-400 text-sm mt-1">
                        Showing {filteredTransactions.length} of{" "}
                        {transactions.length} matching transactions
                    </p>

                </div>

                {filtering ? (

                    <div className="flex flex-col items-center justify-center py-16 gap-3">

                        <LoaderCircle
                            size={35}
                            className="text-emerald-400 animate-spin"
                        />

                        <p className="text-slate-400">
                            Loading transactions...
                        </p>

                    </div>

                ) : filteredTransactions.length === 0 ? (

                    <div className="flex flex-col items-center justify-center py-16 gap-4">

                        <Receipt
                            size={55}
                            className="text-slate-600"
                        />

                        <p className="text-slate-400">
                            No transactions found
                        </p>

                        <button
                            onClick={handleReset}
                            className="text-emerald-400 hover:underline cursor-pointer"
                        >
                            Clear Filters
                        </button>

                    </div>

                ) : (

                    <div className="overflow-x-auto">

                        <table className="w-full text-left whitespace-nowrap">

                            <thead>

                                <tr className="border-b border-slate-800 text-slate-400 text-sm">

                                    <th className="py-4 px-3">Title</th>

                                    <th className="py-4 px-3">Category</th>

                                    <th className="py-4 px-3">Type</th>

                                    <th className="py-4 px-3">Date</th>

                                    <th className="py-4 px-3">Amount</th>

                                    <th className="py-4 px-3">Actions</th>

                                </tr>

                            </thead>

                            <tbody>

                                {filteredTransactions.map(item => {

                                    const isIncome =
                                        item.type === "income";

                                    return (

                                        <tr
                                            key={item.id}
                                            className="border-b border-slate-800 hover:bg-slate-800/50 transition"
                                        >

                                            <td className="py-4 px-3 text-white font-medium">
                                                {item.title}
                                            </td>

                                            <td className="py-4 px-3 text-slate-400">
                                                {item.category}
                                            </td>

                                            <td className="py-4 px-3">

                                                <span
                                                    className={`px-3 py-1 rounded-full text-xs font-medium capitalize ${
                                                        isIncome
                                                            ? "bg-emerald-500/10 text-emerald-400"
                                                            : "bg-red-500/10 text-red-400"
                                                    }`}
                                                >
                                                    {item.type}
                                                </span>

                                            </td>

                                            <td className="py-4 px-3 text-slate-400">
                                                {item.date}
                                            </td>

                                            <td
                                                className={`py-4 px-3 font-semibold ${
                                                    isIncome
                                                        ? "text-emerald-400"
                                                        : "text-red-400"
                                                }`}
                                            >
                                                {isIncome ? "+" : "-"}

                                                {formatMoney(item.amount)}

                                            </td>

                                            {/* Edit and Delete */}
                                            <td className="py-4 px-3">

                                                <div className="flex items-center gap-3">

                                                    <Link
                                                        to={`/edit-transaction/${item.id}`}
                                                        className="bg-blue-500/10 hover:bg-blue-500/20 text-blue-400 p-2 rounded-lg transition"
                                                        title="Edit Transaction"
                                                        aria-label={`Edit ${item.title}`}
                                                    >

                                                        <Pencil size={18} />

                                                    </Link>

                                                    <button
                                                        onClick={() =>
                                                            handleDelete(item.id)
                                                        }
                                                        disabled={deletingId !== null || filtering}
                                                        className="bg-red-500/10 hover:bg-red-500/20 text-red-400 p-2 rounded-lg cursor-pointer transition disabled:opacity-50"
                                                        title="Delete Transaction"
                                                        aria-label={`Delete ${item.title}`}
                                                    >

                                                        {deletingId === item.id ? (

                                                            <LoaderCircle
                                                                size={18}
                                                                className="animate-spin"
                                                            />

                                                        ) : (

                                                            <Trash2 size={18} />

                                                        )}

                                                    </button>

                                                </div>

                                            </td>

                                        </tr>

                                    );
                                })}

                            </tbody>

                        </table>

                    </div>

                )}

            </div>

        </div>
    );
};

export default Transactions;