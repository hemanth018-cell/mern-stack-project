import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import {
  Zap,
  Target,
  Users,
  BarChart3,
  Eye,
  EyeOff,
  ArrowRight,
} from "lucide-react";
import api from "../services/api";

function Login() {
  const navigate = useNavigate();

  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({
    email: "",
    password: "",
  });

  const handleChange = (e) => {
    setForm((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    if (!form.email.trim() || !form.password) {
      toast.error("Please enter both email and password");
      return;
    }

    try {
      setSubmitting(true);
      const res = await api.post("/auth/login", form);

      localStorage.setItem("token", res.data.token);
      if (res.data.user) {
        localStorage.setItem("user", JSON.stringify(res.data.user));
      }

      toast.success("Welcome back!");
      navigate("/dashboard");
    } catch (err) {
      toast.error(err.response?.data?.message || "Invalid login credentials");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-12 bg-[#09090B]">
      {/* Left Narrative Panel */}
      <section className="hidden lg:flex lg:col-span-7 flex-col justify-between p-12 border-r border-zinc-800 bg-[radial-gradient(ellipse_at_top_left,_rgba(99,102,241,0.14),_transparent_50%)]">
        <div className="max-w-xl">
          <div className="inline-flex items-center gap-2.5 text-[#FAFAFA] font-semibold">
            <span className="w-8 h-8 rounded-lg bg-[#6366F1]/15 border border-[#6366F1]/40 flex items-center justify-center text-[#6366F1]">
              <Zap className="w-4 h-4" />
            </span>
            <span>VentureMatch AI</span>
          </div>

          <h1 className="mt-10 text-4xl font-semibold tracking-tight text-[#FAFAFA] leading-tight">
            Intelligent Startup &amp; Investor Funding Matchmaking
          </h1>
          <p className="mt-4 text-base text-zinc-400 leading-relaxed">
            Connect multi-sector startups and founders with thesis-aligned
            investors using transparent AI compatibility scoring.
          </p>

          <div className="mt-10 space-y-3">
            <div className="flex items-start gap-3.5 p-4 rounded-xl bg-[#111114] border border-zinc-800">
              <span className="p-2 rounded-lg bg-zinc-900 border border-zinc-800 text-[#6366F1]">
                <Target className="w-4 h-4" />
              </span>
              <div>
                <div className="text-sm font-medium text-[#FAFAFA]">
                  Multi-Sector AI Scoring
                </div>
                <p className="text-xs text-zinc-400 mt-0.5">
                  Tag multiple sectors for startups and funds to compute
                  real-time compatibility overlap.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3.5 p-4 rounded-xl bg-[#111114] border border-zinc-800">
              <span className="p-2 rounded-lg bg-zinc-900 border border-zinc-800 text-[#10B981]">
                <Users className="w-4 h-4" />
              </span>
              <div>
                <div className="text-sm font-medium text-[#FAFAFA]">
                  Bidirectional Founder &amp; Investor Intelligence
                </div>
                <p className="text-xs text-zinc-400 mt-0.5">
                  Founders discover matched investors, and investors discover
                  top-scoring startups &amp; founders.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3.5 p-4 rounded-xl bg-[#111114] border border-zinc-800">
              <span className="p-2 rounded-lg bg-zinc-900 border border-zinc-800 text-zinc-300">
                <BarChart3 className="w-4 h-4" />
              </span>
              <div>
                <div className="text-sm font-medium text-[#FAFAFA]">
                  Transparent Score Breakdown
                </div>
                <p className="text-xs text-zinc-400 mt-0.5">
                  Inspect exact weights across Sector (45%), Funding (25%),
                  Stage (20%), and Location (10%).
                </p>
              </div>
            </div>
          </div>
        </div>

        <p className="text-xs text-zinc-500">
          AI-Powered Startup &amp; Innovation Funding Intelligence Platform
        </p>
      </section>

      {/* Right Auth Card */}
      <section className="lg:col-span-5 flex items-center justify-center p-6 sm:p-10">
        <div className="w-full max-w-md bg-[#111114] border border-zinc-800 rounded-xl p-8 shadow-2xl">
          <div className="lg:hidden flex items-center gap-2 mb-6 text-sm font-semibold text-[#FAFAFA]">
            <span className="w-7 h-7 rounded-lg bg-[#6366F1]/15 border border-[#6366F1]/40 flex items-center justify-center text-[#6366F1]">
              <Zap className="w-3.5 h-3.5" />
            </span>
            <span>VentureMatch AI</span>
          </div>

          <h2 className="text-2xl font-semibold tracking-tight text-[#FAFAFA]">
            Sign in
          </h2>
          <p className="text-sm text-zinc-400 mt-1 mb-6">
            Access your funding dashboard and AI match rankings.
          </p>

          <form onSubmit={handleLogin} className="space-y-4">
            <div className="space-y-1.5">
              <label
                htmlFor="login-email"
                className="block text-xs font-medium uppercase tracking-wider text-zinc-400"
              >
                Email Address
              </label>
              <input
                id="login-email"
                name="email"
                type="email"
                placeholder="founder@startup.com"
                value={form.email}
                onChange={handleChange}
                autoComplete="email"
                required
                className="w-full rounded-lg bg-[#09090B] border border-zinc-800 px-3.5 py-2.5 text-sm text-[#FAFAFA] placeholder:text-zinc-500 focus:outline-none focus:border-[#6366F1] transition-colors"
              />
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="login-password"
                className="block text-xs font-medium uppercase tracking-wider text-zinc-400"
              >
                Password
              </label>
              <div className="relative">
                <input
                  id="login-password"
                  type={showPassword ? "text" : "password"}
                  name="password"
                  placeholder="Enter your password"
                  value={form.password}
                  onChange={handleChange}
                  autoComplete="current-password"
                  required
                  className="w-full rounded-lg bg-[#09090B] border border-zinc-800 px-3.5 py-2.5 pr-10 text-sm text-[#FAFAFA] placeholder:text-zinc-500 focus:outline-none focus:border-[#6366F1] transition-colors"
                />
                <button
                  type="button"
                  aria-label="Toggle password visibility"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute inset-y-0 right-0 px-3 flex items-center text-zinc-400 hover:text-zinc-200 cursor-pointer"
                >
                  {showPassword ? (
                    <EyeOff className="w-4 h-4" />
                  ) : (
                    <Eye className="w-4 h-4" />
                  )}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full mt-2 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-[#6366F1] hover:bg-[#4F46E5] disabled:opacity-60 text-sm font-medium text-white transition-all duration-200 cursor-pointer"
            >
              <span>{submitting ? "Signing in..." : "Sign in"}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          <p className="mt-6 text-center text-xs text-zinc-400">
            New to VentureMatch AI?{" "}
            <Link
              to="/register"
              className="text-[#6366F1] hover:text-indigo-400 font-medium"
            >
              Create an account
            </Link>
          </p>
        </div>
      </section>
    </div>
  );
}

export default Login;
