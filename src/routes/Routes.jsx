import { createBrowserRouter, Navigate } from "react-router-dom";

import Login from "../pages/Login";
import Register from "../pages/Register";
import PrivateRoutes from "./PrivateRoutes";
import DashboardLayout from "../Layout/DashboardLayout";
import Dashboard from "../pages/DashBoard";
import AddTransaction from "../pages/AddTransaction";
import Transactions from "../pages/Transactions";
import EditTransaction from "../pages/EditTransaction";
import Analytics from "../pages/Analytics";

const router = createBrowserRouter([
    {
        path: "/",
        element: <Navigate to="/login" replace />
    },
    {
        path: "/login",
        element: <Login />
    },
    {
        path: "/register",
        element: <Register />
    },
    {
        element: (
            <PrivateRoutes>
                <DashboardLayout />
            </PrivateRoutes>
        ),
        children: [
            {
                path: "/dashboard",
                element: <Dashboard/>
            },
            {
                path: "/transactions",
                element: <Transactions/>
            },
            {
                path: "/add-transaction",
                element: <AddTransaction/>
            },
            {
                path: "/edit-transaction/:id",
                element: <EditTransaction />
            },
            {
                path: "/analytics",
                element: <Analytics/>
            }
        ]
    }
]);

export default router;