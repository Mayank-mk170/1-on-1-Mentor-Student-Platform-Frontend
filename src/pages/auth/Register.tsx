
import { useState } from "react";
import { Link } from "react-router-dom";
import {
  User,
  Mail,
  Lock,
  Eye,
  EyeOff,
  GraduationCap,
} from "lucide-react";

type UserRole = "STUDENT" | "MENTOR";

function Register() {
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [role, setRole] = useState<UserRole>("STUDENT");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    if (password.length < 8) {
      setError("Password must contain at least 8 characters.");
      return;
    }

    console.log("Registration submitted", {
      fullName,
      email,
      password,
      role,
    });
  };

  return (
    <main className="login-page">
      <div className="login-frame register-frame">
        <div className="login-window">

          <div className="browser-header">
            <div className="browser-dots">
              <span />
              <span />
              <span />
            </div>
          </div>

          <div className="login-window-content">

            {/* Registration Form */}
            <section className="login-panel register-panel">

              <Link to="/" className="login-brand">
                <span className="brand-symbol">✺</span>
                <span>MentorHub</span>
              </Link>

              <div className="register-form-area">

                <div className="login-heading">
                  <h1>Create account</h1>
                  <p>Start your mentorship journey today.</p>
                </div>

                <form onSubmit={handleSubmit}>

                  <div className="login-field">
                    <label htmlFor="fullName">Full Name</label>

                    <div className="login-input">
                      <User size={16} />
                      <input
                        id="fullName"
                        type="text"
                        placeholder="Enter your full name"
                        value={fullName}
                        onChange={(event) =>
                          setFullName(event.target.value)
                        }
                        required
                      />
                    </div>
                  </div>

                  <div className="login-field">
                    <label htmlFor="registerEmail">Email Address</label>

                    <div className="login-input">
                      <Mail size={16} />
                      <input
                        id="registerEmail"
                        type="email"
                        placeholder="Enter your email"
                        value={email}
                        onChange={(event) =>
                          setEmail(event.target.value)
                        }
                        required
                      />
                    </div>
                  </div>

                  <div className="login-field">
                    <label htmlFor="registerPassword">Password</label>

                    <div className="login-input">
                      <Lock size={16} />

                      <input
                        id="registerPassword"
                        type={showPassword ? "text" : "password"}
                        placeholder="Minimum 8 characters"
                        value={password}
                        onChange={(event) =>
                          setPassword(event.target.value)
                        }
                        minLength={8}
                        required
                      />

                      <button
                        type="button"
                        className="login-eye"
                        onClick={() =>
                          setShowPassword(!showPassword)
                        }
                        aria-label="Toggle password visibility"
                      >
                        {showPassword
                          ? <EyeOff size={16} />
                          : <Eye size={16} />}
                      </button>
                    </div>
                  </div>

                  <div className="login-field">
                    <label htmlFor="confirmPassword">
                      Confirm Password
                    </label>

                    <div className="login-input">
                      <Lock size={16} />

                      <input
                        id="confirmPassword"
                        type={showConfirmPassword ? "text" : "password"}
                        placeholder="Confirm your password"
                        value={confirmPassword}
                        onChange={(event) =>
                          setConfirmPassword(event.target.value)
                        }
                        required
                      />

                      <button
                        type="button"
                        className="login-eye"
                        onClick={() =>
                          setShowConfirmPassword(!showConfirmPassword)
                        }
                        aria-label="Toggle confirm password visibility"
                      >
                        {showConfirmPassword
                          ? <EyeOff size={16} />
                          : <Eye size={16} />}
                      </button>
                    </div>
                  </div>

                  {/* Role Selection */}
                  <div className="register-role-section">
                    <label>I want to join as a</label>

                    <div className="register-role-options">

                      <button
                        type="button"
                        className={`register-role-card ${
                          role === "STUDENT" ? "selected" : ""
                        }`}
                        onClick={() => setRole("STUDENT")}
                      >
                        <GraduationCap size={22} />
                        <span>Student</span>
                        <small>Learn from experts</small>
                      </button>

                      <button
                        type="button"
                        className={`register-role-card ${
                          role === "MENTOR" ? "selected" : ""
                        }`}
                        onClick={() => setRole("MENTOR")}
                      >
                        <User size={22} />
                        <span>Mentor</span>
                        <small>Share your knowledge</small>
                      </button>

                    </div>
                  </div>

                  {error && (
                    <p className="register-error" role="alert">
                      {error}
                    </p>
                  )}

                  <button type="submit" className="login-submit">
                    Create Account
                  </button>

                  <p className="login-signup">
                    Already have an account?{" "}
                    <Link to="/login">Sign In</Link>
                  </p>

                </form>
              </div>

              <div className="login-footer">
                © MentorHub 2026
              </div>

            </section>

            {/* Illustration Panel */}
            <section className="login-illustration register-illustration">
              <div className="register-illustration-content">
                <div className="register-illustration-icon">
                  <GraduationCap size={48} />
                </div>

                <h2>Learn Together.</h2>
                <h2>Grow Together.</h2>

                <p>
                  Connect with experienced mentors and
                  turn your learning goals into achievements.
                </p>

                <div className="register-stats">
                  <div>
                    <strong>1:1</strong>
                    <span>Personal learning</span>
                  </div>

                  <div>
                    <strong>Live</strong>
                    <span>Interactive sessions</span>
                  </div>
                </div>
              </div>
            </section>

          </div>
        </div>
      </div>
    </main>
  );
}

export default Register;
