import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";

import {
    TrendingUp,
    TrendingDown,
    Wallet,
    Percent,
    LoaderCircle,
    ChartPie
} from "lucide-react";

import {
    BarChart,
    Bar,
    PieChart,
    Pie,
    Cell,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    Legend,
    ResponsiveContainer
} from "recharts";

import { apiRoutes } from "../services/Routes";

const Analytics = () => {
    const navigate = useNavigate();

    const [transactions, setTransactions] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [selectedMonth, setSelectedMonth] = useState("");

    const COLORS = [
        "#10b981",
        "#3b82f6",
        "#f59e0b",
        "#ef4444",
        "#8b5cf6",
        "#ec4899",
        "#06b6d4",
        "#f97316"
    ];

    // Fetch Transactions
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
                    setError("Failed to load analytics.");
                }
            } finally {
                setLoading(false);
            }
        };

        fetchTransactions();

    }, [navigate]);

    // Monthly Filter
    const filteredTransactions = transactions.filter(item =>
        !selectedMonth || item.date.startsWith(selectedMonth)
    );

    // Total Income
    const totalIncome = filteredTransactions
        .filter(item => item.type === "income")
        .reduce((total, item) => total + Number(item.amount), 0);

    // Total Expense
    const totalExpense = filteredTransactions
        .filter(item => item.type === "expense")
        .reduce((total, item) => total + Number(item.amount), 0);

    // Savings
    const savings = totalIncome - totalExpense;

    // Savings Rate
    const savingsRate = totalIncome > 0
        ? ((savings / totalIncome) * 100).toFixed(1) + "%"
        : "N/A";

    // Currency Format
    const formatMoney = (amount) =>
        `৳${Number(amount).toLocaleString("en-BD", {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2
        })}`;

    // Summary Cards
    const summaryCards = [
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
            title: "Net Savings",
            value: formatMoney(savings),
            icon: Wallet,
            color: "text-blue-400",
            bg: "bg-blue-500/10"
        },
        {
            title: "Savings Rate",
            value: savingsRate,
            icon: Percent,
            color: "text-purple-400",
            bg: "bg-purple-500/10"
        }
    ];

    // Monthly Income and Expense Data
    const monthlyMap = new Map();

    filteredTransactions.forEach(item => {
        const month = item.date.slice(0, 7);

        if (!monthlyMap.has(month)) {
            monthlyMap.set(month, {
                month,
                income: 0,
                expense: 0
            });
        }

        const record = monthlyMap.get(month);

        if (item.type === "income") {
            record.income += Number(item.amount);
        } else if (item.type === "expense") {
            record.expense += Number(item.amount);
        }
    });

    const monthlyData = Array.from(monthlyMap.values())
        .sort((a, b) => a.month.localeCompare(b.month))
        .map(item => ({
            ...item,
            name: new Date(`${item.month}-01T00:00:00`)
                .toLocaleDateString("en-US", {
                    month: "short",
                    year: "numeric"
                })
        }));

    // Category-wise Expense
    const categoryMap = new Map();

    filteredTransactions
        .filter(item => item.type === "expense")
        .forEach(item => {
            categoryMap.set(
                item.category,
                (categoryMap.get(item.category) || 0)
                    + Number(item.amount)
            );
        });

    const categoryData = Array.from(categoryMap.entries())
        .map(([name, value]) => ({
            name,
            value
        }))
        .sort((a, b) => b.value - a.value);

    // Highest Spending Category
    const highestCategory = categoryData[0];

    const tooltipStyle = {
        backgroundColor: "#1e293b",
        border: "1px solid #334155",
        borderRadius: "10px",
        color: "#ffffff"
    };

    // Loading State
    if (loading) {
        return (
            <div className="min-h-[70vh] flex flex-col items-center justify-center gap-4">

                <LoaderCircle
                    size={40}
                    className="text-emerald-400 animate-spin"
                />

                <p className="text-slate-400">
                    Loading Analytics...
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

            {/* Page Heading */}
            <div className="flex flex-wrap items-center justify-between gap-4">

                <div>
                    <h1 className="text-3xl font-bold text-white">
                        Financial Analytics
                    </h1>

                    <p className="text-slate-400 mt-1">
                        Understand your income and spending habits
                    </p>
                </div>

                {/* Month Filter */}
                <div className="flex items-center gap-3">

                    <input
                        type="month"
                        aria-label="Filter by month"
                        value={selectedMonth}
                        onChange={(e) =>
                            setSelectedMonth(e.target.value)
                        }
                        className="bg-slate-900 border border-slate-700 text-white p-3 rounded-xl outline-none scheme-dark"
                    />

                    <button
                        onClick={() => setSelectedMonth("")}
                        className="border border-slate-700 text-slate-400 hover:bg-slate-800 px-4 py-3 rounded-xl cursor-pointer"
                    >
                        Reset
                    </button>

                </div>

            </div>

            {/* Summary Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">

                {summaryCards.map(card => (

                    <div
                        key={card.title}
                        className="bg-slate-900 border border-slate-800 rounded-2xl p-5"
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

            {/* Charts */}
            <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">

                {/* Monthly Bar Chart */}
                <div className="min-w-0 bg-slate-900 border border-slate-800 rounded-2xl p-5">

                    <h2 className="text-xl font-semibold text-white">
                        Monthly Cash Flow
                    </h2>

                    <p className="text-slate-400 text-sm mt-1 mb-6">
                        Compare your monthly income and expenses
                    </p>

                    {monthlyData.length === 0 ? (

                        <div className="h-80 flex items-center justify-center text-slate-500">
                            No transaction data available
                        </div>

                    ) : (

                        <ResponsiveContainer width="100%" height={320}>

                            <BarChart data={monthlyData}>

                                <CartesianGrid
                                    strokeDasharray="3 3"
                                    stroke="#334155"
                                    vertical={false}
                                />

                                <XAxis
                                    dataKey="name"
                                    stroke="#94a3b8"
                                    fontSize={12}
                                />

                                <YAxis
                                    stroke="#94a3b8"
                                    fontSize={12}
                                />

                                <Tooltip
                                    formatter={value => formatMoney(value)}
                                    contentStyle={tooltipStyle}
                                    itemStyle={{ color: "#ffffff" }}
                                    cursor={{ fill: "#1e293b" }}
                                />

                                <Legend />

                                <Bar
                                    dataKey="income"
                                    name="Income"
                                    fill="#10b981"
                                    radius={[5, 5, 0, 0]}
                                />

                                <Bar
                                    dataKey="expense"
                                    name="Expense"
                                    fill="#f87171"
                                    radius={[5, 5, 0, 0]}
                                />

                            </BarChart>

                        </ResponsiveContainer>

                    )}

                </div>

                {/* Category Pie Chart */}
                <div className="min-w-0 bg-slate-900 border border-slate-800 rounded-2xl p-5">

                    <h2 className="text-xl font-semibold text-white">
                        Expense Breakdown
                    </h2>

                    <p className="text-slate-400 text-sm mt-1 mb-6">
                        Where your money goes
                    </p>

                    {categoryData.length === 0 ? (

                        <div className="h-80 flex flex-col items-center justify-center gap-3">

                            <ChartPie
                                size={45}
                                className="text-slate-600"
                            />

                            <p className="text-slate-500">
                                No expense data available
                            </p>

                        </div>

                    ) : (

                        <ResponsiveContainer width="100%" height={320}>

                            <PieChart>

                                <Pie
                                    data={categoryData}
                                    dataKey="value"
                                    nameKey="name"
                                    cx="50%"
                                    cy="45%"
                                    innerRadius={65}
                                    outerRadius={105}
                                    paddingAngle={3}
                                    stroke="none"
                                >

                                    {categoryData.map((entry, index) => (

                                        <Cell
                                            key={entry.name}
                                            fill={COLORS[index % COLORS.length]}
                                        />

                                    ))}

                                </Pie>

                                <Tooltip
                                    formatter={value => formatMoney(value)}
                                    contentStyle={tooltipStyle}
                                    itemStyle={{ color: "#ffffff" }}
                                />

                                <Legend />

                            </PieChart>

                        </ResponsiveContainer>

                    )}

                </div>

            </div>

            {/* Highest Spending Category */}
            {highestCategory && (

                <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">

                    <p className="text-slate-400 text-sm">
                        Highest Spending Category
                    </p>

                    <h2 className="text-2xl font-bold text-orange-400 mt-2">
                        {highestCategory.name}
                    </h2>

                    <p className="text-white text-xl font-semibold mt-2">
                        {formatMoney(highestCategory.value)}
                    </p>

                    <p className="text-slate-400 text-sm mt-2">
                        {(
                            highestCategory.value / totalExpense * 100
                        ).toFixed(1)}% of total expenses
                    </p>

                </div>

            )}

            {/* Category Details */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">

                <h2 className="text-xl font-semibold text-white mb-6">
                    Spending by Category
                </h2>

                {categoryData.length === 0 ? (

                    <p className="text-slate-500 text-center py-10">
                        No expenses found
                    </p>

                ) : (

                    <div className="space-y-6">

                        {categoryData.map((item, index) => {

                            const percentage =
                                item.value / totalExpense * 100;

                            return (

                                <div key={item.name}>

                                    <div className="flex items-center justify-between mb-3 gap-2">

                                        <div className="flex items-center gap-3">

                                            <div
                                                className="w-3 h-3 rounded-full"
                                                style={{
                                                    backgroundColor:
                                                        COLORS[index % COLORS.length]
                                                }}
                                            />

                                            <span className="text-white">
                                                {item.name}
                                            </span>

                                        </div>

                                        <div className="text-right">

                                            <p className="text-white font-medium">
                                                {formatMoney(item.value)}
                                            </p>

                                            <p className="text-slate-400 text-sm">
                                                {percentage.toFixed(1)}%
                                            </p>

                                        </div>

                                    </div>

                                    <div className="w-full bg-slate-800 h-3 rounded-full overflow-hidden">

                                        <div
                                            className="h-full rounded-full transition-all duration-500"
                                            style={{
                                                width: `${percentage}%`,
                                                backgroundColor:
                                                    COLORS[index % COLORS.length]
                                            }}
                                        />

                                    </div>

                                </div>

                            );
                        })}

                    </div>

                )}

            </div>

        </div>
    );
};

export default Analytics;