import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Wallet, User, Mail, Lock, Eye, EyeOff } from "lucide-react";
import axios from "axios";
import { apiRoutes } from "../services/Routes";

const Register = () => {
    const navigate = useNavigate();

    const [username, setUsername] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    // Registration API
    const handleRegister = async (e) => {
        e.preventDefault();

        setLoading(true);
        setError("");

        try {
            await axios.post(apiRoutes.register, {
                username,
                email,
                password
            });

            alert("Registration Successful!");

            navigate("/login");

        } catch (err) {
            const detail = err.response?.data?.detail;

            if (typeof detail === "string") {
                setError(detail);
            } else if (Array.isArray(detail)) {
                setError(detail.map(item => item.msg).join(", "));
            } else {
                setError("Registration failed. Please try again.");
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
                        <Wallet size={36} className="text-emerald-400" />
                    </div>
                </div>

                <h1 className="text-3xl font-bold text-white text-center">
                    Create Account
                </h1>

                <p className="text-slate-400 text-center mt-2 mb-8">
                    Start managing your finances today
                </p>

                <form onSubmit={handleRegister} className="space-y-5">

                    {/* Username */}
                    <div>
                        <label htmlFor="username" className="text-slate-300 text-sm">
                            Username
                        </label>

                        <div className="flex items-center bg-slate-800 rounded-lg px-3 mt-2 border border-transparent focus-within:border-emerald-500">

                            <User size={20} className="text-slate-400" />

                            <input
                                id="username"
                                type="text"
                                placeholder="Enter your username"
                                value={username}
                                onChange={(e) => setUsername(e.target.value)}
                                className="w-full bg-transparent text-white p-3 outline-none"
                                autoComplete="username"
                                required
                            />

                        </div>
                    </div>

                    {/* Email */}
                    <div>
                        <label htmlFor="email" className="text-slate-300 text-sm">
                            Email Address
                        </label>

                        <div className="flex items-center bg-slate-800 rounded-lg px-3 mt-2 border border-transparent focus-within:border-emerald-500">

                            <Mail size={20} className="text-slate-400" />

                            <input
                                id="email"
                                type="email"
                                placeholder="Enter your email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                className="w-full bg-transparent text-white p-3 outline-none"
                                autoComplete="email"
                                required
                            />

                        </div>
                    </div>

                    {/* Password */}
                    <div>
                        <label htmlFor="password" className="text-slate-300 text-sm">
                            Password
                        </label>

                        <div className="flex items-center bg-slate-800 rounded-lg px-3 mt-2 border border-transparent focus-within:border-emerald-500">

                            <Lock size={20} className="text-slate-400" />

                            <input
                                id="password"
                                type={showPassword ? "text" : "password"}
                                placeholder="Create a password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                className="w-full bg-transparent text-white p-3 outline-none"
                                autoComplete="new-password"
                                required
                            />

                            <button
                                type="button"
                                onClick={() => setShowPassword(!showPassword)}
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
                        <div role="alert" className="bg-red-500/10 border border-red-500/30 text-red-400 p-3 rounded-lg text-sm">
                            {error}
                        </div>
                    )}

                    {/* Register Button */}
                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full bg-emerald-500 hover:bg-emerald-600 text-white font-semibold py-3 rounded-lg cursor-pointer transition disabled:opacity-50"
                    >
                        {loading ? "Creating Account..." : "Create Account"}
                    </button>

                </form>

                <p className="text-slate-400 text-center mt-6">
                    Already have an account?{" "}

                    <Link
                        to="/login"
                        className="text-emerald-400 font-semibold hover:underline"
                    >
                        Login
                    </Link>
                </p>

            </div>
        </div>
    );
};

export default Register;