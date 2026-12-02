import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import {
  Zap,
  Rocket,
  Briefcase,
  Eye,
  EyeOff,
  ArrowRight,
} from "lucide-react";
import api from "../services/api";

function Register() {
  const navigate = useNavigate();

  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    role: "startup",
  });

  const handleChange = (e) => {
    setForm((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.email.trim() || !form.password) {
      toast.error("Please fill out all fields");
      return;
    }

    try {
      setSubmitting(true);
      await api.post("/auth/register", form);

      toast.success("Account created! Please sign in.");
      navigate("/");
    } catch (err) {
      toast.error(err.response?.data?.message || "Registration failed");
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
            Raise Smarter or Back High-Potential Founders
          </h1>
          <p className="mt-4 text-base text-zinc-400 leading-relaxed">
            Create your account as a Startup Founder or Investor and unlock
            multi-sector AI compatibility scoring.
          </p>

          <div className="mt-10 space-y-3">
            <div className="flex items-start gap-3.5 p-4 rounded-xl bg-[#111114] border border-zinc-800">
              <span className="p-2 rounded-lg bg-zinc-900 border border-zinc-800 text-[#6366F1]">
                <Rocket className="w-4 h-4" />
              </span>
              <div>
                <div className="text-sm font-medium text-[#FAFAFA]">
                  For Startup Founders
                </div>
                <p className="text-xs text-zinc-400 mt-0.5">
                  Tag multiple sectors, track funding readiness, and get ranked
                  against active investors.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3.5 p-4 rounded-xl bg-[#111114] border border-zinc-800">
              <span className="p-2 rounded-lg bg-zinc-900 border border-zinc-800 text-[#10B981]">
                <Briefcase className="w-4 h-4" />
              </span>
              <div>
                <div className="text-sm font-medium text-[#FAFAFA]">
                  For Investors &amp; VCs
                </div>
                <p className="text-xs text-zinc-400 mt-0.5">
                  Set sector focus, ticket size, and preferred stage to rank
                  matching startups &amp; founders.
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
            Create account
          </h2>
          <p className="text-sm text-zinc-400 mt-1 mb-6">
            Select your role to tailor your dashboard and AI matches.
          </p>

          <form onSubmit={handleRegister} className="space-y-4">
            <div className="space-y-1.5">
              <span className="block text-xs font-medium uppercase tracking-wider text-zinc-400">
                Role
              </span>
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() =>
                    setForm((prev) => ({ ...prev, role: "startup" }))
                  }
                  className={`p-3 rounded-lg border text-left transition-all duration-200 cursor-pointer ${
                    form.role === "startup"
                      ? "bg-[#6366F1]/10 border-[#6366F1] text-[#FAFAFA]"
                      : "bg-[#09090B] border-zinc-800 text-zinc-300 hover:border-zinc-700"
                  }`}
                >
                  <div className="flex items-center gap-1.5 text-xs font-semibold">
                    <Rocket className="w-3.5 h-3.5 text-[#6366F1]" />
                    <span>Founder</span>
                  </div>
                  <div className="text-[11px] text-zinc-400 mt-1">
                    Raising capital
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() =>
                    setForm((prev) => ({ ...prev, role: "investor" }))
                  }
                  className={`p-3 rounded-lg border text-left transition-all duration-200 cursor-pointer ${
                    form.role === "investor"
                      ? "bg-[#6366F1]/10 border-[#6366F1] text-[#FAFAFA]"
                      : "bg-[#09090B] border-zinc-800 text-zinc-300 hover:border-zinc-700"
                  }`}
                >
                  <div className="flex items-center gap-1.5 text-xs font-semibold">
                    <Briefcase className="w-3.5 h-3.5 text-[#10B981]" />
                    <span>Investor</span>
                  </div>
                  <div className="text-[11px] text-zinc-400 mt-1">
                    Backing startups
                  </div>
                </button>
              </div>
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="register-name"
                className="block text-xs font-medium uppercase tracking-wider text-zinc-400"
              >
                Full Name
              </label>
              <input
                id="register-name"
                type="text"
                name="name"
                placeholder="Enter your full name"
                value={form.name}
                onChange={handleChange}
                required
                className="w-full rounded-lg bg-[#09090B] border border-zinc-800 px-3.5 py-2.5 text-sm text-[#FAFAFA] placeholder:text-zinc-500 focus:outline-none focus:border-[#6366F1] transition-colors"
              />
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="register-email"
                className="block text-xs font-medium uppercase tracking-wider text-zinc-400"
              >
                Email Address
              </label>
              <input
                id="register-email"
                type="email"
                name="email"
                placeholder="you@company.com"
                value={form.email}
                onChange={handleChange}
                autoComplete="email"
                required
                className="w-full rounded-lg bg-[#09090B] border border-zinc-800 px-3.5 py-2.5 text-sm text-[#FAFAFA] placeholder:text-zinc-500 focus:outline-none focus:border-[#6366F1] transition-colors"
              />
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="register-password"
                className="block text-xs font-medium uppercase tracking-wider text-zinc-400"
              >
                Password
              </label>
              <div className="relative">
                <input
                  id="register-password"
                  type={showPassword ? "text" : "password"}
                  name="password"
                  placeholder="Create a password"
                  value={form.password}
                  onChange={handleChange}
                  autoComplete="new-password"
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
              <span>{submitting ? "Creating account..." : "Create Account"}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          <p className="mt-6 text-center text-xs text-zinc-400">
            Already have an account?{" "}
            <Link
              to="/"
              className="text-[#6366F1] hover:text-indigo-400 font-medium"
            >
              Sign in
            </Link>
          </p>
        </div>
      </section>
    </div>
  );
}

export default Register;
