import { useEffect, useState } from "react";
import {
    Link,
    useNavigate,
    useParams
} from "react-router-dom";

import axios from "axios";

import {
    ArrowLeft,
    TrendingUp,
    TrendingDown,
    Save,
    LoaderCircle
} from "lucide-react";

import { apiRoutes } from "../services/Routes";

const EditTransaction = () => {

    const { id } = useParams();
    const navigate = useNavigate();

    const [formData, setFormData] = useState({
        title: "",
        amount: "",
        type: "income",
        category: "",
        date: ""
    });

    const [loading, setLoading] = useState(true);
    const [updating, setUpdating] = useState(false);
    const [error, setError] = useState("");
    const [fetchFailed, setFetchFailed] = useState(false);

    // Categories
    const incomeCategories = [
        "Salary",
        "Business",
        "Freelancing",
        "Investment",
        "Gift",
        "Other"
    ];

    const expenseCategories = [
        "Food",
        "Transport",
        "Shopping",
        "Education",
        "Health",
        "Housing",
        "Bills",
        "Entertainment",
        "Other"
    ];

    const categories = [
        ...new Set([
            ...(formData.type === "income"
                ? incomeCategories
                : expenseCategories),
            ...(formData.category ? [formData.category] : [])
        ])
    ];

    // Fetch Single Transaction
    useEffect(() => {

        const fetchTransaction = async () => {

            setLoading(true);
            setError("");
            setFetchFailed(false);

            try {

                const token =
                    localStorage.getItem("access_token");

                const response = await axios.get(
                    apiRoutes.getTransaction(id),
                    {
                        headers: {
                            Authorization: `Bearer ${token}`
                        }
                    }
                );

                const data = response.data;

                setFormData({
                    title: data.title,
                    amount: data.amount,
                    type: data.type,
                    category: data.category,
                    date: data.date
                });

            } catch (err) {

                setFetchFailed(true);

                if (err.response?.status === 401) {

                    localStorage.removeItem("access_token");
                    localStorage.removeItem("username");

                    navigate("/login", { replace: true });

                } else if (err.response?.status === 404) {

                    setError("Transaction not found.");

                } else {

                    setError("Failed to load transaction.");

                }

            } finally {

                setLoading(false);

            }
        };

        fetchTransaction();

    }, [id, navigate]);

    // Input Change Handler
    const handleChange = (e) => {

        const { name, value } = e.target;

        setFormData(prev => ({
            ...prev,
            [name]: value
        }));
    };

    // Transaction Type Handler
    const handleTypeChange = (type) => {

        setFormData(prev => ({
            ...prev,
            type: type,
            category: ""
        }));
    };

    // Update Transaction API
    const handleUpdate = async (e) => {

        e.preventDefault();

        setError("");

        if (!formData.title.trim()) {
            setError("Transaction title is required.");
            return;
        }

        if (
            !Number.isFinite(Number(formData.amount)) ||
            Number(formData.amount) <= 0
        ) {
            setError("Amount must be greater than zero.");
            return;
        }

        setUpdating(true);

        try {

            const token =
                localStorage.getItem("access_token");

            await axios.put(
                apiRoutes.updateTransaction(id),
                {
                    title: formData.title.trim(),
                    amount: Number(formData.amount),
                    type: formData.type,
                    category: formData.category,
                    date: formData.date
                },
                {
                    headers: {
                        Authorization: `Bearer ${token}`,
                        "Content-Type": "application/json"
                    }
                }
            );

            alert("Transaction updated successfully!");

            navigate("/transactions");

        } catch (err) {

            const detail = err.response?.data?.detail;

            if (err.response?.status === 401) {

                localStorage.removeItem("access_token");
                localStorage.removeItem("username");

                navigate("/login", { replace: true });

            } else if (typeof detail === "string") {

                setError(detail);

            } else if (Array.isArray(detail)) {

                setError(
                    detail.map(item => item.msg).join(", ")
                );

            } else {

                setError("Failed to update transaction.");

            }

        } finally {

            setUpdating(false);

        }
    };

    const inputClass =
        "w-full bg-slate-800 border border-slate-700 " +
        "rounded-xl p-3 text-white outline-none " +
        "focus:border-emerald-500 transition";

    // Loading State
    if (loading) {
        return (
            <div className="min-h-[70vh] flex flex-col items-center justify-center gap-4">

                <LoaderCircle
                    size={40}
                    className="text-emerald-400 animate-spin"
                />

                <p className="text-slate-400">
                    Loading Transaction...
                </p>

            </div>
        );
    }

    // Fetch Error
    if (fetchFailed) {
        return (
            <div className="space-y-4">

                <div className="bg-red-500/10 border border-red-500/30 text-red-400 p-4 rounded-xl">
                    {error}
                </div>

                <Link
                    to="/transactions"
                    className="text-emerald-400 hover:underline"
                >
                    Back to Transactions
                </Link>

            </div>
        );
    }

    return (
        <div className="max-w-2xl mx-auto space-y-6">

            {/* Page Heading */}
            <div className="flex items-center gap-4">

                <Link
                    to="/transactions"
                    className="bg-slate-800 hover:bg-slate-700 p-3 rounded-xl transition"
                    aria-label="Back to transactions"
                >
                    <ArrowLeft size={22} />
                </Link>

                <div>

                    <h1 className="text-3xl font-bold text-white">
                        Edit Transaction
                    </h1>

                    <p className="text-slate-400 mt-1">
                        Update your transaction details
                    </p>

                </div>

            </div>

            {/* Edit Form */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 md:p-8">

                <form
                    onSubmit={handleUpdate}
                    className="space-y-6"
                >

                    {/* Transaction Type */}
                    <div>

                        <label className="text-slate-300 text-sm font-medium">
                            Transaction Type
                        </label>

                        <div className="grid grid-cols-2 gap-4 mt-3">

                            <button
                                type="button"
                                onClick={() => handleTypeChange("income")}
                                className={`flex flex-col items-center gap-2 p-5 rounded-xl border cursor-pointer transition ${
                                    formData.type === "income"
                                        ? "bg-emerald-500/10 border-emerald-500 text-emerald-400"
                                        : "bg-slate-800 border-slate-700 text-slate-400"
                                }`}
                            >

                                <TrendingUp size={30} />

                                <span className="font-semibold">
                                    Income
                                </span>

                            </button>

                            <button
                                type="button"
                                onClick={() => handleTypeChange("expense")}
                                className={`flex flex-col items-center gap-2 p-5 rounded-xl border cursor-pointer transition ${
                                    formData.type === "expense"
                                        ? "bg-red-500/10 border-red-500 text-red-400"
                                        : "bg-slate-800 border-slate-700 text-slate-400"
                                }`}
                            >

                                <TrendingDown size={30} />

                                <span className="font-semibold">
                                    Expense
                                </span>

                            </button>

                        </div>

                    </div>

                    {/* Title */}
                    <div>

                        <label
                            htmlFor="title"
                            className="block text-slate-300 text-sm mb-2"
                        >
                            Transaction Title
                        </label>

                        <input
                            id="title"
                            type="text"
                            name="title"
                            value={formData.title}
                            onChange={handleChange}
                            className={inputClass}
                            required
                        />

                    </div>

                    {/* Amount */}
                    <div>

                        <label
                            htmlFor="amount"
                            className="block text-slate-300 text-sm mb-2"
                        >
                            Amount (৳)
                        </label>

                        <input
                            id="amount"
                            type="number"
                            name="amount"
                            min="0.01"
                            step="0.01"
                            value={formData.amount}
                            onChange={handleChange}
                            className={inputClass}
                            required
                        />

                    </div>

                    {/* Category */}
                    <div>

                        <label
                            htmlFor="category"
                            className="block text-slate-300 text-sm mb-2"
                        >
                            Category
                        </label>

                        <select
                            id="category"
                            name="category"
                            value={formData.category}
                            onChange={handleChange}
                            className={inputClass}
                            required
                        >

                            <option value="">
                                Select Category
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

                    {/* Date */}
                    <div>

                        <label
                            htmlFor="date"
                            className="block text-slate-300 text-sm mb-2"
                        >
                            Date
                        </label>

                        <input
                            id="date"
                            type="date"
                            name="date"
                            value={formData.date}
                            onChange={handleChange}
                            className={`${inputClass} scheme-dark`}
                            required
                        />

                    </div>

                    {/* Error Message */}
                    {error && (

                        <div
                            role="alert"
                            className="bg-red-500/10 border border-red-500/30 text-red-400 p-3 rounded-xl text-sm"
                        >
                            {error}
                        </div>

                    )}

                    {/* Update Button */}
                    <button
                        type="submit"
                        disabled={updating}
                        className="w-full flex items-center justify-center gap-2 bg-emerald-500 hover:bg-emerald-600 text-white font-semibold py-3 rounded-xl cursor-pointer transition disabled:opacity-50 disabled:cursor-not-allowed"
                    >

                        {updating ? (

                            <>
                                <LoaderCircle
                                    size={20}
                                    className="animate-spin"
                                />

                                Updating Transaction...
                            </>

                        ) : (

                            <>
                                <Save size={20} />

                                Update Transaction
                            </>

                        )}

                    </button>

                    {/* Cancel Button */}
                    <Link
                        to="/transactions"
                        className="block text-center w-full border border-slate-700 hover:bg-slate-800 text-slate-400 py-3 rounded-xl transition"
                    >
                        Cancel
                    </Link>

                </form>

            </div>

        </div>
    );
};

export default EditTransaction;