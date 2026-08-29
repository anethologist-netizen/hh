import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Shield, User, Lock, Mail, ArrowLeft, KeyRound, CheckCircle2, AlertCircle, Eye, EyeOff } from "lucide-react";
import { api } from "../lib/api";
import { useAuth } from "../context/AuthContext";

export const LoginPage: React.FC = () => {
  const { login, loginWithGoogle, loginWithFacebook } = useAuth();
  const navigate = useNavigate();

  const [portalTab, setPortalTab] = useState<"user" | "admin">("user");
  const [mode, setMode] = useState<"login" | "register" | "forgot">("login");
  
  // Forgot Password Steps: 1 = request code, 2 = enter code and new password
  const [forgotStep, setForgotStep] = useState<1 | 2>(1);
  const [resetCode, setResetCode] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [generatedCodeHint, setGeneratedCodeHint] = useState<string | null>(null);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [socialLoading, setSocialLoading] = useState<"google" | "facebook" | null>(null);

  const handleGoogleLogin = async () => {
    setError("");
    setSuccess("");
    setSocialLoading("google");
    try {
      const loggedInUser = await loginWithGoogle();
      if (loggedInUser.role === "ADMIN" && portalTab === "admin") {
        navigate("/admin");
      } else {
        navigate("/profile");
      }
    } catch (err: any) {
      console.error("Google login failed:", err);
      setError(err.message || "Failed to sign in with Google. Please try again.");
    } finally {
      setSocialLoading(null);
    }
  };

  const handleFacebookLogin = async () => {
    setError("");
    setSuccess("");
    setSocialLoading("facebook");
    try {
      const loggedInUser = await loginWithFacebook();
      if (loggedInUser.role === "ADMIN" && portalTab === "admin") {
        navigate("/admin");
      } else {
        navigate("/profile");
      }
    } catch (err: any) {
      console.error("Facebook login failed:", err);
      setError(err.message || "Failed to sign in with Facebook. Please try again.");
    } finally {
      setSocialLoading(null);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    setSubmitting(true);

    try {
      if (portalTab === "admin") {
        // ADMIN LOGIN FLOW
        const data = await api.login(email.trim(), password);
        if (data.user.role !== "ADMIN") {
          setError("Access Denied: This account does not have Administrator privileges.");
          return;
        }
        login(data.token, data.user);
        navigate("/admin");
      } else {
        // USER LOGIN / REGISTER / FORGOT FLOW
        if (mode === "login") {
          const data = await api.login(email.trim(), password);
          login(data.token, data.user);
          if (data.user.role === "ADMIN") {
            navigate("/admin");
          } else {
            navigate("/profile");
          }
        } else if (mode === "register") {
          if (!name.trim()) {
            setError("Please enter your full name.");
            return;
          }
          if (password.length < 6) {
            setError("Password must be at least 6 characters long.");
            return;
          }
          const data = await api.register(name.trim(), email.trim(), password);
          login(data.token, data.user);
          navigate("/profile");
        } else if (mode === "forgot") {
          if (forgotStep === 1) {
            const data = await api.forgotPassword(email.trim());
            setSuccess(data.message || "Verification code generated.");
            if (data.resetCode) {
              setGeneratedCodeHint(data.resetCode);
              setResetCode(data.resetCode); // Pre-fill code for immediate convenience
            }
            setForgotStep(2);
          } else {
            if (newPassword.length < 6) {
              setError("New password must be at least 6 characters.");
              return;
            }
            if (newPassword !== confirmPassword) {
              setError("Passwords do not match. Please re-type your new password.");
              return;
            }
            const data = await api.resetPassword(email.trim(), resetCode.trim(), newPassword);
            setSuccess(data.message || "Password successfully reset! You can now log in.");
            setMode("login");
            setForgotStep(1);
            setResetCode("");
            setNewPassword("");
            setConfirmPassword("");
            setGeneratedCodeHint(null);
          }
        }
      }
    } catch (err: any) {
      setError(err.message || "An error occurred. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-[#fbf9f5] min-h-screen text-[#211f1c] py-16 flex items-center justify-center">
      <div className="max-w-md w-full mx-auto px-4 space-y-4">
        
        {/* Portal Switcher Tabs */}
        <div className="flex rounded-xl bg-[#f2ebdf] p-1.5 border border-[#e0d6c5]">
          <button
            type="button"
            onClick={() => {
              setPortalTab("user");
              setMode("login");
              setError("");
              setSuccess("");
            }}
            className={`flex-1 py-2 text-xs font-bold uppercase tracking-wider rounded-lg transition-all flex items-center justify-center gap-2 ${
              portalTab === "user"
                ? "bg-[#4a3b32] text-[#fbf9f5] shadow-sm"
                : "text-[#5e5246] hover:text-[#211f1c]"
            }`}
          >
            <User className="w-3.5 h-3.5" /> Reader & Customer Login
          </button>
          <button
            type="button"
            onClick={() => {
              setPortalTab("admin");
              setMode("login");
              setError("");
              setSuccess("");
            }}
            className={`flex-1 py-2 text-xs font-bold uppercase tracking-wider rounded-lg transition-all flex items-center justify-center gap-2 ${
              portalTab === "admin"
                ? "bg-[#1f1b18] text-[#c5a059] shadow-sm"
                : "text-[#5e5246] hover:text-[#211f1c]"
            }`}
          >
            <Shield className="w-3.5 h-3.5 text-[#a38044]" /> Admin Portal
          </button>
        </div>

        {/* Form Card */}
        <div className="bg-[#f8f5ee] border border-[#e0d6c5] rounded-2xl p-8 shadow-sm space-y-6">
          <div className="text-center space-y-2">
            <div className="w-12 h-12 rounded-full bg-[#4a3b32] text-[#fbf9f5] font-serif text-2xl font-bold mx-auto flex items-center justify-center shadow-sm">
              I&P
            </div>
            <h1 className="font-serif text-3xl font-bold text-[#211f1c]">
              INK & PAGES
            </h1>
            
            {portalTab === "admin" ? (
              <div className="space-y-1 pt-1">
                <span className="inline-block px-2.5 py-0.5 bg-[#1f1b18] text-[#c5a059] text-[10px] font-bold uppercase tracking-widest rounded border border-[#382f2a]">
                  Secure Administration Access
                </span>
                <p className="font-serif text-lg text-[#211f1c] font-semibold">
                  Administrator Portal
                </p>
              </div>
            ) : (
              <p className="font-serif text-lg text-[#4a3b32] font-semibold">
                {mode === "login"
                  ? "Customer Sign In"
                  : mode === "register"
                  ? "Create Reader Account"
                  : forgotStep === 1
                  ? "Reset Account Password"
                  : "Enter Code & New Password"}
              </p>
            )}

            <p className="text-xs text-[#8c7a6b] font-serif italic">
              {portalTab === "admin"
                ? "Authorized personnel sign in to manage site content, orders and settings."
                : mode === "login"
                ? "Access your permanent profile, saved poems, likes, and order history."
                : mode === "register"
                ? "Create a persistent account to shop books, track orders, and join authors."
                : forgotStep === 1
                ? "Enter your account email to receive your secure 6-digit verification code."
                : "Verify your reset code and set a strong new password."}
            </p>
          </div>

          {/* Social Sign In Buttons (For User Portal) */}
          {portalTab === "user" && mode !== "forgot" && (
            <div className="space-y-3">
              <button
                type="button"
                onClick={handleGoogleLogin}
                disabled={socialLoading !== null || submitting}
                className="w-full py-2.5 px-4 bg-white hover:bg-neutral-50 text-[#211f1c] border border-[#d6cbba] rounded-xl text-xs font-semibold uppercase tracking-wider flex items-center justify-center gap-3 transition-colors shadow-xs"
              >
                {socialLoading === "google" ? (
                  <span className="flex items-center gap-2">Connecting to Google...</span>
                ) : (
                  <>
                    <svg className="w-4 h-4" viewBox="0 0 24 24">
                      <path
                        fill="#4285F4"
                        d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.66-5.17 3.66-9.17z"
                      />
                      <path
                        fill="#34A853"
                        d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.1-6.72-4.93H1.25v3.15C3.26 21.36 7.36 24 12 24z"
                      />
                      <path
                        fill="#FBBC05"
                        d="M5.28 14.27c-.25-.72-.38-1.49-.38-2.27s.13-1.55.38-2.27V6.58H1.25C.45 8.18 0 10.04 0 12s.45 3.82 1.25 5.42l4.03-3.15z"
                      />
                      <path
                        fill="#EA4335"
                        d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.36 0 3.26 2.64 1.25 6.58l4.03 3.15c.95-2.83 3.6-4.98 6.72-4.98z"
                      />
                    </svg>
                    Continue with Google
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={handleFacebookLogin}
                disabled={socialLoading !== null || submitting}
                className="w-full py-2.5 px-4 bg-[#1877F2] hover:bg-[#166fe5] text-white rounded-xl text-xs font-semibold uppercase tracking-wider flex items-center justify-center gap-3 transition-colors shadow-xs"
              >
                {socialLoading === "facebook" ? (
                  <span className="flex items-center gap-2">Connecting to Facebook...</span>
                ) : (
                  <>
                    <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                      <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
                    </svg>
                    Continue with Facebook
                  </>
                )}
              </button>

              <div className="flex items-center my-4">
                <div className="flex-1 border-t border-[#e0d6c5]" />
                <span className="px-3 text-[11px] font-bold tracking-widest text-[#8c7a6b] uppercase">
                  Or with email
                </span>
                <div className="flex-1 border-t border-[#e0d6c5]" />
              </div>
            </div>
          )}

          {error && (
            <div className="p-3 bg-red-50 border border-red-200 text-red-700 text-xs rounded-xl flex items-start gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 text-red-600 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {success && (
            <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs rounded-xl flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600 mt-0.5" />
              <div>
                <p>{success}</p>
                {generatedCodeHint && (
                  <div className="mt-2 p-2 bg-emerald-100/60 rounded border border-emerald-300 font-mono text-center font-bold text-emerald-950 text-sm">
                    Verification Code: {generatedCodeHint}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            {portalTab === "user" && mode === "register" && (
              <div>
                <label className="block text-xs font-semibold uppercase text-[#4a3b32] mb-1">
                  Full Name
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Samir Pandit"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full p-3 bg-[#fbf9f5] border border-[#e0d6c5] rounded-xl text-sm text-[#211f1c] focus:outline-none focus:border-[#4a3b32]"
                />
              </div>
            )}

            {/* Email Field (Visible in all modes, or in Step 1 of Forgot Password) */}
            <div>
              <label className="block text-xs font-semibold uppercase text-[#4a3b32] mb-1 flex items-center gap-1">
                <Mail className="w-3.5 h-3.5 text-[#8c7a6b]" />
                {portalTab === "admin" ? "Admin Email Address" : "Email Address"}
              </label>
              <input
                type="email"
                required
                disabled={mode === "forgot" && forgotStep === 2}
                placeholder={portalTab === "admin" ? "admin@domain.com" : "thepanditsamir45@gmail.com"}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full p-3 bg-[#fbf9f5] border border-[#e0d6c5] rounded-xl text-sm text-[#211f1c] focus:outline-none focus:border-[#4a3b32] disabled:opacity-70 disabled:bg-[#f0eae1]"
              />
            </div>

            {/* Step 2 of Forgot Password: Code + New Password */}
            {mode === "forgot" && forgotStep === 2 && (
              <>
                <div>
                  <label className="block text-xs font-semibold uppercase text-[#4a3b32] mb-1 flex items-center gap-1">
                    <KeyRound className="w-3.5 h-3.5 text-[#8c7a6b]" />
                    6-Digit Verification Code
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={6}
                    placeholder="e.g. 123456"
                    value={resetCode}
                    onChange={(e) => setResetCode(e.target.value)}
                    className="w-full p-3 bg-[#fbf9f5] border border-[#e0d6c5] rounded-xl text-sm text-[#211f1c] font-mono tracking-widest text-center focus:outline-none focus:border-[#4a3b32]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase text-[#4a3b32] mb-1 flex items-center gap-1">
                    <Lock className="w-3.5 h-3.5 text-[#8c7a6b]" />
                    New Password
                  </label>
                  <input
                    type="password"
                    required
                    placeholder="At least 6 characters"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    className="w-full p-3 bg-[#fbf9f5] border border-[#e0d6c5] rounded-xl text-sm text-[#211f1c] focus:outline-none focus:border-[#4a3b32]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase text-[#4a3b32] mb-1 flex items-center gap-1">
                    <Lock className="w-3.5 h-3.5 text-[#8c7a6b]" />
                    Confirm New Password
                  </label>
                  <input
                    type="password"
                    required
                    placeholder="Re-type new password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className="w-full p-3 bg-[#fbf9f5] border border-[#e0d6c5] rounded-xl text-sm text-[#211f1c] focus:outline-none focus:border-[#4a3b32]"
                  />
                </div>
              </>
            )}

            {/* Standard Password Field */}
            {(portalTab === "admin" || mode !== "forgot") && (
              <div>
                <label className="block text-xs font-semibold uppercase text-[#4a3b32] mb-1 flex items-center justify-between">
                  <span className="flex items-center gap-1">
                    <Lock className="w-3.5 h-3.5 text-[#8c7a6b]" />
                    Password
                  </span>
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="text-[10px] text-[#8c7a6b] hover:text-[#4a3b32] flex items-center gap-1"
                  >
                    {showPassword ? <EyeOff className="w-3 h-3" /> : <Eye className="w-3 h-3" />}
                    {showPassword ? "Hide" : "Show"}
                  </button>
                </label>
                <input
                  type={showPassword ? "text" : "password"}
                  required
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full p-3 bg-[#fbf9f5] border border-[#e0d6c5] rounded-xl text-sm text-[#211f1c] focus:outline-none focus:border-[#4a3b32]"
                />
              </div>
            )}

            {portalTab === "user" && mode === "login" && (
              <div className="text-right">
                <button
                  type="button"
                  onClick={() => {
                    setMode("forgot");
                    setForgotStep(1);
                    setError("");
                    setSuccess("");
                  }}
                  className="text-xs text-[#8c7a6b] hover:text-[#4a3b32] hover:underline"
                >
                  Forgot password?
                </button>
              </div>
            )}

            <button
              type="submit"
              disabled={submitting || socialLoading !== null}
              className={`w-full py-3 text-xs font-semibold uppercase tracking-widest rounded-xl transition-colors flex items-center justify-center gap-2 shadow-sm ${
                portalTab === "admin"
                  ? "bg-[#1f1b18] hover:bg-[#2d2824] text-[#c5a059]"
                  : "bg-[#4a3b32] hover:bg-[#382b24] text-[#fbf9f5]"
              }`}
            >
              {submitting
                ? "Processing..."
                : portalTab === "admin"
                ? "Secure Admin Sign In"
                : mode === "login"
                ? "Sign In"
                : mode === "register"
                ? "Register Account"
                : forgotStep === 1
                ? "Get Reset Code"
                : "Reset Password & Sign In"}
            </button>
          </form>

          {/* Mode Switcher for User Portal */}
          {portalTab === "user" && (
            <div className="pt-4 border-t border-[#eae1d2] text-center text-xs text-[#5e5246] space-y-2">
              {mode === "login" ? (
                <div>
                  Don't have an account?{" "}
                  <button
                    onClick={() => {
                      setMode("register");
                      setError("");
                      setSuccess("");
                    }}
                    className="font-bold text-[#a38044] hover:underline"
                  >
                    Create one now
                  </button>
                </div>
              ) : mode === "register" ? (
                <div>
                  Already registered?{" "}
                  <button
                    onClick={() => {
                      setMode("login");
                      setError("");
                      setSuccess("");
                    }}
                    className="font-bold text-[#a38044] hover:underline"
                  >
                    Back to Sign In
                  </button>
                </div>
              ) : (
                <div className="flex items-center justify-center gap-4">
                  {forgotStep === 2 && (
                    <button
                      onClick={() => setForgotStep(1)}
                      className="flex items-center gap-1 font-semibold text-[#8c7a6b] hover:text-[#4a3b32]"
                    >
                      <ArrowLeft className="w-3 h-3" /> Change Email
                    </button>
                  )}
                  <button
                    onClick={() => {
                      setMode("login");
                      setError("");
                      setSuccess("");
                    }}
                    className="font-bold text-[#a38044] hover:underline"
                  >
                    Back to Sign In
                  </button>
                </div>
              )}
            </div>
          )}

        </div>

      </div>
    </div>
  );
};

