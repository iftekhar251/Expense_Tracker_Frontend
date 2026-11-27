import { useState } from "react";
import { NavLink, Outlet, useNavigate } from "react-router-dom";

import {
    Wallet,
    LayoutDashboard,
    ArrowLeftRight,
    CirclePlus,
    ChartPie,
    LogOut,
    Menu,
    X,
    UserCircle
} from "lucide-react";

const DashboardLayout = () => {
    const navigate = useNavigate();

    const [sidebarOpen, setSidebarOpen] = useState(false);

    const username = localStorage.getItem("username") || "User";

    const menuItems = [
        {
            name: "Dashboard",
            path: "/dashboard",
            icon: LayoutDashboard
        },
        {
            name: "Transactions",
            path: "/transactions",
            icon: ArrowLeftRight
        },
        {
            name: "Add Transaction",
            path: "/add-transaction",
            icon: CirclePlus
        },
        {
            name: "Analytics",
            path: "/analytics",
            icon: ChartPie
        }
    ];

    // Logout Function
    const handleLogout = () => {
        localStorage.removeItem("access_token");
        localStorage.removeItem("username");

        navigate("/login", { replace: true });
    };

    return (
        <div className="min-h-screen bg-slate-950 text-white">

            {/* Mobile Overlay */}
            {sidebarOpen && (
                <div
                    onClick={() => setSidebarOpen(false)}
                    className="fixed inset-0 bg-black/50 z-30 lg:hidden"
                />
            )}

            {/* Sidebar */}
            <aside
                className={`fixed top-0 left-0 h-screen w-64
                bg-slate-900 border-r border-slate-800
                z-40 flex flex-col transition-transform duration-300
                ${sidebarOpen ? "translate-x-0" : "-translate-x-full"}
                lg:translate-x-0`}
            >

                {/* Logo */}
                <div className="flex items-center justify-between p-6">

                    <div className="flex items-center gap-3">

                        <div className="bg-emerald-500/10 p-3 rounded-xl">
                            <Wallet
                                size={26}
                                className="text-emerald-400"
                            />
                        </div>

                        <div>
                            <h1 className="text-xl font-bold">
                                ExpenseFlow
                            </h1>

                            <p className="text-xs text-slate-400">
                                Expense Tracker
                            </p>
                        </div>

                    </div>

                    <button
                        onClick={() => setSidebarOpen(false)}
                        className="lg:hidden cursor-pointer"
                        aria-label="Close sidebar"
                    >
                        <X size={22} />
                    </button>

                </div>

                {/* Navigation */}
                <nav className="flex-1 px-4 mt-6 space-y-2">

                    <p className="text-xs text-slate-500 font-semibold px-3 mb-4">
                        MAIN MENU
                    </p>

                    {menuItems.map((item) => (
                        <NavLink
                            key={item.path}
                            to={item.path}
                            onClick={() => setSidebarOpen(false)}
                            className={({ isActive }) =>
                                `flex items-center gap-3 px-4 py-3
                                rounded-xl transition ${
                                    isActive
                                        ? "bg-emerald-500 text-white"
                                        : "text-slate-400 hover:bg-slate-800 hover:text-white"
                                }`
                            }
                        >
                            <item.icon size={21} />

                            <span className="text-sm font-medium">
                                {item.name}
                            </span>

                        </NavLink>
                    ))}

                </nav>

                {/* Logout */}
                <div className="p-4 border-t border-slate-800">

                    <button
                        onClick={handleLogout}
                        className="flex items-center gap-3 w-full
                        px-4 py-3 rounded-xl text-red-400
                        hover:bg-red-500/10 transition cursor-pointer"
                    >
                        <LogOut size={21} />

                        <span className="font-medium">
                            Logout
                        </span>
                    </button>

                </div>

            </aside>

            {/* Main Content */}
            <div className="lg:ml-64 min-h-screen">

                {/* Navbar */}
                <header className="sticky top-0 z-20
                bg-slate-900 border-b border-slate-800
                px-6 py-4 flex items-center justify-between">

                    <div className="flex items-center gap-4">

                        <button
                            onClick={() => setSidebarOpen(true)}
                            className="lg:hidden cursor-pointer"
                            aria-label="Open sidebar"
                        >
                            <Menu size={25} />
                        </button>

                        <div>
                            <h2 className="text-xl font-semibold">
                                Welcome, {username}
                            </h2>

                            <p className="text-sm text-slate-400">
                                Manage your personal finances
                            </p>
                        </div>

                    </div>

                    <div className="flex items-center gap-3">

                        <UserCircle
                            size={36}
                            className="text-emerald-400"
                        />

                        <div className="hidden sm:block">
                            <p className="text-sm font-medium">
                                {username}
                            </p>

                            <p className="text-xs text-slate-400">
                                Personal Account
                            </p>
                        </div>

                    </div>

                </header>

                {/* Dynamic Page Content */}
                <main className="p-4 md:p-6">
                    <Outlet />
                </main>

            </div>

        </div>
    );
};

export default DashboardLayout;