import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";

import {
    Wallet,
    TrendingUp,
    TrendingDown,
    ArrowLeftRight,
    Plus,
    LoaderCircle,
    Receipt
} from "lucide-react";

import {
    PieChart,
    Pie,
    Cell,
    Tooltip,
    Legend,
    ResponsiveContainer
} from "recharts";

import { apiRoutes } from "../services/Routes";

const Dashboard = () => {
    const navigate = useNavigate();

    const [transactions, setTransactions] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    // Fetch Transactions From Backend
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

                if (Array.isArray(response.data)) {
                    setTransactions(response.data);
                } else if (Array.isArray(response.data?.transactions)) {
                    setTransactions(response.data.transactions);
                } else {
                    setError("Unexpected transaction response.");
                }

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

    // Calculate Total Income
    const totalIncome = transactions
        .filter(item => item.type === "income")
        .reduce((total, item) => total + Number(item.amount), 0);

    // Calculate Total Expense
    const totalExpense = transactions
        .filter(item => item.type === "expense")
        .reduce((total, item) => total + Number(item.amount), 0);

    // Calculate Total Balance
    const totalBalance = totalIncome - totalExpense;

    // Currency Formatter
    const formatMoney = (amount) => {
        return `৳${Number(amount).toLocaleString("en-BD", {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2
        })}`;
    };

    // Summary Cards Data
    const summaryCards = [
        {
            title: "Total Balance",
            value: formatMoney(totalBalance),
            icon: Wallet,
            color: "text-blue-400",
            bg: "bg-blue-500/10"
        },
        {
            title: "Total Income",
            value: formatMoney(totalIncome),
            icon: TrendingUp,
            color: "text-emerald-400",
            bg: "bg-emerald-500/10"
        },
        {
            title: "Total Expense",
            value: formatMoney(totalExpense),
            icon: TrendingDown,
            color: "text-red-400",
            bg: "bg-red-500/10"
        },
        {
            title: "Total Transactions",
            value: transactions.length,
            icon: ArrowLeftRight,
            color: "text-purple-400",
            bg: "bg-purple-500/10"
        }
    ];

    // Pie Chart Data
    const chartData = [
        {
            name: "Income",
            value: totalIncome,
            color: "#10b981"
        },
        {
            name: "Expense",
            value: totalExpense,
            color: "#f87171"
        }
    ].filter(item => item.value > 0);

    // Recent Transactions
    const recentTransactions = [...transactions]
        .sort((a, b) =>
            new Date(b.date) - new Date(a.date) || b.id - a.id
        )
        .slice(0, 5);

    // Loading State
    if (loading) {
        return (
            <div className="min-h-[70vh] flex flex-col items-center justify-center gap-4">

                <LoaderCircle
                    size={40}
                    className="text-emerald-400 animate-spin"
                />

                <p className="text-slate-400">
                    Loading Dashboard...
                </p>

            </div>
        );
    }

    // Error State
    if (error) {
        return (
            <div className="bg-red-500/10 border border-red-500/30 text-red-400 p-4 rounded-xl">
                {error}
            </div>
        );
    }

    return (
        <div className="space-y-6">

            {/* Dashboard Heading */}
            <div className="flex flex-wrap items-center justify-between gap-4">

                <div>
                    <h1 className="text-3xl font-bold text-white">
                        Financial Overview
                    </h1>

                    <p className="text-slate-400 mt-1">
                        Track and manage your personal finances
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

            {/* Summary Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">

                {summaryCards.map((card) => (

                    <div
                        key={card.title}
                        className="bg-slate-900 border border-slate-800 rounded-2xl p-5 hover:border-slate-600 transition"
                    >

                        <div className="flex items-center justify-between mb-5">

                            <p className="text-slate-400 text-sm">
                                {card.title}
                            </p>

                            <div className={`${card.bg} p-3 rounded-xl`}>

                                <card.icon
                                    size={24}
                                    className={card.color}
                                />

                            </div>

                        </div>

                        <h2 className={`text-2xl font-bold break-words ${card.color}`}>
                            {card.value}
                        </h2>

                    </div>

                ))}

            </div>

            {/* Chart Section */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">

                <h2 className="text-xl font-semibold text-white mb-2">
                    Income vs Expense
                </h2>

                <p className="text-slate-400 text-sm mb-5">
                    Your financial distribution
                </p>

                {chartData.length === 0 ? (

                    <div className="h-72 flex flex-col items-center justify-center gap-3">

                        <Receipt
                            size={50}
                            className="text-slate-600"
                        />

                        <p className="text-slate-500">
                            No transaction data available
                        </p>

                    </div>

                ) : (

                    <ResponsiveContainer width="100%" height={300}>

                        <PieChart>

                            <Pie
                                data={chartData}
                                dataKey="value"
                                nameKey="name"
                                cx="50%"
                                cy="50%"
                                innerRadius={75}
                                outerRadius={110}
                                paddingAngle={4}
                                stroke="none"
                            >

                                {chartData.map((entry) => (

                                    <Cell
                                        key={entry.name}
                                        fill={entry.color}
                                    />

                                ))}

                            </Pie>

                            <Tooltip
                                formatter={(value) => formatMoney(value)}
                                contentStyle={{
                                    backgroundColor: "#1e293b",
                                    border: "1px solid #334155",
                                    borderRadius: "10px"
                                }}
                                itemStyle={{
                                    color: "#ffffff"
                                }}
                            />

                            <Legend />

                        </PieChart>

                    </ResponsiveContainer>

                )}

            </div>

            {/* Recent Transactions */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">

                <div className="flex items-center justify-between mb-6">

                    <div>
                        <h2 className="text-xl font-semibold text-white">
                            Recent Transactions
                        </h2>

                        <p className="text-slate-400 text-sm mt-1">
                            Your latest financial activities
                        </p>
                    </div>

                    <Link
                        to="/transactions"
                        className="text-emerald-400 hover:underline text-sm"
                    >
                        View All
                    </Link>

                </div>

                {recentTransactions.length === 0 ? (

                    <div className="flex flex-col items-center justify-center py-12 gap-4">

                        <Receipt
                            size={50}
                            className="text-slate-600"
                        />

                        <p className="text-slate-400">
                            No transactions found
                        </p>

                        <Link
                            to="/add-transaction"
                            className="bg-emerald-500 hover:bg-emerald-600 text-white px-4 py-2 rounded-lg transition"
                        >
                            Add Your First Transaction
                        </Link>

                    </div>

                ) : (

                    <div className="overflow-x-auto">

                        <table className="w-full text-left whitespace-nowrap">

                            {/* Table Heading */}
                            <thead>

                                <tr className="border-b border-slate-800 text-slate-400 text-sm">

                                    <th className="py-4 px-3">
                                        Title
                                    </th>

                                    <th className="py-4 px-3">
                                        Category
                                    </th>

                                    <th className="py-4 px-3">
                                        Type
                                    </th>

                                    <th className="py-4 px-3">
                                        Date
                                    </th>

                                    <th className="py-4 px-3">
                                        Amount
                                    </th>

                                </tr>

                            </thead>

                            {/* Table Body */}
                            <tbody>

                                {recentTransactions.map((item) => {

                                    const isIncome = item.type === "income";

                                    return (

                                        <tr
                                            key={item.id}
                                            className="border-b border-slate-800 hover:bg-slate-800/50 transition"
                                        >

                                            {/* Title */}
                                            <td className="py-4 px-3 text-white font-medium">
                                                {item.title}
                                            </td>

                                            {/* Category */}
                                            <td className="py-4 px-3 text-slate-400">
                                                {item.category}
                                            </td>

                                            {/* Transaction Type */}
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

                                            {/* Date */}
                                            <td className="py-4 px-3 text-slate-400">
                                                {item.date}
                                            </td>

                                            {/* Amount */}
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

export default Dashboard;