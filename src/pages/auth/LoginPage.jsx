import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { authService } from "../../api/services/authService";
import { Eye, EyeOff, LockKeyhole, LogIn, Star, UserRound } from "lucide-react";
import campusBackground from "../../assets/campus-background.png";
import pupLogo from "../../../Polytechnic_University_of_the_Philippines_Bataan_Logo.png";

const LoginPage = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [credentials, setCredentials] = useState({ username: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [forgotPassword, setForgotPassword] = useState(false);
  const [resetEmail, setResetEmail] = useState("");
  const [resetLoading, setResetLoading] = useState(false);
  const [resetSent, setResetSent] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setLoading(true);
    try {
      await login(credentials);
      navigate("/dashboard", { replace: true });
    } catch (err) {
      const responseMessage = err.response?.data?.message || err.response?.data?.error;
      setError(responseMessage || "Unable to sign in. Check your credentials and try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleForgotPassword = async (event) => {
    event.preventDefault();
    setError("");
    setResetLoading(true);
    try {
      await authService.requestPasswordReset(resetEmail);
      setResetSent(true);
    } catch (err) {
      const responseMessage = err.response?.data?.message;
      setError(
        typeof responseMessage === "string"
          ? responseMessage
          : "Unable to send reset instructions. Please try again later."
      );
    } finally {
      setResetLoading(false);
    }
  };

  const openForgotPassword = () => {
    setError("");
    setResetSent(false);
    setForgotPassword(true);
  };

  const returnToLogin = () => {
    setForgotPassword(false);
    setResetSent(false);
    setError("");
  };

  return (
    <div className="min-h-[100svh] overflow-x-hidden bg-[#f7efe5] font-sans text-slate-800 lg:grid lg:min-h-screen lg:grid-cols-[1.15fr_0.85fr]">
      <aside
        className="relative hidden min-h-screen overflow-hidden bg-[#780018] text-white lg:flex"
        style={{ clipPath: "polygon(0 0, 100% 0, 70% 100%, 0 100%)" }}
      >
        <div className="absolute inset-0 overflow-hidden">
          <img
            src={campusBackground}
            alt=""
            className="absolute inset-0 h-full w-full scale-[1.55] origin-bottom object-cover object-bottom opacity-60 mix-blend-screen"
          />
          <div className="absolute inset-0 bg-gradient-to-br from-[#640018]/55 via-[#87001d]/55 to-[#540014]/65" />
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_24%_18%,_rgba(255,205,128,0.14),_transparent_42%)]" />
        </div>

        <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
          <div className="absolute -left-20 -top-24 h-96 w-14 rotate-[39deg] bg-[#e6b353]/90" />
          <div className="absolute -bottom-36 -right-24 h-[30rem] w-14 rotate-[39deg] bg-[#e6b353]/90" />
        </div>

        <div className="relative z-10 flex min-h-screen w-full flex-col justify-between px-8 pb-[7vh] pt-[15vh] lg:px-12 xl:px-[7.5vw]">
          <div className="flex items-center gap-6">
            <div className="flex h-28 w-28 shrink-0 items-center justify-center rounded-full border border-white/70 bg-white p-1.5 shadow-lg xl:h-36 xl:w-36">
              <img src={pupLogo} alt="PUP Bataan seal" className="h-full w-full rounded-full object-contain" />
            </div>
            <div className="h-28 w-px shrink-0 bg-white/70 xl:h-36" />
            <div className="max-w-[270px]">
              <p className="text-base font-bold uppercase leading-snug tracking-wide xl:text-xl">
                Polytechnic University of the Philippines
              </p>
              <p className="mt-3 text-xs font-medium uppercase tracking-[0.36em] text-white/80">
                Bataan Campus
              </p>
            </div>
          </div>

          <div className="max-w-xl pb-8">
            <h1 className="text-5xl font-black tracking-tight text-white xl:text-6xl">
              COSMOS
            </h1>
            <div className="mt-4 flex h-2 w-36 overflow-hidden rounded-full">
              <span className="w-1/3 bg-[#f0c77b]" />
              <span className="flex-1 bg-[#780018]" />
            </div>
            <p className="mt-5 max-w-lg text-base leading-relaxed text-white/90 xl:text-xl">
              Classroom Occupancy and
              <br />
              Scheduling Management Optimization System
            </p>
          </div>

          <div className="flex items-center gap-4 text-[10px] font-medium uppercase tracking-[0.3em] text-white/75 xl:text-xs">
            <span className="h-px w-12 shrink-0 bg-white/60" />
            <span className="whitespace-nowrap">The country&apos;s 1st Polytechnic University</span>
            <span className="h-px flex-1 bg-white/60" />
          </div>
        </div>
      </aside>

      <main className="relative flex min-h-[100svh] items-center justify-center overflow-hidden bg-[#f7efe5] px-4 py-8 sm:px-8 lg:min-h-screen lg:px-10 lg:py-12">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
          <div className="absolute -right-24 -top-28 h-[125%] w-[58%] rotate-[22deg] border-l-[70px] border-white/40" />
          <div className="absolute right-4 top-4 text-[#d7bea1]/35">
            <Star size={250} strokeWidth={0.5} fill="currentColor" />
          </div>
          <div className="absolute -bottom-36 -left-20 h-[70%] w-[78%] rotate-[-18deg] border-t-[56px] border-white/30" />
        </div>

        <section className="relative z-10 flex w-full max-w-[626px] flex-col justify-center rounded-[26px] border border-white/80 bg-white/90 p-6 shadow-[0_28px_70px_rgba(74,38,22,0.16)] backdrop-blur-sm sm:p-10 lg:min-h-[70.7vh] lg:-translate-x-[26px] lg:p-10">
          <header className="text-center">
            <p className="text-5xl font-black tracking-tight text-[#780018] sm:text-6xl lg:text-7xl">
              COSMOS
            </p>
            <p className="mt-2 text-xs font-bold uppercase tracking-[0.3em] text-[#780018] sm:text-sm">
              PUP Bataan Campus
            </p>
          </header>

          <div className="my-6 h-px bg-gradient-to-r from-transparent via-[#a44d59]/70 to-transparent sm:my-8" />

          {forgotPassword ? (
            <section className="text-left">
              <h1 className="text-center text-2xl font-bold text-slate-800">
                Reset your password
              </h1>
              <p className="mt-2 text-center text-sm leading-6 text-slate-600">
                Enter the email address associated with your account. We’ll send reset instructions if an account is found.
              </p>

              {resetSent ? (
                <div role="status" className="mt-5 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm leading-6 text-emerald-800">
                  If an account exists for that email, password reset instructions will be sent. Check your inbox.
                </div>
              ) : (
                <form onSubmit={handleForgotPassword} className="mt-5 space-y-4">
                  <div>
                    <label htmlFor="reset-email" className="mb-1.5 block text-xs font-semibold text-slate-700">
                      Email address
                    </label>
                    <input
                      id="reset-email"
                      name="email"
                      type="email"
                      autoComplete="email"
                      required
                      value={resetEmail}
                      onChange={(event) => setResetEmail(event.target.value)}
                      className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-800 placeholder:text-slate-400 transition focus:border-[#780018] focus:outline-none focus:ring-2 focus:ring-[#780018]/15"
                    />
                  </div>
                  {error && <p role="alert" className="text-left text-xs font-medium text-red-600">{error}</p>}
                  <button
                    type="submit"
                    disabled={resetLoading}
                    className="w-full rounded-xl bg-[#780018] py-3 text-sm font-semibold text-white transition hover:bg-[#5f0013] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#780018]/40 focus-visible:ring-offset-2 disabled:cursor-wait disabled:opacity-70"
                  >
                    {resetLoading ? "Sending..." : "Send reset instructions"}
                  </button>
                </form>
              )}
              <button
                type="button"
                onClick={returnToLogin}
                className="mt-4 w-full text-center text-sm font-medium text-[#780018] transition hover:text-[#5f0013]"
              >
                Back to sign in
              </button>
            </section>
          ) : (
            <>
              <div className="text-center">
                <h1 className="text-2xl font-bold text-[#780018] lg:text-4xl">Welcome Back!</h1>
                <p className="mt-2 text-sm text-slate-600 lg:text-lg">Sign in to access the COSMOS system</p>
              </div>

              <form onSubmit={handleSubmit} className="mt-8 space-y-4 text-left">
                <div className="relative">
                  <label htmlFor="username" className="sr-only">Username</label>
                  <UserRound size={20} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" />
                  <input
                    id="username"
                    name="username"
                    placeholder="Username"
                    autoComplete="username"
                    required
                    value={credentials.username}
                    onChange={(event) => setCredentials((prev) => ({ ...prev, username: event.target.value }))}
                    className="w-full rounded-xl border border-slate-300 bg-white/80 py-4 pl-12 pr-4 text-base text-slate-800 placeholder:text-slate-500 transition focus:border-[#780018] focus:outline-none focus:ring-2 focus:ring-[#780018]/15 lg:text-lg"
                  />
                </div>

                <div className="relative">
                  <label htmlFor="password" className="sr-only">Password</label>
                  <LockKeyhole size={20} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" />
                  <input
                    id="password"
                    name="password"
                    placeholder="Password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="current-password"
                    required
                    value={credentials.password}
                    onChange={(event) => setCredentials((prev) => ({ ...prev, password: event.target.value }))}
                    className="w-full rounded-xl border border-slate-300 bg-white/80 py-4 pl-12 pr-12 text-base text-slate-800 placeholder:text-slate-500 transition focus:border-[#780018] focus:outline-none focus:ring-2 focus:ring-[#780018]/15 lg:text-lg"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((visible) => !visible)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    aria-pressed={showPassword}
                    className="absolute inset-y-0 right-0 flex items-center px-4 text-slate-500 transition-colors hover:text-[#780018]"
                  >
                    {showPassword ? <Eye size={19} /> : <EyeOff size={19} />}
                  </button>
                </div>

                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={openForgotPassword}
                    className="text-sm font-medium text-[#780018] transition hover:text-[#5f0013]"
                  >
                    Forgot Password?
                  </button>
                </div>

                {error && <p role="alert" className="text-left text-sm font-medium text-red-600">{error}</p>}

                <button
                  type="submit"
                  disabled={loading}
                  className="flex w-full items-center justify-center gap-3 rounded-xl bg-[#780018] py-4 text-base font-semibold text-white shadow-[0_10px_22px_rgba(120,0,24,0.16)] transition hover:bg-[#5f0013] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#780018]/40 focus-visible:ring-offset-2 disabled:cursor-wait disabled:opacity-70"
                >
                <LogIn size={22} />
                  {loading ? "Signing in..." : "Sign In"}
                </button>
              </form>
            </>
          )}
        </section>
      </main>
    </div>
  );
};

export default LoginPage;