
import { useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";

import {
  User,
  Mail,
  Lock,
  Eye,
  EyeOff,
  GraduationCap,
  ArrowRight,
} from "lucide-react";

import {
  registerUser,
  loginUser,
} from "../../services/authService";

import type { UserRole } from "../../services/authService";

type AuthMode = "login" | "register";

function AuthSection() {
  const navigate = useNavigate();

  const [mode, setMode] = useState<AuthMode>("login");
  const [role, setRole] = useState<UserRole>("STUDENT");

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [email, setEmail] = useState("");
  const [fullName, setFullName] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const changeMode = (nextMode: AuthMode) => {
    setMode(nextMode);
    setError("");
    setSuccess("");
    setShowPassword(false);
    setShowConfirmPassword(false);
  };

  const handleSubmit = async (
    event: FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    setError("");
    setSuccess("");

    // =========================
    // REGISTRATION
    // =========================
    if (mode === "register") {
      if (password !== confirmPassword) {
        setError("Passwords do not match.");
        return;
      }

      if (password.length < 8) {
        setError("Password must contain at least 8 characters.");
        return;
      }

      try {
        setIsSubmitting(true);

        const response = await registerUser({
          fullName: fullName.trim(),
          email: email.trim(),
          password,
          role,
        });

        setSuccess(
          response.message ||
          "Registration successful! Please sign in."
        );

        setFullName("");
        setEmail("");
        setPassword("");
        setConfirmPassword("");
        setRole("STUDENT");

      } catch (err: unknown) {
        if (axios.isAxiosError(err)) {
          const message = err.response?.data?.message;

          setError(
            typeof message === "string"
              ? message
              : err.response?.status === 409
                ? "An account with this email already exists."
                : "Registration failed. Please try again."
          );
        } else {
          setError("Something went wrong. Please try again.");
        }
      } finally {
        setIsSubmitting(false);
      }

      return;
    }

    // =========================
    // LOGIN
    // =========================
    try {
      setIsSubmitting(true);

      const response = await loginUser({
        email: email.trim(),
        password,
      });

      // Validate JWT token
      if (!response.token) {
        setError(
          "Login response did not contain an authentication token."
        );
        return;
      }

      // Validate backend user role
      if (
        response.role !== "STUDENT" &&
        response.role !== "MENTOR"
      ) {
        setError("Invalid user role received from server.");
        return;
      }

      // Store authentication details
      const storage = rememberMe
        ? localStorage
        : sessionStorage;

      const otherStorage = rememberMe
        ? sessionStorage
        : localStorage;

      // Save authentication details
      storage.setItem("accessToken", response.token);
      storage.setItem("userId", response.id);
      storage.setItem("userRole", response.role);
      storage.setItem("userEmail", response.email);

      // Clear previous session from other storage
      otherStorage.removeItem("accessToken");
      otherStorage.removeItem("userId");
      otherStorage.removeItem("userRole");
      otherStorage.removeItem("userEmail");

      setSuccess(response.message || "Login successful!");

      setPassword("");

      // Redirect according to backend role
      if (response.role === "STUDENT") {
        navigate("/student/dashboard", { replace: true });
      } else {
        navigate("/mentor/dashboard", { replace: true });
      }

    } catch (err: unknown) {
      if (axios.isAxiosError(err)) {
        const message = err.response?.data?.message;

        setError(
          typeof message === "string"
            ? message
            : err.response?.status === 401
              ? "Invalid email or password."
              : err.response?.status === 403
                ? "Access denied. Please check your account."
                : "Login failed. Please try again."
        );
      } else {
        setError("Something went wrong. Please try again.");
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section className="homepage-auth section-padding" id="account">
      <div className="container">

        <div className="section-heading">
          <span className="section-label">
            JOIN OUR COMMUNITY
          </span>

          <h2>Your Mentorship Journey Starts Here</h2>

          <p>
            Sign in to your account or create a new one.
          </p>
        </div>

        <div className="homepage-auth-card">

          {/* INTRODUCTION PANEL */}
          <div className="homepage-auth-intro">
            <div className="homepage-auth-icon">
              <GraduationCap size={35} />
            </div>

            <h3>
              {mode === "login"
                ? "Welcome back!"
                : "Become a part of MentorHub"}
            </h3>

            <p>
              {mode === "login"
                ? "Continue learning, collaborating and growing with your mentor."
                : "Create your account and connect with a community of learners and experts."}
            </p>

            <div className="auth-benefit-list">
              <span>✓ Personal mentorship</span>
              <span>✓ Live collaboration</span>
              <span>✓ Interactive learning</span>
            </div>
          </div>

          {/* AUTHENTICATION FORM */}
          <div className="homepage-auth-form">

            <div className="auth-tabs">
              <button
                type="button"
                className={mode === "login" ? "active" : ""}
                onClick={() => changeMode("login")}
              >
                Sign In
              </button>

              <button
                type="button"
                className={mode === "register" ? "active" : ""}
                onClick={() => changeMode("register")}
              >
                Create Account
              </button>
            </div>

            <form onSubmit={handleSubmit}>

              {/* FULL NAME */}
              {mode === "register" && (
                <div className="homepage-auth-field">
                  <label htmlFor="account-name">
                    Full Name
                  </label>

                  <div className="homepage-auth-input">
                    <User size={18} />

                    <input
                      id="account-name"
                      type="text"
                      placeholder="Enter your full name"
                      value={fullName}
                      onChange={(e) =>
                        setFullName(e.target.value)
                      }
                      autoComplete="name"
                      required
                    />
                  </div>
                </div>
              )}

              {/* EMAIL */}
              <div className="homepage-auth-field">
                <label htmlFor="account-email">
                  Email Address
                </label>

                <div className="homepage-auth-input">
                  <Mail size={18} />

                  <input
                    id="account-email"
                    type="email"
                    placeholder="Enter your email"
                    value={email}
                    onChange={(e) =>
                      setEmail(e.target.value)
                    }
                    autoComplete="email"
                    required
                  />
                </div>
              </div>

              {/* PASSWORD */}
              <div className="homepage-auth-field">
                <label htmlFor="account-password">
                  Password
                </label>

                <div className="homepage-auth-input">
                  <Lock size={18} />

                  <input
                    id="account-password"
                    type={showPassword ? "text" : "password"}
                    placeholder="Enter your password"
                    value={password}
                    onChange={(e) =>
                      setPassword(e.target.value)
                    }
                    autoComplete={
                      mode === "login"
                        ? "current-password"
                        : "new-password"
                    }
                    minLength={
                      mode === "register" ? 8 : undefined
                    }
                    required
                  />

                  <button
                    type="button"
                    className="homepage-password-toggle"
                    onClick={() =>
                      setShowPassword(!showPassword)
                    }
                    aria-label="Toggle password visibility"
                  >
                    {showPassword
                      ? <EyeOff size={18} />
                      : <Eye size={18} />}
                  </button>
                </div>
              </div>

              {/* REGISTRATION FIELDS */}
              {mode === "register" && (
                <>
                  <div className="homepage-auth-field">
                    <label htmlFor="account-confirm-password">
                      Confirm Password
                    </label>

                    <div className="homepage-auth-input">
                      <Lock size={18} />

                      <input
                        id="account-confirm-password"
                        type={
                          showConfirmPassword
                            ? "text"
                            : "password"
                        }
                        placeholder="Confirm your password"
                        value={confirmPassword}
                        onChange={(e) =>
                          setConfirmPassword(e.target.value)
                        }
                        autoComplete="new-password"
                        required
                      />

                      <button
                        type="button"
                        className="homepage-password-toggle"
                        onClick={() =>
                          setShowConfirmPassword(
                            !showConfirmPassword
                          )
                        }
                        aria-label="Toggle confirm password visibility"
                      >
                        {showConfirmPassword
                          ? <EyeOff size={18} />
                          : <Eye size={18} />}
                      </button>
                    </div>
                  </div>

                  {/* ROLE SELECTION */}
                  <div className="homepage-role-select">
                    <label>Join as</label>

                    <div className="homepage-role-options">
                      <button
                        type="button"
                        className={
                          role === "STUDENT" ? "selected" : ""
                        }
                        onClick={() => setRole("STUDENT")}
                      >
                        <GraduationCap size={20} />
                        Student
                      </button>

                      <button
                        type="button"
                        className={
                          role === "MENTOR" ? "selected" : ""
                        }
                        onClick={() => setRole("MENTOR")}
                      >
                        <User size={20} />
                        Mentor
                      </button>
                    </div>
                  </div>
                </>
              )}

              {/* REMEMBER ME */}
              {mode === "login" && (
                <div className="homepage-auth-extra">
                  <label>
                    <input
                      type="checkbox"
                      checked={rememberMe}
                      onChange={(e) =>
                        setRememberMe(e.target.checked)
                      }
                    />
                    Remember me
                  </label>

                  <button
                    type="button"
                    className="auth-help-button"
                    onClick={() =>
                      setError(
                        "Password recovery will be available soon."
                      )
                    }
                  >
                    Forgot password?
                  </button>
                </div>
              )}

              {/* ERROR MESSAGE */}
              {error && (
                <p
                  className="homepage-auth-error"
                  role="alert"
                >
                  {error}
                </p>
              )}

              {/* SUCCESS MESSAGE */}
              {success && (
                <p
                  className="homepage-auth-success"
                  role="status"
                >
                  {success}
                </p>
              )}

              {/* SUBMIT BUTTON */}
              <button
                type="submit"
                className="homepage-auth-submit"
                disabled={isSubmitting}
              >
                {isSubmitting
                  ? "Please wait..."
                  : mode === "login"
                    ? "Sign In"
                    : "Create Account"}

                {!isSubmitting && (
                  <ArrowRight size={18} />
                )}
              </button>

            </form>

            {/* SWITCH LOGIN / REGISTER */}
            <p className="homepage-auth-switch">
              {mode === "login"
                ? "New to MentorHub?"
                : "Already have an account?"}{" "}

              <button
                type="button"
                onClick={() =>
                  changeMode(
                    mode === "login" ? "register" : "login"
                  )
                }
              >
                {mode === "login"
                  ? "Create Account"
                  : "Sign In"}
              </button>
            </p>

          </div>
        </div>
      </div>
    </section>
  );
}

export default AuthSection;
