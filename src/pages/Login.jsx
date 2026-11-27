import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Wallet, User, Lock, Eye, EyeOff } from "lucide-react";
import axios from "axios";
import { apiRoutes } from "../services/Routes";

const Login = () => {
    const navigate = useNavigate();

    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);
    const [showPassword, setShowPassword] = useState(false);

    // Login API Integration
    const handleLogin = async (e) => {
        e.preventDefault();

        setLoading(true);
        setError("");

        try {
            const formData = new URLSearchParams();

            formData.append("username", username);
            formData.append("password", password);

            const response = await axios.post(
                apiRoutes.login,
                formData,
                {
                    headers: {
                        "Content-Type": "application/x-www-form-urlencoded"
                    }
                }
            );

            const token = response.data.access_token;

            if (!token) {
                setError("Access token not found");
                return;
            }

            // Store authentication information
            localStorage.setItem("access_token", token);
            localStorage.setItem("username", username);

            // Navigate to Dashboard
            navigate("/dashboard", { replace: true });

        } catch (err) {
            const detail = err.response?.data?.detail;

            if (typeof detail === "string") {
                setError(detail);
            } else if (Array.isArray(detail)) {
                setError(
                    detail.map(item => item.msg).join(", ")
                );
            } else if (!err.response) {
                setError("Unable to connect to the server.");
            } else {
                setError("Login failed. Please try again.");
            }

        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-slate-950 flex items-center justify-center p-4">

            <div className="bg-slate-900 w-full max-w-md p-8 rounded-2xl shadow-2xl border border-slate-800">

                {/* Logo */}
                <div className="flex justify-center mb-4">
                    <div className="bg-emerald-500/10 p-4 rounded-2xl">
                        <Wallet
                            size={36}
                            className="text-emerald-400"
                        />
                    </div>
                </div>

                {/* Heading */}
                <h1 className="text-3xl font-bold text-white text-center">
                    Welcome Back
                </h1>

                <p className="text-slate-400 text-center mt-2 mb-8">
                    Login to manage your finances
                </p>

                {/* Login Form */}
                <form
                    onSubmit={handleLogin}
                    className="space-y-5"
                >

                    {/* Username */}
                    <div>
                        <label
                            htmlFor="username"
                            className="text-slate-300 text-sm"
                        >
                            Username
                        </label>

                        <div className="flex items-center bg-slate-800 rounded-lg px-3 mt-2 border border-transparent focus-within:border-emerald-500">

                            <User
                                size={20}
                                className="text-slate-400"
                            />

                            <input
                                id="username"
                                type="text"
                                placeholder="Enter your username"
                                value={username}
                                onChange={(e) =>
                                    setUsername(e.target.value)
                                }
                                className="w-full bg-transparent text-white p-3 outline-none"
                                autoComplete="username"
                                required
                            />

                        </div>
                    </div>

                    {/* Password */}
                    <div>
                        <label
                            htmlFor="password"
                            className="text-slate-300 text-sm"
                        >
                            Password
                        </label>

                        <div className="flex items-center bg-slate-800 rounded-lg px-3 mt-2 border border-transparent focus-within:border-emerald-500">

                            <Lock
                                size={20}
                                className="text-slate-400"
                            />

                            <input
                                id="password"
                                type={showPassword ? "text" : "password"}
                                placeholder="Enter your password"
                                value={password}
                                onChange={(e) =>
                                    setPassword(e.target.value)
                                }
                                className="w-full bg-transparent text-white p-3 outline-none"
                                autoComplete="current-password"
                                required
                            />

                            <button
                                type="button"
                                onClick={() =>
                                    setShowPassword(!showPassword)
                                }
                                className="text-slate-400 hover:text-white cursor-pointer"
                                aria-label={showPassword ? "Hide password" : "Show password"}
                            >
                                {showPassword
                                    ? <EyeOff size={20} />
                                    : <Eye size={20} />
                                }
                            </button>

                        </div>
                    </div>

                    {/* Error Message */}
                    {error && (
                        <div
                            role="alert"
                            className="bg-red-500/10 border border-red-500/30 text-red-400 p-3 rounded-lg text-sm"
                        >
                            {error}
                        </div>
                    )}

                    {/* Login Button */}
                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full bg-emerald-500 hover:bg-emerald-600 text-white font-semibold py-3 rounded-lg cursor-pointer transition disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        {loading ? "Logging in..." : "Sign In"}
                    </button>

                </form>

                {/* Register Link */}
                <p className="text-slate-400 text-center mt-6">
                    Don't have an account?{" "}

                    <Link
                        to="/register"
                        className="text-emerald-400 font-semibold hover:underline"
                    >
                        Register
                    </Link>
                </p>

            </div>
        </div>
    );
};

export default Login;