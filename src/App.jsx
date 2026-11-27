import { Routes, Route, Navigate } from "react-router-dom";
import Login from "./pages/Login";

function App() {
    return (
        <Routes>
            <Route path="/" element={<Navigate to="/login" replace />} />

            <Route path="/login" element={<Login />} />

            <Route
                path="/dashboard"
                element={<h1>Login Successful! Welcome to Dashboard</h1>}
            />
        </Routes>
    );
}

export default App;